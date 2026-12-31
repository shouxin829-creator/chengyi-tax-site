// 薪資試算用的費率與級距。每年 1 月 1 日更新時只要改這個檔案：在 salaryYears 加一年、刪掉最舊的一年
// 來源（116 年 1 月 1 日起適用）：
//   勞保級距 勞動保2字第1150092891號、災保級距 勞動保3字第1150093467號、勞退級距 勞動福3字第1150154418號
//   勞保費率 13%（含就保 1%）勞保局 2026-10-21 公告；健保費率 5.17%、平均眷口數 0.56
//   薪資所得扣繳稅額表 台財稅字第11504684700號
const upper = [
  31800, 33300, 34800, 36300, 38200, 40100, 42000, 43900, 45800, 48200, 50600, 53000, 55400, 57800,
  60800, 63800, 66800, 69800, 72800, 76500, 80200, 83900, 87600, 92100, 96600, 101100, 105600,
  110100, 115500, 120900, 126300, 131700, 137100, 142500, 147900, 150000,
];
const healthUpper = [
  156400, 162800, 169200, 175600, 182000, 189500, 197000, 204500, 212000, 219500, 228200, 236900,
  245600, 254300, 263000, 273000, 283000, 293000, 303000, 313000,
];

// 最低的幾級每年會變，上面各級相同
function grades(lowest, employmentCap) {
  const all = [...lowest, ...upper];
  return {
    labor: all.filter((g) => g <= 45800),
    employment: all.filter((g) => g <= employmentCap),
    occupational: all.filter((g) => g <= 72800),
    pension: all,
    health: [...all, ...healthUpper],
  };
}

// 費率以「十萬分之幾」的整數表示，避免小數誤差
const commonRates = {
  employment: 1000, // 就業保險 1%
  health: 5170, // 健保 5.17%
  healthHousehold: 156, // 雇主負擔：本人＋平均眷口數 0.56（×100）
  occupational: 210, // 職災保險：各行業不同，預設用平均費率 0.21%
  wageFund: 25, // 工資墊償基金 0.025%
  pension: 6000, // 勞退雇主提繳 6%
};

export const salaryYears = {
  2027: {
    roc: 116,
    minimumWage: 30900,
    rates: { ...commonRates, labor: 12000 }, // 勞保普通事故 12%
    // 就業保險自 116 年起與勞保分開，上限 50,600（勞保局 116 年保險費分擔金額表備註一）
    grades: grades([30900], 50600),
  },
  2026: {
    roc: 115,
    minimumWage: 29500,
    rates: { ...commonRates, labor: 11500 }, // 勞保普通事故 11.5%
    grades: grades([29500, 30300], 45800),
  },
};
export const currentYear = 2027;

// 115、116 年度的免稅額、扣除額與課稅級距相同
export const incomeTax = {
  exemption: 101000, // 免稅額（每人）
  standardDeduction: 272000, // 扣繳稅額表一律用有配偶的標準扣除額
  salaryDeduction: 227000, // 薪資所得特別扣除額
  bonusThreshold: 90501, // 非每月給付的獎金，單次達此金額才扣 5%
  bonusPercent: 5,
  withholdingFloor: 2000, // 每月應扣稅額不超過 2,000 元免扣
  brackets: [
    [610000, 5],
    [1380000, 12],
    [2770000, 20],
    [5190000, 30],
    [Infinity, 40],
  ],
};
