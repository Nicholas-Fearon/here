import type { DocumentRecord, FolderRecord } from "@/lib/types";

const DB_NAME = "here-mvp-db";
const DB_VERSION = 1;
const FOLDER_STORE = "folders";
const DOCUMENT_STORE = "documents";

export const DEFAULT_FOLDERS = ["Bills", "Identity", "Personal", "Travel"];

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.addEventListener("upgradeneeded", () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(FOLDER_STORE)) {
        db.createObjectStore(FOLDER_STORE, { keyPath: "id" });
      }

      if (!db.objectStoreNames.contains(DOCUMENT_STORE)) {
        db.createObjectStore(DOCUMENT_STORE, { keyPath: "id" });
      }
    });

    request.addEventListener("success", () => resolve(request.result));
    request.addEventListener("error", () => reject(request.error));
  });
}

function getAllRecords<T>(db: IDBDatabase, storeName: string) {
  return new Promise<T[]>((resolve, reject) => {
    const transaction = db.transaction(storeName, "readonly");
    const store = transaction.objectStore(storeName);
    const request = store.getAll();

    request.addEventListener("success", () => resolve(request.result as T[]));
    request.addEventListener("error", () => reject(request.error));
  });
}

function putRecord<T>(db: IDBDatabase, storeName: string, value: T) {
  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(storeName, "readwrite");
    const store = transaction.objectStore(storeName);
    const request = store.put(value);

    request.addEventListener("success", () => resolve());
    request.addEventListener("error", () => reject(request.error));
  });
}

function deleteRecord(db: IDBDatabase, storeName: string, key: string) {
  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(storeName, "readwrite");
    const store = transaction.objectStore(storeName);
    const request = store.delete(key);

    request.addEventListener("success", () => resolve());
    request.addEventListener("error", () => reject(request.error));
  });
}

export async function loadLibrary() {
  const db = await openDatabase();
  const [folders, documents] = await Promise.all([
    getAllRecords<FolderRecord>(db, FOLDER_STORE),
    getAllRecords<DocumentRecord>(db, DOCUMENT_STORE),
  ]);

  if (!folders.length) {
    const seededFolders = DEFAULT_FOLDERS.map((name) => ({
      id: crypto.randomUUID(),
      name,
      created_at: new Date().toISOString(),
    }));

    await Promise.all(seededFolders.map((folder) => putRecord(db, FOLDER_STORE, folder)));

    return {
      folders: seededFolders.sort((a, b) => a.name.localeCompare(b.name)),
      documents: [],
    };
  }

  return {
    folders: folders.sort((a, b) => a.name.localeCompare(b.name)),
    documents: documents.sort((a, b) => b.created_at.localeCompare(a.created_at)),
  };
}

export async function createFolder(name: string) {
  const db = await openDatabase();
  const folder: FolderRecord = {
    id: crypto.randomUUID(),
    name,
    created_at: new Date().toISOString(),
  };

  await putRecord(db, FOLDER_STORE, folder);
  return folder;
}

export async function saveDocuments(input: {
  folderId: string;
  tags: string[];
  files: File[];
}) {
  const db = await openDatabase();

  const documents = input.files.map(
    (file): DocumentRecord => ({
      id: crypto.randomUUID(),
      folder_id: input.folderId,
      name: file.name,
      mime_type: file.type || "application/octet-stream",
      size_bytes: file.size,
      tags: input.tags,
      created_at: new Date().toISOString(),
      file,
    }),
  );

  await Promise.all(documents.map((document) => putRecord(db, DOCUMENT_STORE, document)));
  return documents;
}

export async function removeDocument(documentId: string) {
  const db = await openDatabase();
  await deleteRecord(db, DOCUMENT_STORE, documentId);
}
