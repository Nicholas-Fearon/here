"use client";

import { ExternalLink, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import type { DocumentWithFolder } from "@/lib/types";
import { formatBytes, formatDate } from "@/lib/utils";

type DocumentCardProps = {
  document: DocumentWithFolder;
  onDelete: (documentId: string) => Promise<void>;
};

export function DocumentCard({ document, onDelete }: DocumentCardProps) {
  const [objectUrl, setObjectUrl] = useState("");

  useEffect(() => {
    const nextUrl = URL.createObjectURL(document.file);
    setObjectUrl(nextUrl);

    return () => URL.revokeObjectURL(nextUrl);
  }, [document.file]);

  return (
    <article className="document-card">
      <div className="document-card-main">
        <div className="document-card-top">
          <p className="document-folder">{document.folder_name}</p>
          <h3>{document.name}</h3>
          <p className="muted-copy document-meta-line">
            {formatBytes(document.size_bytes)} · Added {formatDate(document.created_at)}
          </p>
        </div>

        <div className="document-actions">
          {objectUrl ? (
            <a
              className="primary-button small-button"
              href={objectUrl}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={14} />
              Open
            </a>
          ) : (
            <span className="muted-copy">Preview unavailable</span>
          )}

          <button className="ghost-button small-button" type="button" onClick={() => onDelete(document.id)}>
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      </div>

      <div className="tag-row">
        {document.tags.length ? (
          document.tags.map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))
        ) : (
          <span className="tag muted-tag">No tags</span>
        )}
      </div>

    </article>
  );
}
