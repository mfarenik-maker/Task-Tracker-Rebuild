<#
  Helpers for reading the task tracker's data file when the app's passphrase lock is on,
  and for keeping the passphrase safe on this computer.

  How the app locks the file (src/utils/security.ts): PBKDF2-SHA256 with 100,000 rounds
  turns the passphrase into a 256-bit key, and the data is encrypted with AES-GCM using a
  12-byte IV. A SHA-256 checksum of the original text is stored beside it.

  Windows PowerShell 5.1 has no built-in AES-GCM, so this unlocks the data with AES in
  counter mode (which is what GCM uses underneath) and then checks the stored SHA-256
  checksum. A wrong passphrase or a damaged file fails that check, so nothing wrong is
  ever used.

  The passphrase is saved with Windows' own protection for your account (DPAPI). Only your
  Windows account, on this computer, can turn the saved file back into the passphrase.
#>

function Test-IsLockedDataFile($Data) {
    if ($null -eq $Data) { return $false }
    $alg = $Data.PSObject.Properties['algorithm']
    $ct  = $Data.PSObject.Properties['ciphertext']
    return ($null -ne $ct -and $null -ne $ct.Value) -or ($null -ne $alg -and $alg.Value -eq 'AES-GCM-256')
}

# Returns the unlocked text, or throws 'WRONG_PASSPHRASE' if the passphrase does not match.
function Unlock-DataFileText($Package, [string]$Passphrase) {
    $salt = [Convert]::FromBase64String([string]$Package.salt)
    $iv   = [Convert]::FromBase64String([string]$Package.iv)
    $ct   = [Convert]::FromBase64String([string]$Package.ciphertext)
    if ($iv.Length -ne 12 -or $ct.Length -lt 16) { throw 'The locked data file is not in the expected format.' }

    try {
        $kdf = New-Object System.Security.Cryptography.Rfc2898DeriveBytes -ArgumentList @(
            $Passphrase, $salt, 100000, [System.Security.Cryptography.HashAlgorithmName]::SHA256)
    } catch {
        throw 'This computer needs .NET Framework 4.7.2 or newer to unlock the file (Windows 10 and 11 normally have it).'
    }
    $key = $kdf.GetBytes(32)
    $kdf.Dispose()

    # The last 16 bytes are the GCM tag; the SHA-256 checksum below does the checking instead.
    $n = $ct.Length - 16
    $blocks = [int][math]::Ceiling($n / 16)
    $counters = New-Object byte[] ($blocks * 16)
    for ($i = 0; $i -lt $blocks; $i++) {
        $o = $i * 16
        [Array]::Copy($iv, 0, $counters, $o, 12)
        $c = [uint32]($i + 2)            # GCM data blocks start at counter 2
        $counters[$o + 12] = [byte](($c -shr 24) -band 0xFF)
        $counters[$o + 13] = [byte](($c -shr 16) -band 0xFF)
        $counters[$o + 14] = [byte](($c -shr 8) -band 0xFF)
        $counters[$o + 15] = [byte]($c -band 0xFF)
    }
    $aes = [System.Security.Cryptography.Aes]::Create()
    $aes.Mode = [System.Security.Cryptography.CipherMode]::ECB
    $aes.Padding = [System.Security.Cryptography.PaddingMode]::None
    $aes.Key = $key
    $enc = $aes.CreateEncryptor()
    $stream = $enc.TransformFinalBlock($counters, 0, $counters.Length)
    $enc.Dispose(); $aes.Dispose()

    # XOR the data with the key stream. BitArray does this in one fast step; a byte-by-byte
    # loop in PowerShell would be very slow for a large file.
    $data = New-Object byte[] $n; [Array]::Copy($ct, 0, $data, 0, $n)
    $ks   = New-Object byte[] $n; [Array]::Copy($stream, 0, $ks, 0, $n)
    $bits = New-Object System.Collections.BitArray -ArgumentList (,$data)
    [void]$bits.Xor((New-Object System.Collections.BitArray -ArgumentList (,$ks)))
    $plain = New-Object byte[] $n
    $bits.CopyTo($plain, 0)

    $sha = [System.Security.Cryptography.SHA256]::Create()
    $check = [Convert]::ToBase64String($sha.ComputeHash($plain))
    $sha.Dispose()
    if ($check -ne [string]$Package.checksum) { throw 'WRONG_PASSPHRASE' }
    return [Text.Encoding]::UTF8.GetString($plain)
}

function Save-Passphrase([Security.SecureString]$Secure, [string]$Path) {
    $dir = Split-Path -Parent $Path
    if ($dir -and -not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
    # No -Key: Windows protects it with your account (DPAPI).
    ConvertFrom-SecureString -SecureString $Secure | Set-Content -Path $Path -Encoding ASCII
}

function Read-SavedPassphrase([string]$Path) {
    if (-not (Test-Path $Path)) { return $null }
    $secure = (Get-Content -Path $Path -Raw).Trim() | ConvertTo-SecureString
    return ConvertFrom-SecurePlain $secure
}

function ConvertFrom-SecurePlain([Security.SecureString]$Secure) {
    $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($Secure)
    try { return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
}
