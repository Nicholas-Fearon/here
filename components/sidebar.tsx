import { FileText, FolderClosed, Search } from "lucide-react";

import type { FolderWithCount } from "@/lib/types";
import { cn } from "@/lib/utils";

type SidebarProps = {
  folders: FolderWithCount[];
  activeFolder: string;
  onSelectFolder: (folderId: string) => void;
};

export function Sidebar({ folders, activeFolder, onSelectFolder }: SidebarProps) {
  const allCount = folders.reduce((total, folder) => total + folder.document_count, 0);

  return (
    <aside className="sidebar">
      <div className="sidebar-card">
        <div className="sidebar-heading">
          <span className="eyebrow">Navigation</span>
          <h2>Folders</h2>
        </div>

        <button
          className={cn("folder-item", activeFolder === "all" && "active")}
          type="button"
          onClick={() => onSelectFolder("all")}
        >
          <div className="folder-label">
            <FolderClosed size={16} />
            <span>All documents</span>
          </div>
          <span className="folder-count">{allCount}</span>
        </button>

        {folders.map((folder) => (
          <button
            key={folder.id}
            className={cn("folder-item", activeFolder === folder.id && "active")}
            type="button"
            onClick={() => onSelectFolder(folder.id)}
          >
            <div className="folder-label">
              <FolderClosed size={16} />
              <span>{folder.name}</span>
            </div>
            <span className="folder-count">{folder.document_count}</span>
          </button>
        ))}
      </div>

      <div className="sidebar-card tip-card">
        <div className="sidebar-heading compact">
          <span className="eyebrow">How it works</span>
        </div>
        <div className="tip-line">
          <FileText size={16} />
          <span>Store PDFs, scans, and image documents locally.</span>
        </div>
        <div className="tip-line">
          <Search size={16} />
          <span>Use folders and tags to find documents faster.</span>
        </div>
      </div>
    </aside>
  );
}
