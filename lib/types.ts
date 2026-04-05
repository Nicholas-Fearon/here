export type FolderRecord = {
  id: string;
  name: string;
  created_at: string;
};

export type DocumentRecord = {
  id: string;
  folder_id: string;
  name: string;
  mime_type: string;
  size_bytes: number;
  tags: string[];
  created_at: string;
  file: File;
};

export type FolderWithCount = FolderRecord & {
  document_count: number;
};

export type DocumentWithFolder = DocumentRecord & {
  folder_name: string;
};
