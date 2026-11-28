# CareerCampusAI

**Placement Intelligence and Career Guidance System**

---

## Problem Statement

Placement-related information is commonly distributed across policies, notices, PDFs and department announcements. Students must manually understand complex eligibility criteria and often receive inconsistent career guidance.

Generic AI assistants can also produce unsupported answers and invent document references.

**CareerCampusAI** addresses this problem by providing a centralized, source-grounded placement platform for college students and placement-cell administrators.

---

## Architecture and Methodology

### System Architecture

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | FastAPI, Uvicorn |
| Authentication | JWT-based authentication |
| Database | SQLite, SQLAlchemy |
| Document Processing | PyMuPDF PDF extraction |
| Embeddings | Sentence Transformers |
| Vector Search | FAISS |
| Response Grounding | Retrieval-Augmented Generation |

### Methodology

1. Placement rules and company notices are uploaded as PDF documents.
2. PDF content is extracted, divided into chunks and assigned document metadata.
3. Each chunk is converted into an embedding vector.
4. FAISS stores the vectors and retrieves relevant chunks for a student query.
5. The system generates an answer using only relevant retrieved context.
6. Answers include document names and page numbers when available.
7. Eligibility is calculated from the student's CGPA, branch, backlogs and the company's criteria.

### Major Features

- Student and administrator authentication
- Placement eligibility analyzer
- Company directory and comparison
- Source-grounded AI career assistant
- Career roadmap generator
- Interview preparation
- Resume guidance
- PDF document management
- Knowledge-base health monitoring
- Retrieval inspector for viva demonstration

---

## Results and Discussions

- A complete React frontend was created for student and administrator workspaces.
- FastAPI backend APIs support authentication, profile management, RAG chat, eligibility, companies, roadmaps, interview preparation, resume guidance and document operations.
- The frontend production build completed successfully.
- The backend health endpoint was verified as healthy.
- The existing FAISS knowledge base was initialized and contained **36 indexed vectors** during verification.
- Company eligibility is calculated transparently using profile values instead of invented readiness scores.
- Answers are supported by document-based retrieval and clearly indicate when reliable information is unavailable.
- The retrieval inspector displays retrieved chunks, document names, page numbers and similarity scores.

---

## Conclusion

CareerCampusAI demonstrates how structured placement data and retrieval-augmented generation can create a reliable campus placement assistant. It reduces reliance on manually searching multiple documents and helps students understand eligibility and preparation requirements.

The project combines real-time profile analysis, source-grounded AI responses and administrative knowledge-base controls in a single platform.

---

## Key Project Outcome / Impact

- Centralizes placement rules and company notices
- Provides transparent, profile-based eligibility checks
- Helps students prepare with role-specific career guidance
- Improves discovery of relevant institutional documents
- Prevents unsupported AI answers by exposing source context
- Gives placement administrators tools to manage and rebuild the knowledge base
- Demonstrates a practical application of RAG and vector similarity search

---

## References

1. React Documentation - https://react.dev/
2. Vite Documentation - https://vite.dev/
3. Tailwind CSS Documentation - https://tailwindcss.com/
4. FastAPI Documentation - https://fastapi.tiangolo.com/
5. SQLAlchemy Documentation - https://www.sqlalchemy.org/
6. Sentence Transformers - https://www.sbert.net/
7. FAISS - https://github.com/facebookresearch/faiss
8. PyMuPDF Documentation - https://pymupdf.readthedocs.io/
9. Lewis, P. et al., "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks"
10. Google Gemini API Documentation - https://ai.google.dev/
