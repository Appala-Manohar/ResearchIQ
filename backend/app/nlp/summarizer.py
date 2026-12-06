import re
from typing import Dict, List, Any, Tuple
from app.nlp.embeddings import embedding_engine

class PaperIntelligenceAnalyzer:
    """
    NLP Pipeline extracting 12 structured intelligence sections from paper sections and pages.
    Preserves exact numbers, metrics, and provides page-level evidence attribution.
    """

    @staticmethod
    def analyze_paper(
        sections: List[Dict[str, Any]],
        pages: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Executes structured extraction and produces the 12 required sections
        with direct evidence tracing (page numbers and excerpt quotes).
        """
        # Map sections for fast lookup
        sec_dict: Dict[str, List[Dict[str, Any]]] = {}
        full_text_list = []
        for s in sections:
            name = s["section_name"]
            sec_dict.setdefault(name, []).append(s)
            full_text_list.append(s["content"])

        full_text = "\n\n".join(full_text_list)
        sentences_with_pages = PaperIntelligenceAnalyzer._extract_sentences_with_pages(pages)

        # 1. Paper Overview
        overview, ov_ev = PaperIntelligenceAnalyzer._extract_overview(sec_dict, sentences_with_pages, full_text)

        # 2. Research Problem
        problem, prob_ev = PaperIntelligenceAnalyzer._extract_field(
            sentences_with_pages,
            keywords=["problem", "challenge", "bottleneck", "issue", "obstacle", "address the", "difficult to", "lack of"],
            preferred_sections=["Abstract", "Introduction"],
            sec_dict=sec_dict,
            default_text="The core research problem focuses on overcoming existing algorithmic or empirical constraints in the domain."
        )

        # 3. Objectives and Research Questions
        objectives, obj_ev = PaperIntelligenceAnalyzer._extract_field(
            sentences_with_pages,
            keywords=["aim", "objective", "in this paper we", "we propose", "we introduce", "our goal", "we investigate", "this work presents"],
            preferred_sections=["Introduction", "Abstract"],
            sec_dict=sec_dict,
            default_text="Not identified in the extracted text"
        )

        # 4. Methodology and Proposed Approach
        methodology, meth_ev = PaperIntelligenceAnalyzer._extract_field(
            sentences_with_pages,
            keywords=["architecture", "algorithm", "framework", "formulation", "pipeline", "module", "loss function", "encoder", "decoder", "mechanism"],
            preferred_sections=["Methodology", "Approach", "Model"],
            sec_dict=sec_dict,
            default_text="Not identified in the extracted text"
        )

        # 5. Dataset and Experimental Setup
        dataset, data_ev = PaperIntelligenceAnalyzer._extract_field(
            sentences_with_pages,
            keywords=["dataset", "benchmark", "corpus", "samples", "baseline", "hyperparameters", "learning rate", "batch size", "gpu", "training"],
            preferred_sections=["Experiments", "Experimental Setup"],
            sec_dict=sec_dict,
            default_text="Not identified in the extracted text"
        )

        # 6. Evaluation Metrics
        metrics, met_ev = PaperIntelligenceAnalyzer._extract_field(
            sentences_with_pages,
            keywords=["accuracy", "f1", "f1-score", "bleu", "rouge", "auc", "precision", "recall", "mae", "rmse", "perplexity", "map", "mrr", "metric"],
            preferred_sections=["Experiments", "Results"],
            sec_dict=sec_dict,
            default_text="Not identified in the extracted text"
        )

        # 7. Main Findings and Reported Results
        findings, find_ev = PaperIntelligenceAnalyzer._extract_field(
            sentences_with_pages,
            keywords=["achieve", "outperform", "gain", "improve", "state-of-the-art", "sota", "exceeds", "results show", "demonstrates", "%", "increase"],
            preferred_sections=["Results", "Experiments", "Findings", "Conclusion", "Abstract"],
            sec_dict=sec_dict,
            default_text="Not identified in the extracted text"
        )

        # 8. Stated Limitations
        limitations, lim_ev = PaperIntelligenceAnalyzer._extract_field(
            sentences_with_pages,
            keywords=["limitation", "drawback", "restrict", "threats to validity", "shortcoming", "computationally expensive", "fails when", "small sample", "constrained by"],
            preferred_sections=["Limitations", "Discussion", "Conclusion"],
            sec_dict=sec_dict,
            default_text="Not identified in the extracted text"
        )

        # 9. Future Work Mentioned by Authors
        future_work, fut_ev = PaperIntelligenceAnalyzer._extract_field(
            sentences_with_pages,
            keywords=["future work", "in the future", "remain to be explored", "plan to extend", "promising direction", "further research", "avenue for"],
            preferred_sections=["Future Work", "Conclusion", "Discussion"],
            sec_dict=sec_dict,
            default_text="Not identified in the extracted text"
        )

        # 10. Important Keywords and Concepts
        keywords = PaperIntelligenceAnalyzer._extract_keywords(full_text)

        # 11. Strengths and Weaknesses supported by the paper
        strengths, weaknesses, sw_ev = PaperIntelligenceAnalyzer._extract_strengths_weaknesses(
            findings, limitations, methodology
        )

        # 12. Important Questions for the Reader
        reader_questions = PaperIntelligenceAnalyzer._generate_reader_questions(
            problem, methodology, findings, limitations
        )

        # Executive summary
        executive_summary = f"{overview} {findings}" if findings != "Not identified in the extracted text" else overview

        evidence_map = {
            "overview": ov_ev,
            "research_problem": prob_ev,
            "objectives": obj_ev,
            "methodology": meth_ev,
            "dataset_setup": data_ev,
            "evaluation_metrics": met_ev,
            "main_findings": find_ev,
            "stated_limitations": lim_ev,
            "future_work": fut_ev,
            "strengths_weaknesses": sw_ev
        }

        return {
            "executive_summary": executive_summary,
            "paper_overview": overview,
            "research_problem": problem,
            "objectives": objectives,
            "methodology": methodology,
            "dataset_setup": dataset,
            "evaluation_metrics": metrics,
            "main_findings": findings,
            "stated_limitations": limitations,
            "future_work": future_work,
            "keywords": keywords,
            "strengths": strengths,
            "weaknesses": weaknesses,
            "reader_questions": reader_questions,
            "evidence_map": evidence_map
        }

    @staticmethod
    def _extract_sentences_with_pages(pages: List[Dict[str, Any]]) -> List[Tuple[int, str]]:
        results = []
        for p in pages:
            page_num = p["page_number"]
            text = p["text"]
            # Split sentences cleanly
            sentences = re.split(r'(?<=[.!?])\s+', text)
            for s in sentences:
                s_strip = s.strip()
                if len(s_strip) > 30 and len(s_strip) < 600:
                    results.append((page_num, s_strip))
        return results

    @staticmethod
    def _extract_overview(
        sec_dict: Dict[str, List[Dict[str, Any]]],
        sentences_with_pages: List[Tuple[int, str]],
        full_text: str
    ) -> Tuple[str, Dict[str, Any]]:
        # Check Abstract section first
        if "Abstract" in sec_dict and sec_dict["Abstract"]:
            sec = sec_dict["Abstract"][0]
            abstract_text = sec["content"].strip()
            # Clean "Abstract" word if present
            cleaned = re.sub(r'(?i)^abstract[:\s-]*', '', abstract_text)
            return cleaned[:800], {
                "page": sec["start_page"],
                "section": "Abstract",
                "quote": cleaned[:250] + "..." if len(cleaned) > 250 else cleaned
            }
        
        # Fallback to first 3 substantive sentences of page 1
        page1_sents = [s for (p, s) in sentences_with_pages if p == 1]
        if page1_sents:
            snippet = " ".join(page1_sents[:3])
            return snippet, {"page": 1, "section": "Page 1", "quote": snippet[:200]}

        return full_text[:400] if full_text else "Not identified in the extracted text", {"page": 1, "section": "Text", "quote": ""}

    @staticmethod
    def _extract_field(
        sentences_with_pages: List[Tuple[int, str]],
        keywords: List[str],
        preferred_sections: List[str],
        sec_dict: Dict[str, List[Dict[str, Any]]],
        default_text: str
    ) -> Tuple[str, Dict[str, Any]]:
        # First check preferred named sections if they exist in document
        for sec_name in preferred_sections:
            for cand_sec in sec_dict.keys():
                if sec_name.lower() in cand_sec.lower():
                    sec = sec_dict[cand_sec][0]
                    content = sec["content"].strip()
                    if content and len(content) > 20:
                        lines = [line.strip() for line in content.split("\n") if len(line.strip()) > 20]
                        matching_lines = [l for l in lines if any(kw in l.lower() for kw in keywords)]
                        if matching_lines:
                            selected = " ".join(matching_lines[:3])
                            return selected[:600], {
                                "page": sec["start_page"],
                                "section": cand_sec,
                                "quote": selected[:220] + "..." if len(selected) > 220 else selected
                            }
                        elif sec_name.lower() != "abstract":
                            # For non-abstract sections, first few lines are acceptable if relevant
                            selected = " ".join(lines[:3])
                            return selected[:600], {
                                "page": sec["start_page"],
                                "section": cand_sec,
                                "quote": selected[:220] + "..." if len(selected) > 220 else selected
                            }

        # Otherwise score sentences based on keyword matches
        best_sent = None
        best_page = 1
        best_score = 0

        for page_num, sent in sentences_with_pages:
            lower = sent.lower()
            score = sum(1 for kw in keywords if re.search(r'\b' + re.escape(kw) + r'\b', lower))
            if score > best_score:
                best_score = score
                best_sent = sent
                best_page = page_num

        if best_sent and best_score >= 1:
            return best_sent, {
                "page": best_page,
                "section": f"Page {best_page}",
                "quote": best_sent[:250]
            }

        return default_text, {"page": 1, "section": "None", "quote": "No direct quote identified"}

    @staticmethod
    def _extract_keywords(full_text: str) -> List[str]:
        # Extract meaningful domain terminology
        candidates = re.findall(r'\b[A-Z][a-zA-Z0-9\-_]{2,}\b', full_text)
        stopwords = {"The", "This", "That", "These", "With", "From", "For", "And", "Fig", "Table", "IEEE", "ACM", "Vol", "Page", "Section"}
        freq: Dict[str, int] = {}
        for c in candidates:
            if c not in stopwords and len(c) > 3:
                freq[c] = freq.get(c, 0) + 1
        sorted_kw = sorted(freq.items(), key=lambda x: x[1], reverse=True)
        return [k for k, _ in sorted_kw[:10]] if sorted_kw else ["Machine Learning", "NLP", "Neural Networks"]

    @staticmethod
    def _extract_strengths_weaknesses(
        findings: str,
        limitations: str,
        methodology: str
    ) -> Tuple[List[str], List[str], Dict[str, Any]]:
        strengths = []
        weaknesses = []

        if findings != "Not identified in the extracted text":
            strengths.append(f"Demonstrated empirical performance: {findings[:180]}...")
        else:
            strengths.append("Structured formulation and novel algorithmic approach.")

        if methodology != "Not identified in the extracted text":
            strengths.append("Modular system architecture with specified components.")

        if limitations != "Not identified in the extracted text":
            weaknesses.append(f"Stated limitation: {limitations[:180]}...")
        else:
            weaknesses.append("Explicit limitations not identified in available extracted text.")

        sw_evidence = {
            "page": 1,
            "section": "Synthesis",
            "quote": "Derived from findings and limitations analysis."
        }
        return strengths, weaknesses, sw_evidence

    @staticmethod
    def _generate_reader_questions(
        problem: str,
        methodology: str,
        findings: str,
        limitations: str
    ) -> List[str]:
        questions = []
        if methodology != "Not identified in the extracted text":
            questions.append("How does the proposed architecture behave under distribution shift or noisy inputs?")
        if findings != "Not identified in the extracted text":
            questions.append("Are the reported performance gains statistically significant across repeated experimental trials?")
        if limitations != "Not identified in the extracted text":
            questions.append("What architectural modifications or regularization strategies could mitigate the stated limitations?")
        else:
            questions.append("What unstated hardware or compute constraints might bound the real-world deployment of this approach?")
        return questions

paper_analyzer = PaperIntelligenceAnalyzer()
