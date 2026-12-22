import pdfplumber
from docx import Document


def parse_resume(file_path: str) -> str:
    """Return all text from a PDF or DOCX resume."""
    if file_path.endswith(".pdf"):
        text = ""
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        return text

    if file_path.endswith(".docx"):
        doc = Document(file_path)
        return "\n".join(p.text for p in doc.paragraphs if p.text.strip())

    raise ValueError("Only PDF and DOCX files supported")
