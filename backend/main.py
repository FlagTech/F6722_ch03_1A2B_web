"""FastAPI 主程式"""
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Dict
import uuid

from backend.game import generate_answer, check_guess, validate_guess
from backend.scores import get_best_scores, save_score


app = FastAPI(title="1A2B 猜數字遊戲")

# 儲存進行中的遊戲
games: Dict[str, dict] = {}


class GuessRequest(BaseModel):
    game_id: str
    guess: List[int]


class ScoreRequest(BaseModel):
    game_id: str
    attempts: int
    time_seconds: int


@app.post("/api/game/start")
async def start_game():
    """開始新遊戲"""
    game_id = str(uuid.uuid4())
    answer = generate_answer()
    
    games[game_id] = {
        "answer": answer,
        "attempts": 0,
        "completed": False
    }
    
    return {
        "game_id": game_id,
        "message": "遊戲開始！請猜測 4 個不重複的數字（0-9）"
    }


@app.post("/api/game/guess")
async def make_guess(request: GuessRequest):
    """提交猜測"""
    game_id = request.game_id
    guess = request.guess
    
    # 驗證遊戲是否存在
    if game_id not in games:
        raise HTTPException(status_code=404, detail="遊戲不存在")
    
    game = games[game_id]
    
    # 檢查遊戲是否已完成
    if game["completed"]:
        raise HTTPException(status_code=400, detail="遊戲已結束")
    
    # 驗證猜測
    if not validate_guess(guess):
        raise HTTPException(status_code=400, detail="無效的猜測：必須是 4 個不重複的數字（0-9）")
    
    # 檢查答案
    a_count, b_count = check_guess(game["answer"], guess)
    game["attempts"] += 1
    
    # 檢查是否猜中
    is_correct = a_count == 4
    if is_correct:
        game["completed"] = True
    
    # 檢查是否達到最大猜測次數
    max_attempts_reached = game["attempts"] >= 10
    if max_attempts_reached and not is_correct:
        game["completed"] = True
    
    return {
        "a": a_count,
        "b": b_count,
        "attempts": game["attempts"],
        "is_correct": is_correct,
        "game_over": game["completed"],
        "answer": game["answer"] if game["completed"] else None
    }


@app.get("/api/scores")
async def get_scores():
    """取得最佳成績"""
    scores = get_best_scores()
    return scores


@app.post("/api/scores")
async def submit_score(request: ScoreRequest):
    """提交遊戲成績"""
    game_id = request.game_id
    
    # 驗證遊戲是否存在且已完成
    if game_id not in games:
        raise HTTPException(status_code=404, detail="遊戲不存在")
    
    game = games[game_id]
    if not game["completed"]:
        raise HTTPException(status_code=400, detail="遊戲尚未完成")
    
    # 只有在猜中的情況下才儲存成績
    if game["attempts"] <= 10:
        result = save_score(request.attempts, request.time_seconds)
        return {
            "saved": True,
            "new_records": result
        }
    
    return {"saved": False}


# 掛載靜態檔案
app.mount("/static", StaticFiles(directory="static"), name="static")


@app.get("/")
async def read_root():
    """首頁"""
    return FileResponse("static/index.html")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

