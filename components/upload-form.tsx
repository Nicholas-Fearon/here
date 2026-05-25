"use client";

import { FormEvent, useState } from "react";

import type { FolderRecord } from "@/lib/types";

type UploadFormProps = {
  folders: FolderRecord[];
  selectedFolderId: string;
  onUpload: (input: {
    folderId: string;
    tags: string;
    files: FileList | null;
  }) => Promise<void>;
};

export function UploadForm({
  folders,
  selectedFolderId,
  onUpload,
}: UploadFormProps) {
  const [folderId, setFolderId] = useState(selectedFolderId === "all" ? folders[0]?.id || "" : selectedFolderId);
  const [tags, setTags] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fileInput = form.elements.namedItem("files") as HTMLInputElement | null;

    setIsUploading(true);
    try {
      await onUpload({
        folderId,
        tags,
        files: fileInput?.files || null,
      });
      form.reset();
      setTags("");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <form className="upload-form compact-form" onSubmit={handleSubmit}>
      <label className="field">
        <span>Files</span>
        <input name="files" type="file" multiple required />
      </label>

      <div className="form-row">
        <label className="field">
          <span>Folder</span>
          <select
            name="folderId"
            value={folderId}
            onChange={(event) => setFolderId(event.target.value)}
          >
            {folders.map((folder) => (
              <option key={folder.id} value={folder.id}>
                {folder.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Tags</span>
          <input
            value={tags}
            onChange={(event) => setTags(event.target.value)}
            name="tags"
            type="text"
            placeholder="passport, utilities, 2026"
          />
        </label>
      </div>

      <button className="primary-button wide-button" type="submit" disabled={isUploading}>
        {isUploading ? "Uploading..." : "Upload documents"}
      </button>
    </form>
  );
}
