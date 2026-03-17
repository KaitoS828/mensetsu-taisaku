#!/bin/bash
cd "$(dirname "$0")"

echo "🚀 面接マスター - Starting..."

# Backend
echo "📦 Starting backend (port 8003)..."
cd backend
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
else
    source venv/bin/activate
fi
uvicorn app.main:app --host 0.0.0.0 --port 8003 --reload &
BACKEND_PID=$!
cd ..

# Frontend
echo "📦 Starting frontend (port 3032)..."
cd frontend
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ 面接マスター is running!"
echo "   Frontend: http://localhost:3032"
echo "   Backend:  http://localhost:8003"
echo ""
echo "Press Ctrl+C to stop all services"

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM
wait
