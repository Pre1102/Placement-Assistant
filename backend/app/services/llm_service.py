import logging
import re
from app.config import settings

logger = logging.getLogger(__name__)

class LLMService:
    @classmethod
    def generate_grounded_answer(cls, query: str, category: str, context_chunks: list[dict], unknown_flag: bool = False) -> str:
        """
        Generates grounded response using Google Gemini API if key is present,
        or grounded context synthesis fallback if key is unprovided.
        """
        if unknown_flag:
            context_chunks = []

        prompt_system = (
            "You are CareerCampusAI, a placement and career guidance assistant.\n"
            "Answer general questions naturally using your general knowledge.\n"
            "When retrieved placement documents are provided, use them as the source for institutional facts.\n"
            "Never invent institution-specific company eligibility, CGPA criteria, backlog limits, salaries, dates, or procedures.\n"
            "If the user asks for an institutional fact that is absent from the context, say it cannot be verified from the available documents. Clearly label any general guidance as unverified.\n"
        )

        if context_chunks:
            context_str = "RETRIEVED CONTEXT:\n"
            for i, c in enumerate(context_chunks):
                doc = c.get("document_name", "Document")
                pg = c.get("page_number", 1)
                txt = c.get("text", "")
                context_str += f"[Source {i+1}: {doc} (Page {pg})]\n{txt}\n\n"
        else:
            context_str = (
                "NO RETRIEVED DOCUMENT CONTEXT.\n"
                "Answer general questions from general knowledge. Do not present institution-specific facts as verified.\n\n"
            )

        user_prompt = (
            f"{prompt_system}\nQUERY CATEGORY: {category}\n\n{context_str}"
            f"USER QUESTION: {query}\n\nPROVIDE A CLEAR RESPONSE:"
        )

        # Try Google Gemini if API key present
        if settings.GEMINI_API_KEY and settings.GEMINI_API_KEY != "your_gemini_api_key_here":
            try:
                from google import genai
                from google.genai import types

                with genai.Client(
                    api_key=settings.GEMINI_API_KEY,
                    http_options=types.HttpOptions(timeout=12000),
                ) as client:
                    response = client.models.generate_content(
                        model="gemini-3.5-flash-lite",
                        contents=user_prompt,
                        config=types.GenerateContentConfig(
                            temperature=0.2,
                            max_output_tokens=512,
                        ),
                    )
                if response and response.text and response.text.strip():
                    return response.text.strip()
                logger.warning("Gemini returned an empty answer; using grounded context fallback.")
            except Exception as exc:
                logger.warning(
                    "Gemini request failed (%s); using grounded context fallback.",
                    type(exc).__name__,
                )

        if context_chunks:
            return cls._synthesize_context_fallback(query, category, context_chunks)
        return (
            "Gemini is unavailable and no relevant placement documents were found. "
            "Check the Gemini API configuration or ask about a topic covered by the available documents."
        )

    @classmethod
    def _synthesize_context_fallback(cls, query: str, category: str, chunks: list[dict]) -> str:
        """
        Selects source sentences that share meaningful terms with the query.
        """
        stop_words = {
            "a", "an", "and", "are", "as", "at", "be", "can", "do", "does",
            "for", "from", "how", "i", "in", "is", "it", "me", "of", "on",
            "or", "the", "this", "to", "what", "when", "which", "who", "with",
            "would", "you", "your",
        }
        query_terms = set(re.findall(r"\b[a-z0-9]+\b", query.lower())) - stop_words
        ranked_sentences = []

        for chunk in chunks:
            sentences = re.split(r"(?<=[.!?])\s+|\n+", chunk.get("text", ""))
            for sentence in sentences:
                sentence = sentence.strip()
                if len(sentence) < 10:
                    continue
                sentence_terms = set(re.findall(r"\b[a-z0-9]+\b", sentence.lower()))
                overlap = query_terms & sentence_terms
                if overlap:
                    ranked_sentences.append(
                        (len(overlap), chunk.get("similarity_score", 0), sentence, chunk)
                    )

        ranked_sentences.sort(key=lambda result: (result[0], result[1]), reverse=True)
        selected = []
        seen_sentences = set()
        for _, _, sentence, chunk in ranked_sentences:
            if sentence.lower() in seen_sentences:
                continue
            selected.append((sentence, chunk))
            seen_sentences.add(sentence.lower())
            if len(selected) == 5:
                break

        if not selected:
            return "I couldn't find a sufficiently relevant answer in the available placement documents. Please check with the placement cell or upload a relevant authorized document."

        source_names = list(dict.fromkeys(
            f"{chunk['document_name']} (Page {chunk['page_number']})"
            for _, chunk in selected
        ))
        answer_lines = ["Based on the available placement documents:", ""]
        answer_lines.extend(f"• {sentence}" for sentence, _ in selected)
        answer_lines.extend(["", f"**Verified Sources:** {', '.join(source_names)}"])
        return "\n".join(answer_lines)
