/**
 * IndexedDB storage for FileSystemDirectoryHandle ONLY.
 * NEVER stores application or customer data.
 */

const DB_NAME = 'sem_coach_handle_db';
const STORE_NAME = 'handles';
const HANDLE_KEY = 'data_folder_handle';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      return reject(new Error('IndexedDB is not supported in this browser.'));
    }

    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open handle database'));
  });
}

export async function saveFolderHandle(handle: FileSystemDirectoryHandle): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(handle, HANDLE_KEY);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to store folder handle'));
    tx.oncomplete = () => db.close();
  });
}

export async function getStoredFolderHandle(): Promise<FileSystemDirectoryHandle | null> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(HANDLE_KEY);

      req.onsuccess = () => {
        resolve((req.result as FileSystemDirectoryHandle) || null);
      };
      req.onerror = () => reject(req.error || new Error('Failed to retrieve folder handle'));
      tx.oncomplete = () => db.close();
    });
  } catch {
    return null;
  }
}

export async function clearStoredFolderHandle(): Promise<void> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(HANDLE_KEY);

      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error || new Error('Failed to clear folder handle'));
      tx.oncomplete = () => db.close();
    });
  } catch {
    // Ignore error on clearing
  }
}
