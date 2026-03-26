import io
import os
from pdfminer.high_level import extract_text as pdf_extract
from docx import Document
from fastapi import UploadFile


async def extract_text_from_file(file: UploadFile) -> str:
    filename = file.filename or ""
    content = await file.read()

    if filename.lower().endswith(".pdf"):
        try:
            text = pdf_extract(io.BytesIO(content))
            return text.strip()
        except Exception as e:
            raise ValueError(f"Failed to parse PDF: {str(e)}")

    elif filename.lower().endswith(".docx"):
        try:
            doc = Document(io.BytesIO(content))
            paragraphs = [para.text for para in doc.paragraphs if para.text.strip()]
            return "\n".join(paragraphs)
        except Exception as e:
            raise ValueError(f"Failed to parse DOCX: {str(e)}")

    elif filename.lower().endswith(".txt"):
        return content.decode("utf-8", errors="ignore").strip()

    else:
        raise ValueError("Unsupported file type. Please upload a PDF, DOCX, or TXT file.")
