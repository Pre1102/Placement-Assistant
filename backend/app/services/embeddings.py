import numpy as np

class EmbeddingService:
    _model = None

    @classmethod
    def get_model(cls):
        if cls._model is None:
            try:
                from sentence_transformers import SentenceTransformer
                print("[EmbeddingService] Loading SentenceTransformer 'all-MiniLM-L6-v2'...")
                cls._model = SentenceTransformer('all-MiniLM-L6-v2')
            except Exception as e:
                raise RuntimeError("Unable to load the all-MiniLM-L6-v2 embedding model.") from e
        return cls._model

    @classmethod
    def encode_text(cls, text: str) -> np.ndarray:
        model = cls.get_model()
        emb = model.encode(text, convert_to_numpy=True)
        return emb.astype(np.float32)

    @classmethod
    def encode_batch(cls, texts: list[str]) -> np.ndarray:
        if not texts:
            return np.empty((0, 384), dtype=np.float32)
        model = cls.get_model()
        embs = model.encode(texts, convert_to_numpy=True)
        return embs.astype(np.float32)
