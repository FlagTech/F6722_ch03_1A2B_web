"""遊戲成績管理模組"""
import json
from pathlib import Path
from typing import Optional, Dict


SCORES_FILE = Path("data/scores.json")


def _ensure_scores_file():
    """確保成績檔案存在"""
    SCORES_FILE.parent.mkdir(parents=True, exist_ok=True)
    if not SCORES_FILE.exists():
        with open(SCORES_FILE, "w", encoding="utf-8") as f:
            json.dump({"min_attempts": None, "fastest_time": None}, f, ensure_ascii=False)


def get_best_scores() -> Dict[str, Optional[int]]:
    """取得最佳成績
    
    Returns:
        Dict: {"min_attempts": 最少猜測次數, "fastest_time": 最快完成時間(秒)}
    """
    _ensure_scores_file()
    
    with open(SCORES_FILE, "r", encoding="utf-8") as f:
        scores = json.load(f)
    
    return scores


def save_score(attempts: int, time_seconds: int) -> Dict[str, bool]:
    """儲存遊戲成績（如果是最佳成績）
    
    Args:
        attempts: 猜測次數
        time_seconds: 完成時間（秒）
        
    Returns:
        Dict: {"new_min_attempts": bool, "new_fastest_time": bool}
        指示是否創下新記錄
    """
    _ensure_scores_file()
    
    scores = get_best_scores()
    result = {"new_min_attempts": False, "new_fastest_time": False}
    
    # 檢查是否為最少猜測次數
    if scores["min_attempts"] is None or attempts < scores["min_attempts"]:
        scores["min_attempts"] = attempts
        result["new_min_attempts"] = True
    
    # 檢查是否為最快完成時間
    if scores["fastest_time"] is None or time_seconds < scores["fastest_time"]:
        scores["fastest_time"] = time_seconds
        result["new_fastest_time"] = True
    
    # 儲存更新後的成績
    with open(SCORES_FILE, "w", encoding="utf-8") as f:
        json.dump(scores, f, ensure_ascii=False, indent=2)
    
    return result


def reset_scores():
    """重置所有成績"""
    _ensure_scores_file()
    
    with open(SCORES_FILE, "w", encoding="utf-8") as f:
        json.dump({"min_attempts": None, "fastest_time": None}, f, ensure_ascii=False, indent=2)

