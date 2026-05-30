# Task: Regenerate realistic admission scores for all universities

The scores.json at C:\Users\50708\gaokao-map\data\scores.json was auto-generated with inaccurate score ranges. Fix it.

## Requirements

### 1. Read current universities
Read `data/universities.json` to get the current list of 4428 universities with their tags.

### 2. Assign realistic base scores by tier AND prestige

NOT just by tier — within each tier, differentiate by prestige:

**985 tier (sub-tiers):**
- C9/华五 (北大、清华、复旦、上交、浙大、南大、中科大、哈工大、西交): base 670-690
- Mid 985 (武大、华科、中山、南开、同济 etc): base 650-670  
- Other 985 (兰大、西北农林 etc): base 620-650

**211 tier:**
- Top 211 (上财、央财、北邮、外经贸 etc): base 620-650
- Mid 211: base 590-620
- Lower 211: base 560-590

**一本:**
- Top 一本: base 550-580
- Mid: base 520-550
- Lower: base 490-520

**二本:**
- Top 二本: base 470-500
- Mid: base 440-470
- Lower: base 410-440

**专科:**
- base 200-410

### 3. Provincial variation
The SAME university should have DIFFERENT scores in different provinces:
- Top universities (985): ±10-25 points between provinces
- Mid-tier: ±15-35 points
- Lower-tier: ±20-45 points

Score difference should be consistent — if 北大 is 685 in 北京, it might be 678 in 河北 (harder competition), 660 in 青海 (lower competition).

### 4. Year-to-year variation
- Each year should differ by ±3-8 points from the previous year
- No wild swings (e.g., 2023=680, 2024=640, 2025=690 is unrealistic)

### 5. All provinces
Include ALL provinces present in the universities data. Currently 34 provinces.

### 6. Data format
```json
{
  "北京大学": {
    "_avg": 685,
    "北京市": {"2023": 686, "2024": 688, "2025": 685},
    ...
  },
  ...
}
```

### 7. Key constraints
- 北京大学 and 清华大学 should be the highest (~680-695 range)
- 西藏大学、青海大学 etc should have lower scores even if they're 211
- No score below 200
- No score above 700
- Use a seeded random generator for reproducibility
- Generate for ALL 4428 universities currently in universities.json

### 8. Output
Write the complete scores.json to `data/scores.json`. Then update the cache version in index.html (`scores.json?v=2`).
