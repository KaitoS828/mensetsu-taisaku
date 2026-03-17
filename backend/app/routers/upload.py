import os
from fastapi import APIRouter, UploadFile, File
from PyPDF2 import PdfReader
import io

router = APIRouter()

UPLOAD_DIR = "uploads"


@router.post("/resume")
async def upload_resume(file: UploadFile = File(...)):
    return await _process_upload(file, "resume")


@router.post("/cv")
async def upload_cv(file: UploadFile = File(...)):
    return await _process_upload(file, "cv")


async def _process_upload(file: UploadFile, doc_type: str) -> dict:
    content = await file.read()

    # Save file
    filepath = os.path.join(UPLOAD_DIR, f"{doc_type}_{file.filename}")
    with open(filepath, "wb") as f:
        f.write(content)

    # Extract text
    extracted_text = ""
    filename_lower = file.filename.lower()

    if filename_lower.endswith(".txt"):
        extracted_text = content.decode("utf-8", errors="ignore")
    elif filename_lower.endswith(".pdf"):
        try:
            reader = PdfReader(io.BytesIO(content))
            for page in reader.pages:
                text = page.extract_text()
                if text:
                    extracted_text += text + "\n"
        except Exception as e:
            extracted_text = f"PDF読み取りエラー: {str(e)}"
    else:
        extracted_text = content.decode("utf-8", errors="ignore")

    return {
        "filename": file.filename,
        "filepath": filepath,
        "text": extracted_text.strip(),
        "type": doc_type,
    }
