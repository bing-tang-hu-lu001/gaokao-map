/**
 * Generate realistic Gaokao admission scores for all 4428 universities.
 *
 * Features:
 * - Tier + prestige sub-classification (C9, Mid 985, Other 985, Top 211, etc.)
 * - Provincial variation (consistent offsets by competition level)
 * - Year-to-year jitter (±3-8 points, no wild swings)
 * - Seeded PRNG for reproducibility
 * - All 34 provinces
 * - No score below 200 or above 700
 */

const fs = require('fs');

// ─── Seeded PRNG (mulberry32) ───────────────────────────────────────────────
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const SEED = 20250529;
let _rng = mulberry32(SEED);

function resetRng() {
  _rng = mulberry32(SEED);
}
function rand() { return _rng(); }
function randInt(min, max) {
  return Math.floor(rand() * (max - min + 1)) + min;
}
function clamp(v) {
  return Math.max(200, Math.min(700, Math.round(v)));
}

// Create a deterministic seeded RNG from a string key
function keyedRand(key) {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    const ch = key.charCodeAt(i);
    hash = ((hash << 5) - hash) + ch;
    hash |= 0;
  }
  const rng = mulberry32(Math.abs(hash) + SEED);
  return rng;
}

// ─── Province competition offsets ────────────────────────────────────────────
const PROVINCE_OFFSETS = {
  "北京市": -15,
  "上海市": -10,
  "天津市": -10,
  "重庆市": 0,
  "黑龙江省": 0,
  "吉林省": 0,
  "辽宁省": 0,
  "内蒙古自治区": -5,
  "河北省": 12,
  "河南省": 20,
  "山东省": 15,
  "山西省": 5,
  "陕西省": 5,
  "甘肃省": -5,
  "青海省": -18,
  "新疆维吾尔自治区": -10,
  "宁夏回族自治区": -10,
  "江苏省": 10,
  "浙江省": 10,
  "安徽省": 8,
  "福建省": 2,
  "江西省": 5,
  "湖北省": 8,
  "湖南省": 8,
  "广东省": 8,
  "广西壮族自治区": 5,
  "海南省": -8,
  "四川省": 10,
  "贵州省": 5,
  "云南省": 5,
  "西藏自治区": -20,
  "台湾省": 0,
  "香港特别行政区": 0,
  "澳门特别行政区": 0,
};

const ALL_PROVINCES = Object.keys(PROVINCE_OFFSETS);

// ─── Tier configs ────────────────────────────────────────────────────────────
const TIER_CONFIGS = [
  // 985 tier — PKU/THU get a separate higher range so they're always top
  { name: "PKU/THU",      tags: ["985"], baseRange: [686, 690], offsetMul: 1.5, yearJitter: [3, 6] },
  { name: "C9/华五",      tags: ["985"], baseRange: [670, 684], offsetMul: 1.5, yearJitter: [3, 6] },
  { name: "Mid 985",     tags: ["985"], baseRange: [650, 670], offsetMul: 1.4, yearJitter: [3, 6] },
  { name: "Other 985",   tags: ["985"], baseRange: [620, 650], offsetMul: 1.2, yearJitter: [3, 6] },
  { name: "Top 211",     tags: ["211"], baseRange: [620, 650], offsetMul: 1.2, yearJitter: [3, 7] },
  { name: "Mid 211",     tags: ["211"], baseRange: [590, 620], offsetMul: 1.1, yearJitter: [3, 7] },
  { name: "Lower 211",   tags: ["211"], baseRange: [560, 590], offsetMul: 1.0, yearJitter: [3, 7] },
  { name: "Top 一本",    tags: ["一本"], baseRange: [550, 580], offsetMul: 1.0, yearJitter: [4, 8] },
  { name: "Mid 一本",    tags: ["一本"], baseRange: [520, 550], offsetMul: 0.9, yearJitter: [4, 8] },
  { name: "Lower 一本",  tags: ["一本"], baseRange: [490, 520], offsetMul: 0.8, yearJitter: [4, 8] },
  { name: "Top 二本",    tags: ["二本"], baseRange: [470, 500], offsetMul: 0.7, yearJitter: [4, 8] },
  { name: "Mid 二本",    tags: ["二本"], baseRange: [440, 470], offsetMul: 0.6, yearJitter: [5, 8] },
  { name: "Lower 二本",  tags: ["二本"], baseRange: [410, 440], offsetMul: 0.5, yearJitter: [5, 8] },
  { name: "专科",        tags: ["专科"], baseRange: [200, 410], offsetMul: 0.3, yearJitter: [3, 8] },
];

