import re
from sqlalchemy.orm import Session
from app.services.embeddings import EmbeddingService
from app.services.vector_store import VectorStoreManager
from app.models.database_models import DocumentChunk, Document


class HybridRetriever:
    def __init__(self, vector_store: VectorStoreManager):
        self.vector_store = vector_store

    def retrieve_chunks(self, db: Session, query: str, top_k: int = 5, score_threshold: float = 0.30) -> list[dict]:
        """
        Retrieves top-K relevant chunks matching query embedding.
        Returns list of dicts with chunk text, page_number, doc_name, company, score.
        """
        query_emb = EmbeddingService.encode_text(query)
        query_lower = query.lower()
        known_companies = [
            company
            for (company,) in db.query(Document.company)
            .filter(Document.company.isnot(None))
            .distinct()
            .all()
        ]
        requested_company = next(
            (
                company for company in known_companies
                if company.lower() in query_lower
                or (
                    company.lower().startswith("demo ")
                    and company[5:].lower() in query_lower
                )
            ),
            None,
        )
        faiss_results = self.vector_store.search(query_emb, top_k=top_k * 4)

        if not faiss_results:
            return []

        stop_words = {
            "a", "an", "and", "are", "as", "at", "be", "can", "do", "does",
            "for", "from", "how", "i", "in", "is", "it", "me", "of", "on",
            "or", "the", "this", "to", "what", "when", "which", "who", "with",
            "would", "you", "your",
        }
        query_tokens = re.findall(r"\b[a-z0-9]+(?:\.[0-9]+)?\b", query_lower)
        query_terms = set(query_tokens) - stop_words
        query_phrases = {
            (left, right)
            for left, right in zip(query_tokens, query_tokens[1:])
            if left not in stop_words and right not in stop_words
        }
        ranked_chunks = []
        for vector_id, score in faiss_results:
            chunk_record = db.query(DocumentChunk).filter(DocumentChunk.vector_id == vector_id).first()
            if chunk_record:
                if requested_company and chunk_record.company != requested_company:
                    continue

                doc_record = db.query(Document).filter(Document.id == chunk_record.document_id).first()
                doc_name = doc_record.filename if doc_record else "Unknown Document"

                chunk_tokens = re.findall(
                    r"\b[a-z0-9]+(?:\.[0-9]+)?\b",
                    f"{doc_name} {chunk_record.text}".lower(),
                )
                chunk_terms = set(chunk_tokens)
                chunk_phrases = set(zip(chunk_tokens, chunk_tokens[1:]))
                lexical_score = (
                    len(query_terms & chunk_terms) / len(query_terms)
                    if query_terms else 0
                )
                phrase_score = (
                    len(query_phrases & chunk_phrases) / len(query_phrases)
                    if query_phrases else 0
                )
                hybrid_score = float(score) + 0.20 * lexical_score + 0.30 * phrase_score
                if hybrid_score < score_threshold:
                    continue

                ranked_chunks.append((hybrid_score, {
                    "chunk_id": chunk_record.chunk_id,
                    "document_id": chunk_record.document_id,
                    "document_name": doc_name,
                    "page_number": chunk_record.page_number,
                    "category": chunk_record.category or (doc_record.category if doc_record else None),
                    "company": chunk_record.company or (doc_record.company if doc_record else None),
                    "text": chunk_record.text,
                    "similarity_score": round(float(score), 4)
                }))

        ranked_chunks.sort(key=lambda result: result[0], reverse=True)
        return [chunk for _, chunk in ranked_chunks[:top_k]]
