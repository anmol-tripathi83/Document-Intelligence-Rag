# Document Intelligence RAG System

A full-stack **Retrieval-Augmented Generation (RAG)** web application that lets users securely upload PDF documents, index them page-by-page using vector embeddings, and ask natural-language questions to receive strictly grounded answers backed by verifiable source citations.

**Live Demo:** [FRONTEND URL](https://pdf-intelligence-app.onrender.com)  
**Backend API Health:** [BACKEND HEALTH CHECK](https://pdf-intelligence-api-6xfp.onrender.com/api/health)

> **Note:** Hosted on Render's free tier. If the backend has been idle for 15+ minutes, the first request may take ~30–50 seconds to wake up.

---

## Screenshots

### 1. Grounded Q&A with Expandable Source Proof
![Grounded Q&A with Source Citations](public/workspace-citations.png)

### 2. Multi-Document Search Scope
![Multi-PDF Search](public/multi-pdf-search.png)

### 3. Authentication & 1-Click Demo Access
![Login with Demo Access](public/auth-demo.png)

## Key Features

- **Multi-User Authentication & Isolation:** Email/password authentication via Supabase Auth with PostgreSQL Row Level Security (RLS) so every user can only view, query, and delete their own documents.
- **Page-Aware PDF Ingestion:** Extracts text page-by-page (`unpdf`) with overlapping sliding-window chunking (`1000` characters, `200`-character overlap) while preserving exact page numbers and rejecting scanned image-only PDFs cleanly.
- **768-Dim Vector Search (`pgvector`):** Generates `768`-dimension embeddings with Google's `gemini-embedding-001` (using distinct `RETRIEVAL_DOCUMENT` and `RETRIEVAL_QUERY` task types) and indexes them in Supabase PostgreSQL with an HNSW cosine similarity index.
- **Flexible Search Scope:** Query a **single selected PDF** by default or toggle to search across **all uploaded PDFs** in one click.
- **Grounded Answers & Verifiable Source Proof:** Enforces strict grounding via system instructions (`temperature: 0.2`) to prevent hallucinations. Every response includes inline `[Source N]` references and expandable **Source Proof** cards showing the exact filename, page number, cosine similarity score, verbatim excerpt, and a direct `#page=N` link to open the original private PDF via a 5-minute signed URL.
- **Atomic Upload Rollback:** Automatically cleans up partial database rows and private storage files if any step in the ingestion pipeline fails.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js (Vite), Tailwind CSS v4, Lucide React |
| **Backend** | Node.js, Express.js (ES Modules), Multer, `unpdf` |
| **AI & Embeddings** | Google Gemini API (`@google/genai`) — `gemini-3.5-flash-lite` & `gemini-embedding-001` |
| **Database & Vector Store** | Supabase PostgreSQL + `pgvector` (HNSW Index) |
| **Auth & File Storage** | Supabase Auth + Private Storage Bucket (Signed URLs) |
| **Deployment** | Render (Static Site + Free Web Service) |

---

## How the RAG Pipeline Works

1. **Upload & Extraction:** A user uploads a PDF (up to 10 MB). Express validates the file in memory (`multer`), extracts text page-by-page (`unpdf`), and splits each page into overlapping chunks with word-boundary preservation.
2. **Storage & Embedding:** The original PDF is stored in a private Supabase Storage bucket (`pdfs`). Chunks are batched (20 per request) and embedded into `768`-dimension vectors using `gemini-embedding-001`.
3. **Vector Indexing:** Document metadata and vector embeddings are persisted in PostgreSQL (`documents` and `document_chunks`) under Row Level Security.
4. **Semantic Retrieval:** When a user asks a question, the query is embedded with `RETRIEVAL_QUERY` and matched against the user's chunks via the `match_document_chunks` PostgreSQL RPC using cosine distance (`<=>`), filtered by `user_id` and optionally `document_id`.
5. **Grounded Generation:** Top matching chunks are injected as numbered `[Source N]` context blocks into Gemini (`gemini-3.5-flash-lite`). The model generates an answer strictly from the retrieved excerpts and returns structured citation metadata to the UI.

---

## Project Structure

```text
document-Intelligence-Rag/
├── client/                     # React + Tailwind CSS frontend
│   ├── src/
│   │   ├── components/         # ChatPanel, DocumentSidebar, SourceCitationCard
│   │   ├── config/             # Browser-safe Supabase client
│   │   ├── context/            # AuthContext (session state)
│   │   ├── pages/              # AuthPage, DashboardPage
│   │   ├── services/           # Authenticated API client
│   │   ├── App.jsx
│   │   └── index.css
│   └── vite.config.js
└── server/                     # Node.js + Express backend
    └── src/
        ├── config/             # Gemini SDK & Supabase Admin clients
        ├── controllers/        # documentController, chatController
        ├── middleware/         # JWT auth verification, PDF upload validation
        ├── routes/             # documentRoutes, chatRoutes
        ├── services/           # pdfService, embeddingService, ragService
        └── index.js
```

---

## API Endpoints

All `/api/documents` and `/api/chat` routes require a valid `Authorization: Bearer <supabase_access_token>` header.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/documents` | List all uploaded PDFs for the authenticated user |
| `POST` | `/api/documents/upload` | Upload, extract, chunk, embed, and index a PDF (`multipart/form-data`) |
| `GET` | `/api/documents/:id/url` | Generate a temporary 5-minute signed URL to view the private PDF |
| `DELETE` | `/api/documents/:id` | Delete a PDF from Storage and cascade-delete its chunks |
| `POST` | `/api/chat/ask` | Run vector retrieval and generate a cited answer (`{ question, documentId }`) |

---

## Local Setup

### Prerequisites
- Node.js `v20+` and npm
- A free [Supabase](https://supabase.com/) project (with `pgvector` enabled, `documents` & `document_chunks` tables, `match_document_chunks` RPC, and a private storage bucket named `pdfs`)
- A free [Google AI Studio](https://aistudio.google.com/) Gemini API key

### 1. Clone the Repository
```bash
git clone [https://github.com/YOUR_USERNAME/document-intelligence-rag.git](https://github.com/YOUR_USERNAME/document-intelligence-rag.git)
cd document-intelligence-rag
```

### 2. Configure & Run the Backend (`/server`)
```bash
cd server
npm install
```

Create `server/.env`:
```env
PORT=5000
CLIENT_URL=http://localhost:5173
SUPABASE_URL=[https://your-project-id.supabase.co](https://your-project-id.supabase.co)
SUPABASE_SECRET_KEY=sb_secret_your_secret_key
GEMINI_API_KEY=AIza_your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_EMBEDDING_MODEL=gemini-embedding-001
```

Start the backend:
```bash
npm run dev
```

### 3. Configure & Run the Frontend (`/client`)
```bash
cd ../client
npm install
```

Create `client/.env`:
```env
VITE_API_URL=http://localhost:5000
VITE_SUPABASE_URL=[https://your-project-id.supabase.co](https://your-project-id.supabase.co)
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_publishable_key
```

Start the frontend:
```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Future Improvements

- OCR fallback for scanned / image-only PDFs
- Persistent chat history stored per document in PostgreSQL
- Streaming responses (Server-Sent Events) for lower perceived latency
- Hybrid search combining `pgvector` semantic search with PostgreSQL full-text keyword search