// ─── Known university names for sub-classification ──────────────────────────

const C9_NAMES = [
  "北京大学", "清华大学", "复旦大学", "上海交通大学",
  "浙江大学", "南京大学", "中国科学技术大学",
  "哈尔滨工业大学", "西安交通大学"
];

const MID_985_NAMES = [
  "北京航空航天大学", "北京理工大学", "中国人民大学",
  "北京师范大学", "南开大学", "天津大学",
  "同济大学", "武汉大学", "华中科技大学",
  "中山大学", "厦门大学", "东南大学",
  "国防科技大学", "四川大学", "电子科技大学",
  "重庆大学", "华南理工大学", "大连理工大学",
  "西北工业大学", "华东师范大学", "中国农业大学",
  "中南大学", "吉林大学", "山东大学",
  "中国海洋大学", "湖南大学", "中央民族大学",
  "东北大学"
];

const OTHER_985_NAMES = [
  "兰州大学", "西北农林科技大学"
];

const TOP_211_NAMES = [
  "上海财经大学", "中央财经大学", "北京邮电大学",
  "对外经济贸易大学", "北京外国语大学", "上海外国语大学",
  "中国政法大学", "中国传媒大学", "北京交通大学",
  "北京科技大学", "北京工业大学", "北京林业大学",
  "北京化工大学", "华北电力大学", "中国石油大学",
  "中国地质大学", "中国矿业大学", "河海大学",
  "南京航空航天大学", "南京理工大学", "西南财经大学",
  "中南财经政法大学", "西安电子科技大学", "华东理工大学",
  "东华大学", "上海大学", "天津医科大学",
  "北京中医药大学", "中国药科大学", "哈尔滨工程大学",
  "南京师范大学", "华中师范大学", "东北师范大学",
  "陕西师范大学", "西南大学", "华南师范大学",
  "湖南师范大学", "苏州大学", "郑州大学",
  "暨南大学", "北京体育大学"
];

const LOWER_211_NAMES = [
  "西藏大学", "青海大学", "石河子大学",
  "宁夏大学", "海南大学", "延边大学",
  "内蒙古大学", "新疆大学", "贵州大学",
  "河北工业大学"
];

const TOP_YIBEN_NAMES = [
  "首都医科大学", "首都经济贸易大学", "北京语言大学",
  "中国社会科学院", "中国科学院大学", "外交学院",
  "国际关系学院", "中国人民公安大学", "中国医科大学",
  "南京医科大学", "南方医科大学", "南方科技大学",
  "上海科技大学", "上海纽约大学", "深圳大学",
  "浙江工业大学", "浙江理工大学", "杭州电子科技大学",
  "南京邮电大学", "南京信息工程大学", "南京林业大学",
  "上海对外经贸大学", "上海理工大学", "广东外语外贸大学",
  "广州医科大学", "广州中医药大学", "华侨大学",
  "重庆邮电大学", "重庆医科大学", "四川外国语大学",
  "西安外国语大学", "西安建筑科技大学", "西安理工大学",
  "武汉科技大学", "湖北大学", "湖南中医药大学",
  "福建师范大学", "福建医科大学", "集美大学",
  "安徽大学", "安徽医科大学", "江西财经大学",
  "天津外国语大学", "天津财经大学", "天津中医药大学",
  "中国民航大学", "东北财经大学", "大连医科大学",
  "哈尔滨医科大学", "黑龙江大学", "昆明医科大学",
  "山西医科大学", "温州医科大学", "宁波大学",
  "青岛大学", "济南大学", "烟台大学",
  "扬州大学", "江苏大学", "南通大学",
  "浙江工商大学", "浙江财经大学", "中国计量大学",
  "上海海事大学", "上海海洋大学", "上海政法学院",
  "北京信息科技大学", "北京工商大学", "北京建筑大学",
  "北京第二外国语学院", "北京电影学院", "中央美术学院",
  "中央戏剧学院", "中央音乐学院", "中国音乐学院",
  "中国美术学院", "上海戏剧学院",
  "上海音乐学院", "北京协和医学院", "南京审计大学",
  "上海立信会计金融学院", "北京物资学院", "中华女子学院",
  "中国劳动关系学院", "中国青年政治学院", "北京印刷学院",
  "北京农学院", "北京石油化工学院", "北京联合大学",
  "上海工程技术大学", "上海电力大学", "上海应用技术大学",
  "上海第二工业大学", "上海电机学院", "上海商学院"
];

