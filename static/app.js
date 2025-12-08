// 1A2B 猜數字遊戲前端邏輯

// 遊戲狀態
let gameState = {
    gameId: null,
    isPlaying: false,
    attempts: 0,
    startTime: null,
    timerInterval: null
};

// DOM 元素
const digitInputs = document.querySelectorAll('.digit-input');
const newGameBtn = document.getElementById('new-game-btn');
const historyList = document.getElementById('history-list');
const timerDisplay = document.getElementById('timer');
const minAttemptsDisplay = document.getElementById('min-attempts');
const fastestTimeDisplay = document.getElementById('fastest-time');
const gameMessage = document.getElementById('game-message');
const errorMessage = document.getElementById('error-message');

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    setupInputListeners();
    setupNewGameButton();
    loadBestScores();
});

// 設定輸入框監聽器
function setupInputListeners() {
    digitInputs.forEach((input, index) => {
        // 輸入事件
        input.addEventListener('input', (e) => {
            const value = e.target.value;
            
            // 只允許數字
            if (value && !/^\d$/.test(value)) {
                e.target.value = '';
                return;
            }
            
            // 檢查重複
            if (value) {
                checkDuplicates();
                // 自動跳到下一個輸入框
                if (index < digitInputs.length - 1) {
                    digitInputs[index + 1].focus();
                }
            }
        });
        
        // 按鍵事件
        input.addEventListener('keydown', (e) => {
            // Backspace 返回上一個輸入框
            if (e.key === 'Backspace' && !e.target.value && index > 0) {
                digitInputs[index - 1].focus();
            }
            
            // Enter 送出猜測
            if (e.key === 'Enter') {
                submitGuess();
            }
        });
        
        // 聚焦時選取內容
        input.addEventListener('focus', (e) => {
            e.target.select();
        });
    });
}

// 檢查重複數字
function checkDuplicates() {
    const values = Array.from(digitInputs).map(input => input.value).filter(v => v);
    const duplicates = values.filter((v, i) => values.indexOf(v) !== i);
    
    digitInputs.forEach(input => {
        if (input.value && duplicates.includes(input.value)) {
            input.classList.add('error');
        } else {
            input.classList.remove('error');
        }
    });
    
    if (duplicates.length > 0) {
        showError('數字不能重複！');
        return false;
    } else {
        showError('');
        return true;
    }
}

// 顯示錯誤訊息
function showError(message) {
    errorMessage.textContent = message;
}

// 設定新遊戲按鈕
function setupNewGameButton() {
    newGameBtn.addEventListener('click', startNewGame);
}

// 開始新遊戲
async function startNewGame() {
    try {
        const response = await fetch('/api/game/start', {
            method: 'POST'
        });
        
        if (!response.ok) {
            throw new Error('無法開始遊戲');
        }
        
        const data = await response.json();
        
        gameState.gameId = data.game_id;
        gameState.isPlaying = true;
        gameState.attempts = 0;
        gameState.startTime = Date.now();
        
        // 重置介面
        resetInterface();
        
        // 開始計時器
        startTimer();
        
        // 聚焦第一個輸入框
        digitInputs[0].focus();
        
    } catch (error) {
        console.error('開始遊戲錯誤:', error);
        showGameMessage('開始遊戲失敗，請重試', 'failure');
    }
}

// 重置介面
function resetInterface() {
    // 清空輸入框
    digitInputs.forEach(input => {
        input.value = '';
        input.classList.remove('error');
        input.disabled = false;
    });
    
    // 清空歷史
    historyList.innerHTML = '<div class="history-empty">尚無猜測記錄</div>';
    
    // 重置計時器
    timerDisplay.textContent = '00:00';
    
    // 清空訊息
    showError('');
    showGameMessage('', '');
}

// 開始計時器
function startTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
    }
    
    gameState.timerInterval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - gameState.startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }, 1000);
}

// 停止計時器
function stopTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }
}

