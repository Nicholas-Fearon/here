# Here

Here is a Next.js document vault built for a fast MVP with local browser storage.

## Stack

- Next.js App Router
- IndexedDB in the browser for local file storage

## Setup

1. Install dependencies.
2. Start the app:

```bash
npm install
npm run dev
```

## What it does

- No-auth MVP flow for a single shared document library
- Folder creation
- Multi-file document uploads stored in the browser
- Search by file name and tags
- Open documents directly from local browser storage
- Delete flow for stored local files

## Notes

- Data is stored in this browser only.
- Clearing site data or using another browser/device will not carry the files over.
