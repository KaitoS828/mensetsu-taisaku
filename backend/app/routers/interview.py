import uuid
import json
from datetime import datetime
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from app.models.schemas import InterviewStart, InterviewChat, FeedbackRequest, ChatMessage
from app.services.gemini import (
    create_system_prompt,
    generate_interview_response,
    generate_first_message,
    generate_feedback,
)
from app.routers.history import load_sessions, save_sessions

router = APIRouter()


@router.post("/start")
async def start_interview(req: InterviewStart):
    session_id = str(uuid.uuid4())[:8]

    system_prompt = create_system_prompt(
        mode=req.mode,
        resume_text=req.resume_text,
        cv_text=req.cv_text,
        portfolio_text=req.portfolio_text,
        company_info=req.company_info,
        job_description=req.job_description,
        practice_questions=req.practice_questions,
        job_type=req.job_type,
    )

    # Collect first message fully
    first_message = ""
    async for chunk in generate_first_message(system_prompt):
        if chunk.startswith("event: message"):
            data_line = chunk.split("data: ", 1)[1].split("\n")[0]
            content = json.loads(data_line).get("content", "")
            first_message += content

    session = {
        "id": session_id,
        "mode": req.mode,
        "company_info": req.company_info,
        "job_type": req.job_type,
        "messages": [
            {
                "role": "interviewer",
                "content": first_message,
                "timestamp": datetime.now().isoformat(),
            }
        ],
        "created_at": datetime.now().isoformat(),
        "status": "active",
        "feedback": None,
        "score": None,
        "resume_text": req.resume_text,
        "cv_text": req.cv_text,
        "portfolio_text": req.portfolio_text,
        "system_prompt": system_prompt,
    }

    sessions = load_sessions()
    sessions[session_id] = session
    save_sessions(sessions)

    return {"session_id": session_id, "first_message": first_message, "mode": req.mode}


@router.post("/chat")
async def chat(req: InterviewChat):
    sessions = load_sessions()
    session = sessions.get(req.session_id)

    if not session:
        return {"error": "Session not found"}

    # Add user message
    session["messages"].append(
        {
            "role": "user",
            "content": req.message,
            "timestamp": datetime.now().isoformat(),
        }
    )
    save_sessions(sessions)

    history = [ChatMessage(**m) for m in session["messages"]]
    system_prompt = session.get("system_prompt", "")

    async def stream():
        full_response = ""
        async for chunk in generate_interview_response(system_prompt, history):
            if chunk.startswith("event: message"):
                data_line = chunk.split("data: ", 1)[1].split("\n")[0]
                content = json.loads(data_line).get("content", "")
                full_response += content
            yield chunk

        # Save interviewer response
        sessions_updated = load_sessions()
        if req.session_id in sessions_updated:
            sessions_updated[req.session_id]["messages"].append(
                {
                    "role": "interviewer",
                    "content": full_response,
                    "timestamp": datetime.now().isoformat(),
                }
            )
            save_sessions(sessions_updated)

    return StreamingResponse(stream(), media_type="text/event-stream")


@router.post("/end")
async def end_interview(data: dict):
    session_id = data.get("session_id")
    sessions = load_sessions()

    if session_id in sessions:
        sessions[session_id]["status"] = "completed"
        save_sessions(sessions)
        return {"status": "completed"}

    return {"error": "Session not found"}


@router.post("/feedback")
async def get_feedback(req: FeedbackRequest):
    sessions = load_sessions()
    session = sessions.get(req.session_id)

    messages = req.messages or [ChatMessage(**m) for m in (session["messages"] if session else [])]
    mode = req.mode or (session["mode"] if session else "normal")

    resume_text = req.resume_text or (session.get("resume_text") if session else None)
    cv_text = req.cv_text or (session.get("cv_text") if session else None)
    company_info = req.company_info or (session.get("company_info") if session else None)

    feedback = await generate_feedback(messages, mode, resume_text, cv_text, company_info)

    if session:
        sessions[req.session_id]["feedback"] = json.dumps(feedback, ensure_ascii=False)
        sessions[req.session_id]["score"] = feedback.get("score", "")
        save_sessions(sessions)

    return feedback
