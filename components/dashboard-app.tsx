"use client";

import { useEffect, useMemo, useState } from "react";
import { FolderPlus, Search, Upload } from "lucide-react";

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

  const totalSize = useMemo(
    () => documents.reduce((sum, document) => sum + document.size_bytes, 0),
    [documents],
  );

  const recentCount = useMemo(() => {
    const now = Date.now();
    const week = 7 * 24 * 60 * 60 * 1000;

    return documents.filter((document) => now - new Date(document.created_at).getTime() < week).length;
  }, [documents]);

  const totalSizeLabel = useMemo(() => {
    const megabytes = totalSize / 1024 / 1024;

    if (megabytes >= 1) {
      return `${Math.round(megabytes * 10) / 10} MB`;
    }

    return `${Math.round(totalSize / 1024)} KB`;
  }, [totalSize]);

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
          <div className="hero-copy-block">
            <p className="eyebrow">Here dashboard</p>
            <h2>Organize the paperwork you actually need.</h2>
            <p className="lead">
              Upload your water bills, electric bills, passport scans, and
              anything else you want easy to find later.
            </p>
          </div>

          <div className="dashboard-summary-grid">
            <div className="summary-card">
              <span>Total documents</span>
              <strong>{documents.length}</strong>
            </div>
            <div className="summary-card">
              <span>Folders</span>
              <strong>{folders.length}</strong>
            </div>
            <div className="summary-card">
              <span>Added this week</span>
              <strong>{recentCount}</strong>
            </div>
            <div className="summary-card">
              <span>Library size</span>
              <strong>{totalSizeLabel}</strong>
            </div>
          </div>
        </header>

        <section className="content-grid">
          <div className="stack">
            <div className="panel control-deck">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">Workspace</span>
                  <h2>Search and organize</h2>
                </div>
              </div>

              <div className="search-toolbar control-search">
                <label className="search-field">
                  <Search size={16} />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    type="search"
                    placeholder="Search by name, tag, or folder"
                  />
                </label>
              </div>

              <div className="control-grid">
                <div className="control-panel">
                  <div className="control-panel-header">
                    <Upload size={18} />
                    <div>
                      <h3>Upload</h3>
                      <p className="muted-copy">Add files into the selected folder.</p>
                    </div>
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

                <div className="control-panel">
                  <div className="control-panel-header">
                    <FolderPlus size={18} />
                    <div>
                      <h3>New folder</h3>
                      <p className="muted-copy">Create clean categories for your files.</p>
                    </div>
                  </div>
                  <NewFolderForm onCreateFolder={handleCreateFolder} />
                </div>
              </div>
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
