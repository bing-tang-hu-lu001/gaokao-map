# Task: Add Official Website Links to University Detail Cards

Modify `C:\Users\50708\gaokao-map\` to add website URLs for universities that have official websites.

## Step 1: Create data/websites.json

Use a Python script to generate `data/websites.json` — a JSON object mapping university name to website URL.

IMPORTANT: Do NOT try to guess URLs from pinyin. That will produce broken links. Instead:

1. Use a hardcoded dictionary of ~200 well-known Chinese universities with their real .edu.cn URLs. Include at minimum:
   - All 39 985 schools (北京大学→pku.edu.cn, 清华大学→tsinghua.edu.cn, etc.)
   - All 112 211 schools
   - Major provincial universities

2. For all other universities, omit them from websites.json (no entry = no website shown)

3. Use `requests` + `BeautifulSoup` or web search if needed to verify common URLs, but DO NOT blindly construct URLs.

Format:
```json
{
  "北京大学": "https://www.pku.edu.cn",
  "清华大学": "https://www.tsinghua.edu.cn",
  ...
}
```

Save to `data/websites.json`.

## Step 2: Modify index.html

### Load websites.json
- In loadData(), add `fetch('data/websites.json?v=1')`
- Store in global `allWebsites` (default to empty object `{}`)
- Graceful error handling (missing file = no websites shown)

### Detail Card — Add Website Link
In the detail card (`showDetailCard` function), after the tags section and before scores, add:

```html
<a href="https://www.pku.edu.cn" target="_blank" rel="noopener" class="card-website">
  🌐 官方网站
</a>
```

- Only show if the university has an entry in allWebsites
- Style: small button/link with external link icon, same glassmorphism aesthetic
- Color: #6488ff, subtle hover effect (brighten)
- `target="_blank"` to open in new tab

### CSS for .card-website
```css
.card-website {
  display: inline-flex; align-items: center; gap: 6px;
  margin-top: 12px; padding: 8px 16px;
  background: rgba(100, 136, 255, 0.1);
  border: 1px solid rgba(100, 136, 255, 0.25);
  border-radius: 8px; color: #6488ff;
  font-size: 13px; text-decoration: none;
  transition: all 0.2s;
}
.card-website:hover {
  background: rgba(100, 136, 255, 0.2);
  border-color: rgba(100, 136, 255, 0.5);
  color: #88a8ff;
}
```

## Notes
- Keep all existing functionality
- Do NOT change the scores feature
- Do NOT include guessed/fake URLs — only real verified ones
- Missing from websites.json = no link shown = fine
