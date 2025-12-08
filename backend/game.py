"""1A2B 遊戲邏輯模組"""
import random
from typing import List, Tuple


def generate_answer() -> List[int]:
    """產生不重複的 4 位數字作為答案
    
    Returns:
        List[int]: 包含 4 個不重複數字的列表 (0-9)
    """
    numbers = list(range(10))
    random.shuffle(numbers)
    return numbers[:4]


def check_guess(answer: List[int], guess: List[int]) -> Tuple[int, int]:
    """檢查猜測結果，計算幾 A 幾 B
    
    Args:
        answer: 正確答案的數字列表
        guess: 玩家猜測的數字列表
        
    Returns:
        Tuple[int, int]: (A 的數量, B 的數量)
        A = 數字和位置都正確
        B = 數字正確但位置錯誤
    """
    a_count = 0
    b_count = 0
    
    for i in range(len(answer)):
        if guess[i] == answer[i]:
            a_count += 1
        elif guess[i] in answer:
            b_count += 1
    
    return a_count, b_count


def validate_guess(guess: List[int]) -> bool:
    """驗證猜測是否有效（4 個不重複的數字）
    
    Args:
        guess: 玩家猜測的數字列表
        
    Returns:
        bool: 是否有效
    """
    if len(guess) != 4:
        return False
    
    if len(set(guess)) != 4:
        return False
    
    if not all(0 <= num <= 9 for num in guess):
        return False
    
    return True

