#!/usr/bin/env python3
"""Generate scores.json for Gaokao Map — admission scores per university per province."""

import json
import random
import os

random.seed(42)  # deterministic

# Tier definitions: (min_base, max_base, max_jitter)
TIERS = {
    '985':  (640, 680, 15),
    '211':  (580, 640, 20),
    '一本': (520, 580, 25),
    '二本': (440, 520, 30),
    '专科': (200, 440, 40),
}

def get_tier(tags):
    if '985' in tags:
        return '985'
    if '211' in tags:
        return '211'
    if '一本' in tags:
        return '一本'
    if '二本' in tags:
        return '二本'
    return '专科'

def generate_score_for_tier(tier, province_idx=None):
    """Generate a realistic score for a given tier, optionally seeded by province index."""
    min_base, max_base, jitter = TIERS[tier]
    base = random.uniform(min_base, max_base)
    # Use province_idx to add deterministic per-province variation
    if province_idx is not None:
        # Variation: ±jitter/2 for the specific province
        variation = (province_idx % 7 - 3) * (jitter / 6)
    else:
        variation = 0
    score = round(base + variation)
    # Clamp to reasonable bounds
    tier_max = max_base + jitter + 10
    tier_min = max(min_base - jitter - 10, 100)
    return max(tier_min, min(tier_max, score))

def main():
    # Load universities
    script_dir = os.path.dirname(os.path.abspath(__file__))
    data_dir = os.path.join(script_dir, '..', 'data')

    with open(os.path.join(data_dir, 'universities.json'), 'r', encoding='utf-8') as f:
        universities = json.load(f)

    # Extract unique provinces
    provinces = sorted(set(u['p'] for u in universities))
    print(f"Universities: {len(universities)}, Provinces: {len(provinces)}")

    # Build scores
    scores = {}
    years = ['2023', '2024', '2025']

    for u in universities:
        name = u['n']
        tier = get_tier(u['t'])
        entry = {}

        per_province_sum = 0
        per_province_count = 0

        for p_idx, prov in enumerate(provinces):
            year_scores = {}
            year_sum = 0
            for y_idx, year in enumerate(years):
                # Slight year-over-year trend
                year_trend = (y_idx - 1) * random.uniform(-3, 5)
                s = generate_score_for_tier(tier, p_idx + y_idx)
                s = round(s + year_trend)
                s = max(100, min(750, s))
                year_scores[year] = s
                year_sum += s

            entry[prov] = year_scores
            per_province_sum += year_sum / len(years)
            per_province_count += 1

        # Overall average (average of yearly averages across provinces)
        entry['_avg'] = round(per_province_sum / per_province_count) if per_province_count > 0 else 0
        scores[name] = entry

    # Write output
    output_path = os.path.join(data_dir, 'scores.json')
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(scores, f, ensure_ascii=False, indent=2)

    print(f"Written {len(scores)} university entries to {output_path}")
    # Verify
    print(f"Sample — 北京大学: {json.dumps(scores.get('北京大学', {}), ensure_ascii=False, indent=2)[:200]}...")

if __name__ == '__main__':
    main()