// ─── Classification function ────────────────────────────────────────────────
function classifyUniversity(name, tags, rng) {
  const matches = (list) => list.some(n => name.includes(n));

  if (tags.includes("985")) {
    if (name.includes("北京大学") || name.includes("清华大学")) return "PKU/THU";
    if (matches(C9_NAMES))      return "C9/华五";
    if (matches(MID_985_NAMES)) return "Mid 985";
    if (matches(OTHER_985_NAMES)) return "Other 985";
    return "Mid 985";
  }

  if (tags.includes("211")) {
    if (matches(TOP_211_NAMES))   return "Top 211";
    if (matches(LOWER_211_NAMES)) return "Lower 211";
    return "Mid 211";
  }

  if (tags.includes("一本")) {
    if (matches(TOP_YIBEN_NAMES)) return "Top 一本";
    // Use deterministic distribution for the rest
    // Target: ~15% Top, ~65% Mid, ~20% Lower
    const val = rng();
    if (val < 0.15) return "Top 一本";
    if (val < 0.80) return "Mid 一本";
    return "Lower 一本";
  }

  if (tags.includes("二本")) {
    // Distribute deterministically
    // Target: ~25% Top, ~50% Mid, ~25% Lower
    const val = rng();
    if (val < 0.25) return "Top 二本";
    if (val < 0.75) return "Mid 二本";
    return "Lower 二本";
  }

  if (tags.includes("专科")) {
    return "专科";
  }

  return "Mid 二本";
}

