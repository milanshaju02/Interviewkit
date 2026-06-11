import pdfplumber
from docx import Document

def parse_resume(file_path: str) -> str:
    """
    Reads a resume file and returns all text as a string.
    Supports PDF and DOCX formats.
    
    file_path: path to the saved resume file
    returns: all text content as one string
    """
    
    if file_path.endswith(".pdf"):
        # Open PDF and extract text from every page
        text = ""
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        return text

    elif file_path.endswith(".docx"):
        # Open DOCX and extract text from every paragraph
        doc = Document(file_path)
        text = "\n".join([
            paragraph.text 
            for paragraph in doc.paragraphs 
            if paragraph.text.strip()
        ])
        return text

    else:
        raise ValueError("Only PDF and DOCX files supported")