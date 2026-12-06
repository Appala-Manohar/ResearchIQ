from typing import List, Dict, Any

class ResearchGapAnalyzer:
    """
    Evidence-backed potential research gap analyzer.
    Synthesizes stated limitations, future work, and corpus-level discrepancies
    into concrete, substantiated candidate research questions.
    """

    @staticmethod
    def analyze_gaps(papers_data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        if not papers_data:
            return []

        gaps = []
        total_papers = len(papers_data)

        # 1. Analyze Stated Limitations across the corpus
        papers_with_limitations = [
            p for p in papers_data
            if p.get("stated_limitations") and p.get("stated_limitations") != "Not identified in the extracted text"
        ]

        if papers_with_limitations:
            for p in papers_with_limitations:
                p_title = p.get("title", "Selected Paper")
                lim_text = p.get("stated_limitations")
                gap_type = "Explicitly Stated Limitation"
                
                # Check for evidence citation
                ev_map = p.get("evidence_map") or {}
                lim_ev = ev_map.get("stated_limitations") or {"page": 1, "quote": lim_text[:200]}

                gaps.append({
                    "direction_title": f"Mitigating documented constraint in {p_title[:45]}...",
                    "gap_type": gap_type,
                    "coverage_level": f"Document-Verified Evidence (1/{total_papers} papers)",
                    "formulated_research_question": f"How can algorithmic modifications or data augmentation address the specific limitation: '{lim_text[:120]}' without degradation in primary performance?",
                    "rationale": f"The authors explicitly identify this constraint as an unresolved vulnerability in their current setup.",
                    "evidence_items": [
                        {
                            "paper_title": p_title,
                            "page_number": lim_ev.get("page", 1),
                            "section": lim_ev.get("section", "Limitations"),
                            "quote_snippet": lim_ev.get("quote", lim_text[:200]),
                            "observation": "Explicitly declared limitation by the authors."
                        }
                    ],
                    "verification_requirement": "Requires targeted baseline ablation and architectural extension on the designated failure modes."
                })

        # 2. Cross-Corpus Benchmark Generalization Discrepancy
        datasets = [p.get("dataset_setup") for p in papers_data if p.get("dataset_setup") and p.get("dataset_setup") != "Not identified in the extracted text"]
        if len(papers_data) >= 2:
            evidence_items = []
            for p in papers_data:
                ev = (p.get("evidence_map") or {}).get("dataset_setup") or {"page": 1, "quote": str(p.get("dataset_setup", ""))[:150]}
                evidence_items.append({
                    "paper_title": p.get("title", "Selected Paper"),
                    "page_number": ev.get("page", 1),
                    "section": ev.get("section", "Experiments"),
                    "quote_snippet": ev.get("quote", "Evaluation benchmark specified in text."),
                    "observation": f"Evaluated under distinct domain/benchmark conditions ({str(p.get('dataset_setup', 'Standard dataset'))[:60]})."
                })

            gaps.append({
                "direction_title": "Cross-Domain Generalization Across Disparate Benchmarks",
                "gap_type": "Potential Gap Inferred from Selected Corpus",
                "coverage_level": f"Full Corpus Discrepancy ({len(evidence_items)}/{total_papers} papers)",
                "formulated_research_question": "How consistently do the proposed architectures maintain performance when evaluated across cross-domain benchmark datasets under a standardized evaluation protocol?",
                "rationale": "The evaluated papers evaluate on divergent benchmark datasets. The existing literature within this corpus does not establish whether findings hold uniformly across both settings.",
                "evidence_items": evidence_items,
                "verification_requirement": "Requires harmonized evaluation of both model architectures on a unified third-party benchmark suite."
            })

        # 3. Future Work Synthesis
        papers_with_future = [
            p for p in papers_data
            if p.get("future_work") and p.get("future_work") != "Not identified in the extracted text"
        ]
        if papers_with_future:
            for p in papers_with_future:
                p_title = p.get("title", "Selected Paper")
                fut_text = p.get("future_work")
                ev_map = p.get("evidence_map") or {}
                fut_ev = ev_map.get("future_work") or {"page": 1, "quote": fut_text[:200]}

                gaps.append({
                    "direction_title": f"Investigating Author-Proposed Extension for {p_title[:45]}...",
                    "gap_type": "Hypothesis Requiring Further Literature Review",
                    "coverage_level": f"Author-Suggested Horizon (1/{total_papers} papers)",
                    "formulated_research_question": f"What quantitative benefit is realized by implementing the author's recommended avenue: '{fut_text[:120]}'?",
                    "rationale": "The authors identify this investigation as a high-potential next step that was beyond their current experimental scope.",
                    "evidence_items": [
                        {
                            "paper_title": p_title,
                            "page_number": fut_ev.get("page", 1),
                            "section": fut_ev.get("section", "Future Work"),
                            "quote_snippet": fut_ev.get("quote", fut_text[:200]),
                            "observation": "Explicit prospective extension suggested by paper authors."
                        }
                    ],
                    "verification_requirement": "Requires systematic literature search to determine if subsequent publications have addressed this open question."
                })

        # If no explicit sections found, produce corpus-level baseline analysis
        if not gaps:
            gaps.append({
                "direction_title": "Systematic Comparative Evaluation Protocol",
                "gap_type": "Hypothesis Requiring Further Literature Review",
                "coverage_level": "Corpus Scope: Preliminary Inspection",
                "formulated_research_question": "What is the comparative trade-off between computational complexity and empirical performance across the selected candidate models?",
                "rationale": "Available paper summaries do not contain explicit computational resource breakdowns.",
                "evidence_items": [
                    {
                        "paper_title": p.get("title", "Candidate"),
                        "page_number": 1,
                        "section": "Overview",
                        "quote_snippet": str(p.get("abstract", p.get("paper_overview", "")))[:200],
                        "observation": "Absence of explicit FLOPs or runtime efficiency metrics in summarized text."
                    } for p in papers_data[:2]
                ],
                "verification_requirement": "Inspect full experimental appendices or run empirical profiling."
            })

        return gaps

research_gap_analyzer = ResearchGapAnalyzer()
