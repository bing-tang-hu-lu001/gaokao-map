# Admission Scores Feature — Design Spec

## Overview
Add a student province selector and admission score display to the Gaokao Map application, alongside a generated scores dataset.

## Data: scores.json
- **Location**: `data/scores.json`
- **Structure**: JSON object keyed by university name → per-province score objects + `_avg`
- **Generation**: Python script `scripts/generate_scores.py`
  - Reads all 8151 universities from `data/universities.json`
  - Extracts all 34 unique provinces from `p` field
  - Maps tag (985/211/一本/二本/专科) to base score range:
    - 985: 640-680 ±15
    - 211: 580-640 ±20
    - 一本: 520-580 ±25
    - 二本: 440-520 ±30
    - 专科: 200-440 ±40
  - Each university gets scores for ALL provinces, with per-province random variation
  - `_avg` field = overall average (not province-specific)

## UI: Student Province Selector
- **Position**: Fixed, top: 24px, left: 20px, z-index: 100
- **Style**: Glassmorphism matching existing panels (`rgba(20,24,50,0.85)`, backdrop-filter blur)
- **Label**: "考生省份"
- **Dropdown**: All 34 provinces from universities.json, default "北京市"
- **On change**: If detail card is open, update the scores section immediately

## UI: Detail Card Scores Section
- **Location**: Below `#card-tags` in the detail card
- **States**:
  - Scores loaded + data exists for this province → show header + 3 year columns
  - Scores loaded but no data for province → "暂无该省录取数据"
  - scores.json not yet loaded → "加载中..."
- **Color coding** (applied to score values):
  - ≥640: `#FFD700` (gold)
  - ≥580: `#4ECDC4` (green)
  - ≥500: `#4A90D9` (blue)
  - <500: `#8892B0` (gray)

## Data Loading
- `loadData()` fetches `data/scores.json?v=1` alongside existing fetches
- Stored in global `allScores` variable
- Graceful error handling: set `allScores = null` on failure, UI shows "加载中..."

## Non-Goals
- No changes to sampling (already disabled)
- No changes to filter panel province selector (this is a separate "student province" selector)
- No changes to existing functionality (search, filters, zoom, etc.)
