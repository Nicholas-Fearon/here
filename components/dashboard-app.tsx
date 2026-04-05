"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";

import { DocumentCard } from "@/components/document-card";
import { NewFolderForm } from "@/components/new-folder-form";
import { Sidebar } from "@/components/sidebar";
import { UploadForm } from "@/components/upload-form";
import { createFolder, loadLibrary, removeDocument, saveDocuments } from "@/lib/local-store";
import type { DocumentRecord, DocumentWithFolder, FolderRecord, FolderWithCount } from "@/lib/types";
import { sanitizeTags } from "@/lib/utils";

export function DashboardApp() {
  const [folders, setFolders] = useState<FolderRecord[]>([]);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [selectedFolder, setSelectedFolder] = useState("all");
  const [query, setQuery] = useState("");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    loadLibrary().then(({ folders, documents }) => {
      setFolders(folders);
      setDocuments(documents);
      setIsReady(true);
    });
  }, []);

  const visibleDocuments = useMemo(() => {
    return documents.filter((document) => {
      if (selectedFolder !== "all" && document.folder_id !== selectedFolder) {
        return false;
      }

      if (!query) {
        return true;
      }

      const folderName = folders.find((folder) => folder.id === document.folder_id)?.name || "";
      const haystack = `${document.name} ${folderName} ${document.tags.join(" ")}`.toLowerCase();
      return haystack.includes(query.toLowerCase());
    });
  }, [documents, folders, query, selectedFolder]);

  const folderNameById = useMemo(
    () => new Map(folders.map((folder) => [folder.id, folder.name])),
    [folders],
  );

  const foldersWithCount: FolderWithCount[] = useMemo(
    () =>
      folders.map((folder) => ({
        ...folder,
        document_count: documents.filter((document) => document.folder_id === folder.id).length,
      })),
    [folders, documents],
  );

  const documentsWithFolder: DocumentWithFolder[] = useMemo(
    () =>
      visibleDocuments.map((document) => ({
        ...document,
        folder_name: folderNameById.get(document.folder_id) || "Unsorted",
      })),
    [visibleDocuments, folderNameById],
  );

  async function handleCreateFolder(name: string) {
    const folder = await createFolder(name);
    setFolders((current) => [...current, folder].sort((a, b) => a.name.localeCompare(b.name)));
  }

  async function handleUpload(input: { folderId: string; tags: string; files: FileList | null }) {
    if (!input.files?.length) {
      return;
    }

    const created = await saveDocuments({
      folderId: input.folderId,
      tags: sanitizeTags(input.tags),
      files: Array.from(input.files),
    });

    setDocuments((current) =>
      [...created, ...current].sort((a, b) => b.created_at.localeCompare(a.created_at)),
    );
  }

  async function handleDelete(documentId: string) {
    await removeDocument(documentId);
    setDocuments((current) => current.filter((document) => document.id !== documentId));
  }

  return (
    <main className="app-shell">
      <Sidebar
        folders={foldersWithCount}
        activeFolder={selectedFolder}
        onSelectFolder={setSelectedFolder}
      />

      <section className="main-content">
        <header className="hero-panel">
          <div>
            <p className="eyebrow">Here dashboard</p>
            <h2>Organize the paperwork you actually need.</h2>
            <p className="lead">
              Upload your water bills, electric bills, passport scans, and
              anything else you want easy to find later.
            </p>
          </div>
        </header>

        <section className="content-grid">
          <div className="stack">
            <div className="panel">
              <div className="section-heading">
                <h2>Search</h2>
              </div>

              <div className="search-toolbar">
                <label className="search-field">
                  <Search size={16} />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    type="search"
                    placeholder="Search by name or tags"
                  />
                </label>
              </div>
            </div>

            <div className="panel">
              <div className="section-heading">
                <h2>Upload documents</h2>
              </div>
              {folders.length ? (
                <UploadForm
                  folders={folders}
                  selectedFolderId={selectedFolder}
                  onUpload={handleUpload}
                />
              ) : (
                <p className="muted-copy">Create a folder first, then upload documents into it.</p>
              )}
            </div>

            <div className="panel">
              <div className="section-heading">
                <h2>Library</h2>
                <p className="muted-copy">{documentsWithFolder.length} results</p>
              </div>

              {!isReady ? (
                <div className="empty-state">Loading your local library.</div>
              ) : documentsWithFolder.length ? (
                <div className="document-list">
                  {documentsWithFolder.map((document) => (
                    <DocumentCard
                      key={document.id}
                      document={document}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  No documents yet. Upload your first file to start your archive.
                </div>
              )}
            </div>
          </div>

          <div className="stack">
            <div className="panel">
              <div className="section-heading">
                <h2>Create folder</h2>
              </div>
              <NewFolderForm onCreateFolder={handleCreateFolder} />
            </div>

            <div className="panel">
              <div className="section-heading">
                <h2>Current view</h2>
              </div>
              <div className="detail-card">
                <p className="eyebrow">Folder filter</p>
                <h3>{selectedFolder === "all" ? "All documents" : folderNameById.get(selectedFolder)}</h3>
                <p className="muted-copy">
                  {query ? `Searching for "${query}"` : "Showing your latest uploaded documents."}
                </p>
              </div>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}
