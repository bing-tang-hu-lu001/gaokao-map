# Task: Build Gaokao University Map

Create a single-page website at C:\Users\50708\gaokao-map\index.html

## Data Files
- `data/china.geojson` — China province boundaries (35 features, properties.name)
- `data/universities.json` — 5802 universities, fields: n(name), p(province), c(city), t(tags: ["985","211","双一流"]), lat, lng

## Core Requirements

### 1. China Map with ECharts
- Use ECharts from CDN: https://cdn.jsdelivr.net/npm/echarts@5.5.0/dist/echarts.min.js
- Load china.geojson, register as map 'china'
- Render as geo map with province boundaries

### 2. University Scatter Markers
- Overlay scatter series with university points
- Color by tag: 985=gold(#FFD700), 211=silver(#C0C0C0), 双一流(no 985/211)=purple(#A855F7), others=cyan(#22D3EE)
- Marker size: 985=8px, 211=6px, 双一流=5px, others=4px
- On zoom out (scale < 5), show fewer points (sample every Nth)
- Support mouse wheel zoom and drag

### 3. Search Bar
- Top center: search input
- As user types, show autocomplete dropdown (max 8 results)
- On select, map animates to that university's location and zooms in
- Highlight the selected university marker

### 4. Detail Card
- Click any university marker → show floating card
- Card content: name, province/city, tags as colored badges
- Close button on card
- Clicking elsewhere on map dismisses card

### 5. Filter Panel
- Left sidebar with checkboxes: □ 985 □ 211 □ 双一流
- Below: province selector (dropdown or scrollable list)
- Filtering instantly updates which markers are visible on map

### 6. Legend
- Bottom-left corner, always visible
- Show color → meaning mapping

## Design (Modern Dark Theme)
- Background: deep space gradient (#0B0E1E → #141832 → #1A2040)
- Markers: glowing dots with CSS-like blur effect via ECharts emphasis
- Card: glassmorphism (backdrop-filter blur, semi-transparent bg, rounded corners)
- Font: system-ui sans-serif
- Smooth transitions on all interactions
- Responsive: work on 1280px+ screens (desktop-first)

## Technical Notes
- Single HTML file, all CSS/JS inline
- Load JSON files via fetch()
- Handle loading state while data fetches
- Error handling if data files fail to load
- Performance: if all 5802 points lag, reduce to every Nth point when zoomed out

## Output
Write the complete index.html to C:\Users\50708\gaokao-map\index.html
