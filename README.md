# 1A2B 猜數字遊戲 Web 版本

一個使用 Python FastAPI 後端和 Vanilla JavaScript 前端的 1A2B 猜數字遊戲。

## 功能特色

### 遊戲功能
- 🎮 **經典 1A2B 遊戲玩法**：猜測 4 個不重複的數字（0-9）
- ⏱️ **計時功能**：即時顯示遊戲進行時間
- 🏆 **成績記錄**：追蹤最少猜測次數和最快完成時間
- 📝 **歷史記錄**：顯示每次猜測的數字和 A/B 結果
- ✨ **智能輸入**：自動跳轉到下一個輸入框
- ✅ **數字驗證**：防止輸入重複數字
- 🎯 **遊戲限制**：最多 10 次猜測機會

### 介面特色
- 🍁 **日本秋天楓葉色調**：溫暖優雅的扁平化設計
- 📱 **響應式設計 (RWD)**：完美適應各種裝置螢幕
- 🎨 **視覺回饋**：
  - A 用紅色顯示（數字和位置都正確）
  - B 用黃色顯示（數字正確但位置錯誤）
  - 重複數字會以紅色框警示

## 技術架構

### 後端
- **框架**：FastAPI
- **伺服器**：Uvicorn
- **資料儲存**：JSON 檔案

### 前端
- **HTML5**：語意化標籤
- **CSS3**：Flexbox/Grid 響應式佈局
- **Vanilla JavaScript**：無框架依賴

## 安裝與執行

### 前置需求
- Python 3.13+
- uv（Python 套件管理工具）

### 安裝步驟

1. 確認已安裝相關套件：
```bash
uv run python -m backend.main
```

2. 伺服器會啟動在 `http://localhost:8000`

### 開發模式

使用 uvicorn 的開發模式（支援熱重載）：
```bash
uv run uvicorn backend.main:app --reload
```

## 專案結構

```
1A2B_web/
├── backend/
│   ├── __init__.py          # 套件初始化
│   ├── main.py             # FastAPI 主程式與 API 端點
│   ├── game.py             # 遊戲邏輯（產生答案、檢查猜測）
│   └── scores.py           # 成績管理（儲存與讀取）
├── static/
│   ├── index.html          # 前端網頁結構
│   ├── style.css           # 樣式表（楓葉色調）
│   └── app.js              # 前端邏輯與 API 互動
├── data/
│   └── scores.json         # 成績記錄檔
├── pyproject.toml          # Python 專案配置
└── README.md               # 專案說明文件
```

## API 端點

### `POST /api/game/start`
開始新遊戲

**回應**：
```json
{
  "game_id": "uuid",
  "message": "遊戲開始！請猜測 4 個不重複的數字（0-9）"
}
```

### `POST /api/game/guess`
提交猜測

**請求**：
```json
{
  "game_id": "uuid",
  "guess": [1, 2, 3, 4]
}
```

**回應**：
```json
{
  "a": 2,
  "b": 1,
  "attempts": 1,
  "is_correct": false,
  "game_over": false,
  "answer": null
}
```

### `GET /api/scores`
取得最佳成績

**回應**：
```json
{
  "min_attempts": 5,
  "fastest_time": 120
}
```

### `POST /api/scores`
提交遊戲成績（僅限猜中時）

**請求**：
```json
{
  "game_id": "uuid",
  "attempts": 5,
  "time_seconds": 120
}
```

## 遊戲規則

1. **目標**：猜出 4 個不重複的數字（0-9）
2. **回饋**：
   - **A**：數字和位置都正確
   - **B**：數字正確但位置錯誤
3. **限制**：最多 10 次猜測機會
4. **成績**：記錄最少猜測次數和最快完成時間

## 配色方案

- **楓紅**：#D4543C（主標題、計時器）
- **橙黃**：#F2A74B（邊框、裝飾）
- **深褐**：#8B4513（輔助文字）
- **淺黃**：#F4E4C1（背景、資訊框）
- **奶油**：#FFF8F0（整體背景）

## 瀏覽器支援

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 授權

此專案為教學示範專案。

## 開發筆記

- 使用 `uv` 作為 Python 套件管理工具
- Windows 環境下需注意編碼問題（預設為 CP950）
- 所有 JSON 檔案使用 UTF-8 編碼

