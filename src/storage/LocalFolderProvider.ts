import {
  AppDataPayload,
  BackupItem,
  StorageError,
  StorageLoadResult,
  StorageProvider,
  StorageSaveResult,
} from './StorageTypes';
import { SaveGuard } from './saveGuard';
import {
  saveFolderHandle,
  getStoredFolderHandle,
  clearStoredFolderHandle,
} from './indexedDbHandle';
import { validateAppDataPayload, CURRENT_SCHEMA_VERSION } from './schemaValidator';
import { encryptData, decryptData, EncryptedPackage } from '../utils/security';

export const DATA_FILE_NAME = 'sem-coach-data.json';

function isEncryptedPackageText(text: string): boolean {
  try {
    const obj = JSON.parse(text) as Record<string, unknown>;
    return !!obj && obj.algorithm === 'AES-GCM-256' && typeof obj.ciphertext === 'string';
  } catch {
    return false;
  }
}
export const BACKUPS_DIR_NAME = 'backups';

export class LocalFolderProvider implements StorageProvider {
  private dirHandle: FileSystemDirectoryHandle | null = null;
  private folderName: string | null = null;
  private saveGuard: SaveGuard;

  constructor() {
    this.saveGuard = new SaveGuard();
  }

  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'showDirectoryPicker' in window;
  }

  public canSave(): boolean {
    return this.saveGuard.isSaveEnabled();
  }

  public getLastModified(): number | null {
    return this.saveGuard.getLastModified();
  }

  public getFolderName(): string | null {
    return this.folderName;
  }

  public resetSession(): void {
    this.saveGuard.reset();
  }

  public async hasStoredHandle(): Promise<boolean> {
    const handle = await getStoredFolderHandle();
    return handle !== null;
  }

  /**
   * Prompts user with native folder picker dialog.
   * Stores ONLY the directory handle in IndexedDB (never app data).
   */
  public async chooseFolder(): Promise<{ folderName: string }> {
    if (!this.isSupported()) {
      throw {
        message: 'File System Access API is not supported in this browser. Please open in Microsoft Edge or Google Chrome.',
      } as StorageError;
    }

    try {
      const handle = await (window as any).showDirectoryPicker({
        mode: 'readwrite',
      });
      this.dirHandle = handle;
      this.folderName = handle.name;
      await saveFolderHandle(handle);
      return { folderName: handle.name };
    } catch (err: unknown) {
      const error = err as Error;
      if (error?.name === 'AbortError') {
        throw {
          code: 'USER_CANCELLED',
          message: 'Folder selection was cancelled.',
        } as StorageError;
      }
      throw {
        message: `Failed to access folder: ${error?.message || String(err)}`,
      } as StorageError;
    }
  }

  /**
   * Reconnects to stored folder handle and requests readwrite permission if needed.
   */
  public async reconnect(): Promise<{ success: boolean; folderName?: string }> {
    const handle = await getStoredFolderHandle();
    if (!handle) {
      return { success: false };
    }

    this.dirHandle = handle;
    this.folderName = handle.name;

    try {
      let perm = await (handle as any).queryPermission({ mode: 'readwrite' });
      if (perm !== 'granted') {
        perm = await (handle as any).requestPermission({ mode: 'readwrite' });
      }

      if (perm === 'granted') {
        return { success: true, folderName: handle.name };
      }
      return { success: false };
    } catch {
      return { success: false };
    }
  }

  /**
   * Disconnects active folder handle and clears from IndexedDB.
   */
  public async disconnect(): Promise<void> {
    this.dirHandle = null;
    this.folderName = null;
    this.saveGuard.reset();
    await clearStoredFolderHandle();
  }

  /**
   * Ensures handle is available with granted permission.
   */
  private async ensurePermission(): Promise<FileSystemDirectoryHandle> {
    if (!this.dirHandle) {
      const stored = await getStoredFolderHandle();
      if (!stored) {
        throw {
          code: 'NO_FOLDER',
          message: 'No data folder has been selected. Please choose a folder.',
        } as StorageError;
      }
      this.dirHandle = stored;
      this.folderName = stored.name;
    }

    const perm = await (this.dirHandle as any).queryPermission({ mode: 'readwrite' });
    if (perm !== 'granted') {
      throw {
        code: 'DISCONNECTED',
        message: 'Folder permission is not granted. Reconnection required.',
      } as StorageError;
    }

    return this.dirHandle;
  }

  /**
   * LOAD ON STARTUP:
   * Reads sem-coach-data.json from the chosen folder.
   * If exists: source of truth, validates with Zod, remembers lastModified in memory.
   * If not exists: returns { status: 'not_found' }.
   * If encrypted: returns { status: 'needs_passphrase', ... }.
   * Any other error: returns { status: 'error' }.
   */
  public async load(): Promise<StorageLoadResult> {
    if (!this.isSupported()) {
      return { status: 'unsupported' };
    }

    let dir: FileSystemDirectoryHandle;
    try {
      dir = await this.ensurePermission();
    } catch (err: unknown) {
      const storageErr = err as StorageError;
      if (storageErr?.code === 'DISCONNECTED') {
        return { status: 'disconnected' };
      }
      if (storageErr?.code === 'NO_FOLDER') {
        return { status: 'not_found' };
      }
      return {
        status: 'error',
        error: {
          message: storageErr?.message || 'Failed to access local folder.',
        },
      };
    }

    let fileHandle: FileSystemFileHandle;
    try {
      fileHandle = await dir.getFileHandle(DATA_FILE_NAME, { create: false });
    } catch (err: unknown) {
      const error = err as Error;
      if (error?.name === 'NotFoundError') {
        return { status: 'not_found' };
      }
      return {
        status: 'error',
        error: {
          message: `Unable to open data file "${DATA_FILE_NAME}": ${error?.message || String(err)}`,
        },
      };
    }

    try {
      const file = await fileHandle.getFile();
      const lastModified = file.lastModified;
      const text = await file.text();

      if (!text || !text.trim()) {
        return {
          status: 'error',
          error: {
            message: `Data file "${DATA_FILE_NAME}" is empty (0 bytes).`,
          },
        };
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch (parseErr: unknown) {
        return {
          status: 'error',
          error: {
            message: `Data file "${DATA_FILE_NAME}" is corrupted or contains invalid JSON: ${
              parseErr instanceof Error ? parseErr.message : String(parseErr)
            }`,
          },
        };
      }

      // Check if file is encrypted (.semvault package format)
      const obj = parsed as Record<string, unknown>;
      if (obj && obj.algorithm === 'AES-GCM-256' && typeof obj.ciphertext === 'string') {
        return {
          status: 'needs_passphrase',
          salt: obj.salt as string,
          iv: obj.iv as string,
          ciphertext: obj.ciphertext as string,
          checksum: obj.checksum as string,
        };
      }

      // Validate with Zod
      const validation = validateAppDataPayload(parsed);
      if (!validation.success) {
        return {
          status: 'error',
          error: {
            message: `Validation failed in section [${validation.failedSection}]: ${validation.errorMessage}`,
          },
        };
      }

      // Success: enable saving and store lastModified
      this.saveGuard.onSuccessfulLoad(lastModified);

      return {
        status: 'success',
        data: validation.data,
        lastModified,
        isEncrypted: false,
      };
    } catch (readErr: unknown) {
      const error = readErr as Error;
      return {
        status: 'error',
        error: {
          message: `Failed to read file "${DATA_FILE_NAME}": ${error?.message || String(readErr)}`,
        },
      };
    }
  }

  /**
   * Decrypts encrypted payload package with passphrase, validates, and enables saving.
   */
  public async decryptAndLoad(
    pkg: { salt: string; iv: string; ciphertext: string; checksum: string },
    passphrase: string
  ): Promise<StorageLoadResult> {
    const dir = await this.ensurePermission();
    const fileHandle = await dir.getFileHandle(DATA_FILE_NAME, { create: false });
    const file = await fileHandle.getFile();
    const lastModified = file.lastModified;

    const fullPkg: EncryptedPackage = {
      version: '1.0',
      algorithm: 'AES-GCM-256',
      salt: pkg.salt,
      iv: pkg.iv,
      ciphertext: pkg.ciphertext,
      checksum: pkg.checksum,
      createdAt: new Date().toISOString(),
    };

    let plainText: string;
    try {
      plainText = await decryptData(fullPkg, passphrase);
    } catch (decryptErr: unknown) {
      return {
        status: 'error',
        error: {
          message: `Decryption failed: Incorrect passphrase or corrupted data. (${
            decryptErr instanceof Error ? decryptErr.message : String(decryptErr)
          })`,
        },
      };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(plainText);
    } catch (jsonErr: unknown) {
      return {
        status: 'error',
        error: {
          message: `Decrypted content is not valid JSON: ${
            jsonErr instanceof Error ? jsonErr.message : String(jsonErr)
          }`,
        },
      };
    }

    const validation = validateAppDataPayload(parsed);
    if (!validation.success) {
      return {
        status: 'error',
        error: {
          message: `Validation failed after decryption in section [${validation.failedSection}]: ${validation.errorMessage}`,
        },
      };
    }

    this.saveGuard.onSuccessfulLoad(lastModified);

    return {
      status: 'success',
      data: validation.data,
      lastModified,
      isEncrypted: true,
    };
  }

  /**
   * INITIALIZE WORKSPACE:
   * Creates sem-coach-data.json with initial payload only after user chooses.
   * Enables saving in session guard.
   */
  public async initializeWorkspace(
    data: AppDataPayload,
    encryptionPassphrase?: string | null
  ): Promise<{ lastModified: number }> {
    const dir = await this.ensurePermission();
    const fileHandle = await dir.getFileHandle(DATA_FILE_NAME, { create: true });

    let writeContent: string;
    data.schemaVersion = CURRENT_SCHEMA_VERSION;
    data.exportedAt = new Date().toISOString();

    if (encryptionPassphrase && encryptionPassphrase.trim()) {
      const rawJson = JSON.stringify(data, null, 2);
      const pkg = await encryptData(rawJson, encryptionPassphrase);
      writeContent = JSON.stringify(pkg, null, 2);
      data.isEncrypted = true;
    } else {
      writeContent = JSON.stringify(data, null, 2);
      data.isEncrypted = false;
    }

    const writable = await (fileHandle as any).createWritable();
    await writable.write(writeContent);
    await writable.close();

    const file = await fileHandle.getFile();
    const lastModified = file.lastModified;

    this.saveGuard.onExplicitInitialization(lastModified);

    return { lastModified };
  }

  /**
   * SAVE TO LOCAL FOLDER:
   * Strictly guarded by saveGuard.
   * External change safety: checks file's lastModified before write.
   * Rolling backup: captures hourly snapshot in "backups" subfolder before overwriting.
   */
  public async save(
    data: AppDataPayload,
    forceOverwrite?: boolean,
    encryptionPassphrase?: string | null
  ): Promise<StorageSaveResult> {
    // HARD RULE: saving is disabled until load/init completes
    this.saveGuard.assertCanSave();

    let dir: FileSystemDirectoryHandle;
    try {
      dir = await this.ensurePermission();
    } catch (err: unknown) {
      const storageErr = err as StorageError;
      if (storageErr?.code === 'DISCONNECTED') {
        return { status: 'disconnected' };
      }
      return {
        status: 'error',
        error: { message: storageErr?.message || 'Folder is unreachable.' },
      };
    }

    let fileHandle: FileSystemFileHandle;
    try {
      fileHandle = await dir.getFileHandle(DATA_FILE_NAME, { create: true });
    } catch (err: unknown) {
      return {
        status: 'error',
        error: { message: `Unable to access "${DATA_FILE_NAME}" for writing: ${String(err)}` },
      };
    }

    // EXTERNAL CHANGE DETECTION: compare file.lastModified with remembered lastModified
    const currentFile = await fileHandle.getFile();
    const sessionLastModified = this.saveGuard.getLastModified();

    if (!forceOverwrite && sessionLastModified !== null && currentFile.size > 0) {
      // If disk timestamp is newer or differs by > 500ms from remembered session timestamp
      if (Math.abs(currentFile.lastModified - sessionLastModified) > 500) {
        return {
          status: 'conflict',
          diskLastModified: currentFile.lastModified,
          error: {
            message: `Conflict: "${DATA_FILE_NAME}" has been modified on disk by OneDrive or another application.`,
          },
        };
      }
    }

    // CREATE ROLLING BACKUP IN "backups" SUBFOLDER BEFORE OVERWRITING.
    // The backup is a copy of the file as it is on disk right now (the version about to be
    // replaced), so a bad change can always be undone from the backups folder.
    try {
      await this.createBackup(data, encryptionPassphrase, currentFile);
    } catch (backupErr) {
      console.warn('[Rolling Backup Notice]', backupErr);
    }

    // PREPARE CONTENT
    data.schemaVersion = CURRENT_SCHEMA_VERSION;
    data.exportedAt = new Date().toISOString();

    let contentToWrite: string;
    if (encryptionPassphrase && encryptionPassphrase.trim()) {
      const rawJson = JSON.stringify(data, null, 2);
      const pkg = await encryptData(rawJson, encryptionPassphrase);
      contentToWrite = JSON.stringify(pkg, null, 2);
    } else {
      contentToWrite = JSON.stringify(data, null, 2);
    }

    try {
      const writable = await (fileHandle as any).createWritable();
      await writable.write(contentToWrite);
      await writable.close();

      const updatedFile = await fileHandle.getFile();
      const newLastModified = updatedFile.lastModified;

      this.saveGuard.updateLastModified(newLastModified);

      return {
        status: 'success',
        lastModified: newLastModified,
      };
    } catch (writeErr: unknown) {
      return {
        status: 'error',
        error: {
          message: `Failed to write to "${DATA_FILE_NAME}": ${
            writeErr instanceof Error ? writeErr.message : String(writeErr)
          }`,
        },
      };
    }
  }

  /**
   * Checks if data file changed on disk externally without saving.
   */
  public async checkExternalChange(): Promise<{ changed: boolean; diskLastModified?: number }> {
    if (!this.dirHandle || !this.canSave()) {
      return { changed: false };
    }

    try {
      const perm = await (this.dirHandle as any).queryPermission({ mode: 'readwrite' });
      if (perm !== 'granted') return { changed: false };

      const fileHandle = await this.dirHandle.getFileHandle(DATA_FILE_NAME, { create: false });
      const file = await fileHandle.getFile();
      const sessionLastModified = this.saveGuard.getLastModified();

      if (sessionLastModified !== null && Math.abs(file.lastModified - sessionLastModified) > 500) {
        return { changed: true, diskLastModified: file.lastModified };
      }
    } catch {
      // Ignore background check failure
    }

    return { changed: false };
  }

  /**
   * ROLLING BACKUPS:
   * Kept in "backups" subfolder inside chosen folder.
   * Timestamped names: sem-backup-YYYY-MM-DDTHH-mm-ss.json
   * At most one per hour (skips if one exists from the current hour).
   * Keeps newest 30, deletes older.
   */
  public async createBackup(
    data: AppDataPayload,
    encryptionPassphrase?: string | null,
    previousFile?: File
  ): Promise<void> {
    const dir = await this.ensurePermission();

    const existingBackups = await this.listBackups();

    const now = new Date();
    const currentHourPrefix = `sem-backup-${now.toISOString().slice(0, 13)}`; // e.g. sem-backup-2026-10-28T10
    const hasBackupThisHour = existingBackups.some((b) => b.name.startsWith(currentHourPrefix));

    if (hasBackupThisHour) {
      return; // At most one per hour
    }

    // Prefer the previous on-disk version; fall back to the data being saved only when
    // there is no previous file (e.g. first save).
    let backupContent: string;
    const previousText = previousFile && previousFile.size > 0 ? await previousFile.text() : '';
    if (previousText.trim()) {
      backupContent = previousText;
    } else {
      backupContent = JSON.stringify(data, null, 2);
    }

    // When the passphrase lock is on, every backup is written encrypted too.
    if (encryptionPassphrase && encryptionPassphrase.trim() && !isEncryptedPackageText(backupContent)) {
      const pkg = await encryptData(backupContent, encryptionPassphrase);
      backupContent = JSON.stringify(pkg, null, 2);
    }

    const backupsDir = await dir.getDirectoryHandle(BACKUPS_DIR_NAME, { create: true });
    const timestampName = `sem-backup-${now.toISOString().replace(/[:.]/g, '-')}.json`;
    const backupFileHandle = await backupsDir.getFileHandle(timestampName, { create: true });

    const writable = await (backupFileHandle as any).createWritable();
    await writable.write(backupContent);
    await writable.close();

    // Prune backups beyond newest 30
    if (existingBackups.length >= 30) {
      // Sort oldest first
      const sortedByAge = [...existingBackups].sort(
        (a, b) => new Date(a.createdDateTime).getTime() - new Date(b.createdDateTime).getTime()
      );
      const toDeleteCount = sortedByAge.length - 29;
      for (let i = 0; i < toDeleteCount; i++) {
        try {
          await backupsDir.removeEntry(sortedByAge[i].name);
        } catch {
          // Continue
        }
      }
    }
  }

  /**
   * Lists available backup items in the "backups" subfolder.
   */
  public async listBackups(): Promise<BackupItem[]> {
    const dir = await this.ensurePermission();
    let backupsDir: FileSystemDirectoryHandle;
    try {
      backupsDir = await dir.getDirectoryHandle(BACKUPS_DIR_NAME, { create: false });
    } catch {
      return [];
    }

    const items: BackupItem[] = [];

    try {
      for await (const [name, handle] of (backupsDir as any).entries()) {
        if (handle.kind === 'file' && name.endsWith('.json')) {
          try {
            const file = await handle.getFile();
            items.push({
              id: name,
              name,
              createdDateTime: new Date(file.lastModified).toISOString(),
              lastModifiedDateTime: new Date(file.lastModified).toISOString(),
              size: file.size,
            });
          } catch {
            // Skip unreadable item
          }
        }
      }
    } catch {
      // In case entries() iterator fails
    }

    // Sort newest first
    return items.sort(
      (a, b) => new Date(b.createdDateTime).getTime() - new Date(a.createdDateTime).getTime()
    );
  }

  /**
   * Restores a backup file from the "backups" subfolder.
   */
  public async restoreBackup(
    backupName: string,
    encryptionPassphrase?: string | null
  ): Promise<StorageLoadResult> {
    const dir = await this.ensurePermission();
    const backupsDir = await dir.getDirectoryHandle(BACKUPS_DIR_NAME, { create: false });
    const fileHandle = await backupsDir.getFileHandle(backupName, { create: false });
    const file = await fileHandle.getFile();
    const text = await file.text();

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch (parseErr: unknown) {
      return {
        status: 'error',
        error: {
          message: `Backup file "${backupName}" is not valid JSON: ${
            parseErr instanceof Error ? parseErr.message : String(parseErr)
          }`,
        },
      };
    }

    // Encrypted backup (written while the passphrase lock was on)
    const maybePkg = parsed as Record<string, unknown>;
    if (maybePkg && maybePkg.algorithm === 'AES-GCM-256' && typeof maybePkg.ciphertext === 'string') {
      if (!encryptionPassphrase) {
        return {
          status: 'error',
          error: {
            message: `Backup "${backupName}" is encrypted. Turn on the passphrase lock with the same passphrase to restore it.`,
          },
        };
      }
      try {
        const plain = await decryptData(maybePkg as unknown as EncryptedPackage, encryptionPassphrase);
        parsed = JSON.parse(plain);
      } catch (decryptErr: unknown) {
        return {
          status: 'error',
          error: {
            message: `Backup "${backupName}" could not be decrypted with the current passphrase. (${
              decryptErr instanceof Error ? decryptErr.message : String(decryptErr)
            })`,
          },
        };
      }
    }

    const validation = validateAppDataPayload(parsed);
    if (!validation.success) {
      return {
        status: 'error',
        error: {
          message: `Backup "${backupName}" failed validation in section [${validation.failedSection}]: ${validation.errorMessage}`,
        },
      };
    }

    return {
      status: 'success',
      data: validation.data,
      lastModified: file.lastModified,
    };
  }
}
