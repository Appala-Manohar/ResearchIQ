import numpy as np
from typing import List, Union
from app.core.config import settings
from app.core.logging import logger

_model_instance = None
_model_failed = False

def get_embedding_model():
    """
    Lazy loader for SentenceTransformer model.
    Falls back gracefully if weights cannot be downloaded (e.g. offline environment).
    """
    global _model_instance, _model_failed
    if _model_instance is not None:
        return _model_instance
    if _model_failed:
        return None

    try:
        from sentence_transformers import SentenceTransformer
        logger.info(f"Loading SentenceTransformer: {settings.embedding_model_name} on {settings.device}...")
        _model_instance = SentenceTransformer(settings.embedding_model_name, device=settings.device)
        logger.info("SentenceTransformer loaded successfully.")
        return _model_instance
    except Exception as e:
        logger.warning(f"Could not load SentenceTransformer ({e}). Using TF-IDF semantic fallback.")
        _model_failed = True
        return None

class SemanticEmbeddingEngine:
    """
    High-performance, CPU-friendly embedding engine.
    Uses SentenceTransformers when available, with automatic Scikit-learn TF-IDF fallback.
    """

    @staticmethod
    def encode(texts: Union[str, List[str]], batch_size: int = 32) -> np.ndarray:
        if isinstance(texts, str):
            texts = [texts]

        # Filter empty texts
        cleaned_texts = [t.strip() if t and t.strip() else "empty document" for t in texts]

        model = get_embedding_model()
        if model is not None:
            try:
                embeddings = model.encode(
                    cleaned_texts,
                    batch_size=batch_size,
                    show_progress_bar=False,
                    normalize_embeddings=True
                )
                return np.asarray(embeddings, dtype=np.float32)
            except Exception as e:
                logger.warning(f"SentenceTransformer encoding failed: {e}. Falling back to TF-IDF.")

        # Fallback: Scikit-learn TF-IDF dense embedding
        from sklearn.feature_extraction.text import TfidfVectorizer
        vectorizer = TfidfVectorizer(max_features=384, stop_words="english")
        try:
            tfidf_matrix = vectorizer.fit_transform(cleaned_texts).toarray()
            # If fewer than 384 features, pad with zeros
            if tfidf_matrix.shape[1] < 384:
                padding = np.zeros((tfidf_matrix.shape[0], 384 - tfidf_matrix.shape[1]))
                tfidf_matrix = np.hstack([tfidf_matrix, padding])
            # Normalize vectors to unit length
            norms = np.linalg.norm(tfidf_matrix, axis=1, keepdims=True)
            norms[norms == 0] = 1.0
            return (tfidf_matrix / norms).astype(np.float32)
        except Exception:
            # Absolute fallback: deterministic pseudo-embedding based on hash
            fallback = np.zeros((len(cleaned_texts), 384), dtype=np.float32)
            for idx, text in enumerate(cleaned_texts):
                for char_idx, char in enumerate(text[:384]):
                    fallback[idx, char_idx % 384] += (ord(char) % 100) / 100.0
            norms = np.linalg.norm(fallback, axis=1, keepdims=True)
            norms[norms == 0] = 1.0
            return fallback / norms

embedding_engine = SemanticEmbeddingEngine()
