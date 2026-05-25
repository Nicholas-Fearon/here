"use client";

import { FormEvent, useState } from "react";

type NewFolderFormProps = {
  onCreateFolder: (name: string) => Promise<void>;
};

export function NewFolderForm({ onCreateFolder }: NewFolderFormProps) {
  const [name, setName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextName = name.trim();

    if (!nextName) {
      return;
    }

    setIsSaving(true);
    try {
      await onCreateFolder(nextName);
      setName("");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="stack-form compact-form" onSubmit={handleSubmit}>
      <label className="field">
        <span>New folder</span>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          name="name"
          type="text"
          maxLength={40}
          placeholder="Bills"
          required
        />
      </label>
      <button className="ghost-button wide-button" type="submit" disabled={isSaving}>
        {isSaving ? "Creating..." : "Create folder"}
      </button>
    </form>
  );
}
