import re
from typing import Dict, List, Any, Optional
import fitz  # PyMuPDF
from app.core.security import sanitize_extracted_text
from app.core.logging import logger

SECTION_PATTERNS = [
    ("Abstract", r"(?i)^(?:abstract|summary)\b"),
    ("Introduction", r"(?i)^(?:1\.?\s*)?introduction\b"),
    ("Related Work", r"(?i)^(?:2\.?\s*)?(?:related\s+work|literature\s+review|background)\b"),
    ("Methodology", r"(?i)^(?:[2-4]\.?\s*)?(?:methodology|proposed\s+method|method|system\s+architecture|model\s+architecture|approach)\b"),
    ("Experiments", r"(?i)^(?:[3-5]\.?\s*)?(?:experimental\s+setup|experiments|experiments\s+and\s+results|evaluation\s+setup|datasets?)\b"),
    ("Results", r"(?i)^(?:[4-6]\.?\s*)?(?:results|findings|empirical\s+results|performance\s+analysis)\b"),
    ("Discussion", r"(?i)^(?:[5-7]\.?\s*)?(?:discussion|comparative\s+analysis)\b"),
    ("Limitations", r"(?i)^(?:[6-8]\.?\s*)?(?:limitations|threats\s+to\s+validity|potential\s+weaknesses)\b"),
    ("Future Work", r"(?i)^(?:[7-9]\.?\s*)?(?:future\s+work|future\s+directions|extensions)\b"),
    ("Conclusion", r"(?i)^(?:[7-9]\.?\s*)?(?:conclusion|concluding\s+remarks|conclusions\s+and\s+future\s+work)\b"),
    ("References", r"(?i)^(?:references|bibliography)\b"),
]

class PDFExtractionResult:
    def __init__(
        self,
        page_count: int,
        word_count: int,
        pages: List[Dict[str, Any]],
        sections: List[Dict[str, Any]],
        is_scanned_or_empty: bool = False,
        status_message: str = "Success"
    ):
        self.page_count = page_count
        self.word_count = word_count
        self.pages = pages
        self.sections = sections
        self.is_scanned_or_empty = is_scanned_or_empty
        self.status_message = status_message

class PDFExtractor:
    """
    Genuine PDF extractor using PyMuPDF (fitz).
    Preserves exact page numbering, extracts blocks, identifies section headers,
    and maps extracted claims back to specific document pages.
    """

    @staticmethod
    def extract_from_bytes(pdf_bytes: bytes) -> PDFExtractionResult:
        try:
            doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        except Exception as e:
            logger.error(f"Failed to open PDF stream: {e}")
            raise ValueError(f"Corrupt or invalid PDF file: {e}")

        page_count = len(doc)
        if page_count == 0:
            return PDFExtractionResult(0, 0, [], [], is_scanned_or_empty=True, status_message="Document has 0 pages.")

        pages_data = []
        total_words = 0
        all_lines = []

        for page_idx in range(page_count):
            page_num = page_idx + 1
            page = doc[page_idx]
            raw_text = page.get_text("text") or ""
            cleaned_text = sanitize_extracted_text(raw_text)
            words = len(cleaned_text.split())
            total_words += words

            pages_data.append({
                "page_number": page_num,
                "text": cleaned_text,
                "word_count": words
            })

            # Record lines with page attribution for heading detection
            for line in cleaned_text.split("\n"):
                l_strip = line.strip()
                if l_strip:
                    all_lines.append((page_num, l_strip))

        doc.close()

        # Check for scanned or text-poor PDF (average < 30 words per page across document)
        if page_count > 0 and (total_words / page_count) < 30:
            return PDFExtractionResult(
                page_count=page_count,
                word_count=total_words,
                pages=pages_data,
                sections=[],
                is_scanned_or_empty=True,
                status_message="This appears to be a scanned or image-only PDF with minimal extractable text. OCR would be required to extract contents."
            )

        # Detect sections across lines
        sections = PDFExtractor._segment_sections(all_lines, pages_data)

        return PDFExtractionResult(
            page_count=page_count,
            word_count=total_words,
            pages=pages_data,
            sections=sections,
            is_scanned_or_empty=False,
            status_message="Extracted successfully"
        )

    @staticmethod
    def _segment_sections(all_lines: List[tuple], pages_data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Segments document lines into structured academic sections.
        """
        current_section = "Overview"
        current_start_page = 1
        current_lines = []
        sections = []

        def save_current_section(end_page: int):
            nonlocal current_lines, current_section, current_start_page
            content = "\n".join(current_lines).strip()
            if content:
                sections.append({
                    "section_name": current_section,
                    "start_page": current_start_page,
                    "end_page": end_page,
                    "content": content
                })
            current_lines = []

        last_page = 1
        for page_num, line in all_lines:
            last_page = page_num
            matched_section = None
            # Only test lines that look like short headings (<= 80 chars)
            if len(line) <= 80:
                for sec_name, pattern in SECTION_PATTERNS:
                    if re.match(pattern, line):
                        matched_section = sec_name
                        break

            if matched_section and matched_section != current_section:
                save_current_section(page_num)
                current_section = matched_section
                current_start_page = page_num
            else:
                current_lines.append(line)

        save_current_section(last_page)

        # If segmentation found only 1 generic section, construct natural sections from pages
        if len(sections) <= 1:
            sections = []
            for p in pages_data:
                if p["text"]:
                    sections.append({
                        "section_name": f"Page {p['page_number']}",
                        "start_page": p["page_number"],
                        "end_page": p["page_number"],
                        "content": p["text"]
                    })

        return sections

pdf_extractor = PDFExtractor()
