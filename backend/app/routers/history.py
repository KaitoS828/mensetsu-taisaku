import json
import os
from fastapi import APIRouter

router = APIRouter()

SESSIONS_FILE = os.path.join(os.path.dirname(__file__), "..", "data", "sessions.json")


def load_sessions() -> dict:
    if os.path.exists(SESSIONS_FILE):
        with open(SESSIONS_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return {}


def save_sessions(sessions: dict):
    os.makedirs(os.path.dirname(SESSIONS_FILE), exist_ok=True)
    with open(SESSIONS_FILE, "w", encoding="utf-8") as f:
        json.dump(sessions, f, ensure_ascii=False, indent=2)


@router.get("")
async def list_sessions():
    sessions = load_sessions()
    result = []
    for sid, session in sessions.items():
        result.append({
            "id": session["id"],
            "mode": session["mode"],
            "company_info": (session.get("company_info") or "")[:50],
            "job_type": session.get("job_type"),
            "created_at": session["created_at"],
            "status": session["status"],
            "score": session.get("score"),
            "message_count": len(session.get("messages", [])),
        })
    result.sort(key=lambda x: x["created_at"], reverse=True)
    return result


@router.get("/{session_id}")
async def get_session(session_id: str):
    sessions = load_sessions()
    session = sessions.get(session_id)
    if not session:
        return {"error": "Session not found"}

    # Don't return system_prompt to frontend
    result = {k: v for k, v in session.items() if k != "system_prompt"}
    if result.get("feedback") and isinstance(result["feedback"], str):
        try:
            result["feedback"] = json.loads(result["feedback"])
        except json.JSONDecodeError:
            pass
    return result


@router.delete("/{session_id}")
async def delete_session(session_id: str):
    sessions = load_sessions()
    if session_id in sessions:
        del sessions[session_id]
        save_sessions(sessions)
        return {"status": "deleted"}
    return {"error": "Session not found"}