// 送出猜測
async function submitGuess() {
    if (!gameState.isPlaying) {
        showError('請先開始新遊戲');
        return;
    }
    
    // 取得所有輸入值
    const guess = Array.from(digitInputs).map(input => input.value);
    
    // 驗證輸入
    if (guess.some(v => v === '')) {
        showError('請輸入 4 個數字');
        return;
    }
    
    // 檢查重複
    if (!checkDuplicates()) {
        return;
    }
    
    // 轉換為數字陣列
    const guessNumbers = guess.map(v => parseInt(v));
    
    try {
        const response = await fetch('/api/game/guess', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                game_id: gameState.gameId,
                guess: guessNumbers
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || '猜測失敗');
        }
        
        const result = await response.json();
        
        // 更新猜測次數
        gameState.attempts = result.attempts;
        
        // 顯示結果
        addHistoryItem(guess.join(''), result.a, result.b);
        
        // 檢查遊戲是否結束
        if (result.is_correct) {
            handleGameWin(result);
        } else if (result.game_over) {
            handleGameLose(result);
        } else {
            // 清空輸入框繼續遊戲
            digitInputs.forEach(input => input.value = '');
            digitInputs[0].focus();
        }
        
    } catch (error) {
        console.error('猜測錯誤:', error);
        showError(error.message);
    }
}

// 新增歷史記錄
function addHistoryItem(guess, aCount, bCount) {
    // 移除空訊息
    const emptyMessage = historyList.querySelector('.history-empty');
    if (emptyMessage) {
        emptyMessage.remove();
    }
    
    const item = document.createElement('div');
    item.className = 'history-item';
    item.innerHTML = `
        <span class="history-guess">${guess}</span>
        <div class="history-result">
            <span class="result-a">${aCount}A</span>
            <span class="result-b">${bCount}B</span>
        </div>
    `;
    
    // 插入到最前面
    historyList.insertBefore(item, historyList.firstChild);
}

// 處理遊戲獲勝
async function handleGameWin(result) {
    stopTimer();
    gameState.isPlaying = false;
    
    // 禁用輸入框
    digitInputs.forEach(input => input.disabled = true);
    
    // 計算遊戲時間
    const timeSeconds = Math.floor((Date.now() - gameState.startTime) / 1000);
    
    // 顯示成功訊息
    const minutes = Math.floor(timeSeconds / 60);
    const seconds = timeSeconds % 60;
    const timeStr = `${minutes}:${String(seconds).padStart(2, '0')}`;
    
    showGameMessage(
        `🎉 恭喜！你在 ${result.attempts} 次猜測、${timeStr} 內猜中了！`,
        'success'
    );
    
    // 提交成績
    try {
        const response = await fetch('/api/scores', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                game_id: gameState.gameId,
                attempts: result.attempts,
                time_seconds: timeSeconds
            })
        });
        
        if (response.ok) {
            const scoreResult = await response.json();
            if (scoreResult.saved) {
                // 重新載入最佳成績
                await loadBestScores();
                
                // 顯示新記錄訊息
                if (scoreResult.new_records.new_min_attempts || scoreResult.new_records.new_fastest_time) {
                    let recordMsg = '🏆 創下新記錄！';
                    if (scoreResult.new_records.new_min_attempts) {
                        recordMsg += ' [最少次數]';
                    }
                    if (scoreResult.new_records.new_fastest_time) {
                        recordMsg += ' [最快時間]';
                    }
                    setTimeout(() => {
                        showGameMessage(recordMsg, 'info');
                    }, 2000);
                }
            }
        }
    } catch (error) {
        console.error('提交成績錯誤:', error);
    }
}

// 處理遊戲失敗
function handleGameLose(result) {
    stopTimer();
    gameState.isPlaying = false;
    
    // 禁用輸入框
    digitInputs.forEach(input => input.disabled = true);
    
    // 顯示失敗訊息
    const answer = result.answer.join('');
    showGameMessage(
        `😢 很遺憾！已達 10 次猜測上限。正確答案是：${answer}`,
        'failure'
    );
}

// 顯示遊戲訊息
function showGameMessage(message, type) {
    gameMessage.textContent = message;
    gameMessage.className = 'game-message';
    if (type && message) {
        gameMessage.classList.add(type);
    }
}

// 載入最佳成績
async function loadBestScores() {
    try {
        const response = await fetch('/api/scores');
        if (!response.ok) {
            throw new Error('無法載入成績');
        }
        
        const scores = await response.json();
        
        // 更新顯示
        minAttemptsDisplay.textContent = scores.min_attempts !== null ? `${scores.min_attempts} 次` : '--';
        
        if (scores.fastest_time !== null) {
            const minutes = Math.floor(scores.fastest_time / 60);
            const seconds = scores.fastest_time % 60;
            fastestTimeDisplay.textContent = `${minutes}:${String(seconds).padStart(2, '0')}`;
        } else {
            fastestTimeDisplay.textContent = '--';
        }
        
    } catch (error) {
        console.error('載入成績錯誤:', error);
    }
}

