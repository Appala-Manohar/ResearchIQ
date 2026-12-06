import datetime
import math
import numpy as np
from typing import List, Dict, Any
from sklearn.metrics.pairwise import cosine_similarity
from app.nlp.embeddings import embedding_engine

class SemanticRanker:
    """
    Reranks candidate academic papers retrieved from discovery providers
    using real dense semantic vector representations and cosine similarity.
    """

    @staticmethod
    def rank_papers(
        query: str,
        papers: List[Dict[str, Any]],
        semantic_weight: float = 0.70,
        recency_weight: float = 0.20,
        citation_weight: float = 0.10
    ) -> List[Dict[str, Any]]:
        if not papers:
            return []

        # 1. Encode user query
        query_vec = embedding_engine.encode([query])  # shape (1, D)

        # 2. Prepare text corpus for candidate papers (Title + Abstract)
        doc_texts = []
        for p in papers:
            title = p.get("title") or ""
            abstract = p.get("abstract") or ""
            combined = f"{title}. {abstract}".strip()
            doc_texts.append(combined if combined else "No title or abstract provided")

        # 3. Encode candidate papers in batch
        doc_vecs = embedding_engine.encode(doc_texts, batch_size=32)  # shape (N, D)

        # 4. Compute cosine similarity scores
        similarities = cosine_similarity(query_vec, doc_vecs)[0]  # shape (N,)

        current_year = datetime.datetime.now().year
        ranked_papers = []

        for idx, paper in enumerate(papers):
            raw_sim = float(similarities[idx])
            # Ensure similarity is bounded in [0.0, 1.0]
            semantic_score = max(0.0, min(1.0, (raw_sim + 1.0) / 2.0 if raw_sim < 0 else raw_sim))

            # Recency score calculation (linear decay over past 15 years)
            pub_year = paper.get("publication_year")
            if pub_year and isinstance(pub_year, int) and pub_year > 1900:
                year_diff = max(0, current_year - pub_year)
                recency_score = max(0.0, 1.0 - (year_diff / 15.0))
            else:
                recency_score = 0.5  # Neutral default for unknown year

            # Citation score calculation (logarithmic scale)
            citations = paper.get("citation_count", 0) or 0
            if citations > 0:
                citation_score = min(1.0, math.log10(citations + 1) / 3.0)  # 1000+ citations = 1.0
            else:
                citation_score = 0.0

            # Composite ranking score
            composite_score = (
                semantic_weight * semantic_score +
                recency_weight * recency_score +
                citation_weight * citation_score
            )

            scored_paper = dict(paper)
            scored_paper["scores"] = {
                "semantic_similarity": round(semantic_score, 4),
                "recency_score": round(recency_score, 4),
                "citation_score": round(citation_score, 4),
                "composite_score": round(composite_score, 4),
                "formula_explanation": "Score = 70% Semantic Embedding Similarity + 20% Recency + 10% Citation Impact"
            }
            ranked_papers.append(scored_paper)

        # Sort descending by composite score
        ranked_papers.sort(key=lambda x: x["scores"]["composite_score"], reverse=True)
        return ranked_papers

semantic_ranker = SemanticRanker()
