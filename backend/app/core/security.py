import hashlib
import os
import re
import unicodedata
import uuid
from typing import Tuple
from fastapi import HTTPException, status
from app.core.config import settings

# PDF magic byte signature: %PDF- (hex 25 50 44 46 2d)
PDF_SIGNATURE = b"%PDF-"

def validate_pdf_content(content: bytes, original_filename: str) -> Tuple[bool, str]:
    """
    Validates PDF file integrity:
    1. Checks file size against configured limit.
    2. Validates actual PDF magic header rather than relying on extension.
    3. Verifies file is non-empty.
    """
    max_bytes = settings.max_upload_size_mb * 1024 * 1024
    if len(content) == 0:
        return False, "File is empty."

    if len(content) > max_bytes:
        return False, f"File size exceeds maximum allowed limit of {settings.max_upload_size_mb}MB."

    # Look for PDF magic signature in first 1024 bytes (some PDFs have slight leading whitespace/BOM)
    if PDF_SIGNATURE not in content[:1024]:
        return False, "Invalid file format: File does not possess a valid PDF signature (%PDF-)."

    return True, "Valid PDF"

def compute_sha256(content: bytes) -> str:
    """Computes SHA-256 digest of binary content for deduplication and integrity tracking."""
    return hashlib.sha256(content).hexdigest()

def generate_safe_storage_filename(original_filename: str) -> Tuple[str, str]:
    """
    Generates a cryptographically random, collision-resistant filename
    to completely eliminate path traversal risks.
    Returns (internal_filename, safe_display_name).
    """
    safe_display_name = re.sub(r'[^a-zA-Z0-9_\-\. ]', '_', os.path.basename(original_filename))
    ext = os.path.splitext(safe_display_name)[1].lower()
    if ext != '.pdf':
        ext = '.pdf'
    
    unique_id = str(uuid.uuid4())
    internal_filename = f"{unique_id}{ext}"
    return internal_filename, safe_display_name

def sanitize_extracted_text(text: str) -> str:
    """
    Normalizes extracted PDF text, cleans irregular control characters,
    strips null bytes, and normalizes unicode representations.
    Treats all PDF text strictly as untrusted data.
    """
    if not text:
        return ""
    # Normalize unicode to NFKC
    normalized = unicodedata.normalize("NFKC", text)
    # Strip null characters and dangerous ASCII control codes (preserve tabs and newlines)
    cleaned = re.sub(r'[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]', '', normalized)
    return cleaned.strip()