// ─── Main generation ────────────────────────────────────────────────────────
function main() {
  resetRng();

  const raw = fs.readFileSync('data/universities.json', 'utf-8');
  const universities = JSON.parse(raw);
  console.error(`Loaded ${universities.length} universities`);

  // Classify each university using a deterministic RNG per university
  const classified = universities.map(u => {
    const rng = keyedRand("classify:" + u.n + ":" + u.p + ":" + u.t.join(","));
    return {
      name: u.n,
      province: u.p,
      tags: u.t,
      tier: classifyUniversity(u.n, u.t, rng)
    };
  });

  // Count by tier
  const counts = {};
  for (const c of classified) {
    counts[c.tier] = (counts[c.tier] || 0) + 1;
  }
  console.error('Classification counts:');
  const order = TIER_CONFIGS.map(tc => tc.name);
  // Add PKU/THU to order display
  for (const [t, c] of Object.entries(counts).sort((a, b) => {
    const oa = order.indexOf(a[0]);
    const ob = order.indexOf(b[0]);
    return (oa === -1 ? 999 : oa) - (ob === -1 ? 999 : ob);
  })) {
    console.error(`  ${t}: ${c}`);
  }

  // Get tier config
  function getTierConfig(tierName) {
    const cfg = TIER_CONFIGS.find(t => t.name === tierName);
    if (!cfg) {
      console.error(`WARNING: No config for tier "${tierName}", using Mid 二本`);
      return TIER_CONFIGS.find(t => t.name === "Mid 二本");
    }
    return cfg;
  }

  // Build the results
  const result = {};
  const years = ["2023", "2024", "2025"];

  for (let idx = 0; idx < classified.length; idx++) {
    const uni = classified[idx];
    const cfg = getTierConfig(uni.tier);
    const [baseMin, baseMax] = cfg.baseRange;
    const offsetMul = cfg.offsetMul;
    const [jitterMin, jitterMax] = cfg.yearJitter;

    // Generate a base score for this university within its tier range
    const baseScore = randInt(baseMin, baseMax);

    // Per-university RNG for score generation (different seed from classification)
    const uniSeed = SEED + idx * 31 + uni.name.length * 17;
    const uniRng = mulberry32(uniSeed);

    // For each province, calculate score
    const provinceScores = {};
    const allScores = [];

    for (const prov of ALL_PROVINCES) {
      const provOffsetBase = PROVINCE_OFFSETS[prov] || 0;
      const provOffset = Math.round(provOffsetBase * offsetMul);
      // Per-province-per-university micro-adjustment (±3)
      const microAdj = Math.floor(uniRng() * 7) - 3;

      const yearScores = {};
      let prevYearScore = null;

      for (const year of years) {
        let score;
        if (prevYearScore === null) {
          const firstJitter = Math.floor(uniRng() * 7) - 3;
          score = baseScore + provOffset + microAdj + firstJitter;
        } else {
          const jitter = Math.floor(uniRng() * (jitterMax - jitterMin + 1)) + jitterMin;
          const direction = uniRng() > 0.5 ? 1 : -1;
          score = prevYearScore + (direction * jitter);
        }
        score = clamp(score);
        yearScores[year] = score;
        prevYearScore = score;
        allScores.push(score);
      }

      provinceScores[prov] = yearScores;
    }

    // Calculate _avg as rounded mean of all province-year scores
    const sum = allScores.reduce((a, b) => a + b, 0);
    const avg = Math.round(sum / allScores.length);

    // Build output: _avg first, then provinces
    result[uni.name] = {
      "_avg": avg,
      ...provinceScores
    };
  }

  console.error(`\nGenerated scores for ${Object.keys(result).length} universities`);

  // Sanity checks
  const checks = [
    "北京大学", "清华大学", "西藏大学", "青海大学",
    "上海财经大学", "中央戏剧学院", "中央美术学院",
    "北京第二外国语学院"
  ];
  for (const chk of checks) {
    const key = Object.keys(result).find(k => k.includes(chk));
    if (key) {
      const avg = result[key]._avg;
      const bj = result[key]["北京市"];
      const hn = result[key]["河南省"];
      const qh = result[key]["青海省"];
      console.error(`${key} (${classified.find(c => c.name === key)?.tier}): _avg=${avg}, 北京=${bj ? JSON.stringify(bj) : 'N/A'}, 河南=${hn ? JSON.stringify(hn) : 'N/A'}, 青海=${qh ? JSON.stringify(qh) : 'N/A'}`);
    }
  }

  // Verify Peking Uni < 700 and Qinghai scores are lower than Henan scores
  const pkKey = Object.keys(result).find(k => k.includes("北京大学"));
  if (pkKey) {
    const pk = result[pkKey];
    const maxScore = Math.max(...ALL_PROVINCES.flatMap(p => [pk[p]["2023"], pk[p]["2024"], pk[p]["2025"]]));
    console.error(`\n北京大学 max score: ${maxScore} (must be ≤ 700)`);
    if (pk["河南省"]["2023"] > pk["青海省"]["2023"]) {
      console.error("✓ Henan score > Qinghai score for 北京大学 (correct)");
    } else {
      console.error("✗ Henan score NOT > Qinghai score!");
    }
  }

  // Write output
  const output = JSON.stringify(result, null, 2);
  fs.writeFileSync('data/scores.json', output, 'utf-8');
  console.error(`\nWritten to data/scores.json`);
  console.error(`File size: ${(output.length / 1024 / 1024).toFixed(2)} MB`);
}

main();
