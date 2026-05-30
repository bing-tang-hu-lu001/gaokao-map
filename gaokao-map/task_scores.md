# Task: Add Admission Scores Feature to Gaokao Map

Modify `C:\Users\50708\gaokao-map\index.html` to add:
1. Student province selector at top-left
2. Last 3 years admission minimum scores for each university

## Data: Generate scores.json

Create `data/scores.json` — a JSON object keyed by university name, each entry has per-province scores:

Structure:
```json
{
  "北京大学": {
    "_avg": 685,
    "北京市": {"2023": 685, "2024": 688, "2025": 690},
    "河北省": {"2023": 678, "2024": 682, "2025": 684}
  }
}
```

Score generation rules (approximate, per university tier):
- 985: base 640-680, ±15 per province
- 211: base 580-640, ±20 per province
- 一本: base 520-580, ±25 per province
- 二本: base 440-520, ±30 per province
- 专科: base 200-440, ±40 per province

Provinces: from universities.json unique `p` field. Generate for ALL 8151 universities × ALL unique provinces.

Generate scores.json with a Python script, save to `data/scores.json`.

## UI Changes to index.html

### 1. Student Province Selector (top-left)
- Position: fixed, top: 24px, left: 20px, z-index: 100
- Glassmorphism style matching existing panels
- Label: "考生省份"
- Dropdown with all provinces, default "北京市"
- On change: update detail card if open

### 2. Detail Card — Add Scores Section
When province selected and card open, below tags add:
```
录取分数（北京市）
2023: 672分  2024: 680分  2025: 685分
```
- No data: "暂无该省录取数据"
- scores.json not loaded yet: "加载中..."

### 3. Load scores.json in loadData()
- fetch('data/scores.json?v=1')
- Store in global `allScores`
- Graceful error handling

### 4. Score Colors
- >=640: #FFD700 (gold)
- >=580: #4ECDC4 (green)
- >=500: #4A90D9 (blue)
- <500: #8892B0 (gray)

## Notes
- DO NOT change sampling (already off)
- Province selector is "student home province", different from filter panel
- Keep all existing functionality
- Use existing CSS conventions
