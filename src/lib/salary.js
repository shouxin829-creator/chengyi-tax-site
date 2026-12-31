import { currentYear, incomeTax, salaryYears } from "../config/salaryRates.js";

// 四捨五入；分子、分母都是整數
const share = (numerator, denominator) => Math.floor((2 * numerator + denominator) / (2 * denominator));

export const gradeFor = (grades, salary) => grades.find((g) => salary <= g) ?? grades[grades.length - 1];

// 勞保、就保分開四捨五入（與勞保局分擔表相同）
export function laborParts(salary, percent, year = currentYear) {
  const { rates, grades } = salaryYears[year];
  return {
    labor: share(gradeFor(grades.labor, salary) * rates.labor * percent, 1e7),
    employment: share(gradeFor(grades.employment, salary) * rates.employment * percent, 1e7),
  };
}

export function healthEmployee(salary, dependents = 0, year = currentYear) {
  const { rates, grades } = salaryYears[year];
  const perPerson = share(gradeFor(grades.health, salary) * rates.health * 30, 1e7);
  return perPerson * (1 + Math.min(dependents, 3));
}

export function healthEmployer(salary, year = currentYear) {
  const { rates, grades } = salaryYears[year];
  return share(gradeFor(grades.health, salary) * rates.health * 60 * rates.healthHousehold, 1e9);
}

// 薪資所得扣繳稅額表：以 500 元為一級、用該級下限推估全年所得
export function withholdingTax(taxable, dependents = 0) {
  const floor = Math.floor((Math.max(taxable, 1) - 1) / 500) * 500;
  const { exemption, standardDeduction, salaryDeduction, withholdingFloor, brackets } = incomeTax;
  const net = floor * 12 - exemption * (1 + dependents) - standardDeduction - salaryDeduction;
  if (net <= 0) return 0;
  let tax = 0;
  let lower = 0;
  for (const [upper, rate] of brackets) {
    if (net > lower) tax += ((Math.min(net, upper) - lower) * rate) / 100;
    lower = upper;
  }
  const monthly = Math.floor(tax / 120) * 10;
  return monthly <= withholdingFloor ? 0 : monthly;
}

const sum = (o) => Object.values(o).reduce((total, v) => total + v, 0);

// base 本薪、allowance 固定津貼；overtime、bonus 是當月另外給的，不影響投保級距
// occupationalRate：職災保險費率，單位是十萬分之一（0.21% = 210）
export function calculateSalary({
  year = currentYear,
  base,
  allowance = 0,
  allowanceInsured = true,
  overtime = 0,
  bonus = 0,
  personalLeaveHours = 0,
  sickLeaveHours = 0,
  healthDependents = 0,
  pensionPercent = 0,
  taxDependents = 0,
  occupationalRate,
  otherDeduction = 0,
  otherCost = 0,
}) {
  const { rates, grades: table } = salaryYears[year];
  const monthly = base + allowance;
  const insured = allowanceInsured ? monthly : base;
  const grades = Object.fromEntries(Object.entries(table).map(([k, list]) => [k, gradeFor(list, insured)]));

  // 時薪＝月工資 ÷ 30 ÷ 8；事假不給薪、普通病假給半薪
  const personalLeave = share(monthly * personalLeaveHours, 240);
  const sickLeave = share(monthly * sickLeaveHours, 480);
  const gross = monthly + overtime + bonus;
  const paid = gross - personalLeave - sickLeave;

  const pension = share(grades.pension * pensionPercent, 100);
  // 加班費以法定時數內免稅計算；獎金屬非每月給付，另外判斷
  const bonusTax =
    bonus >= incomeTax.bonusThreshold ? Math.floor((bonus * incomeTax.bonusPercent) / 100) : 0;
  const employee = {
    ...laborParts(insured, 20, year),
    health: healthEmployee(insured, healthDependents, year),
    pension,
    tax: withholdingTax(monthly - personalLeave - sickLeave - pension, taxDependents) + bonusTax,
    other: otherDeduction,
  };
  const employer = {
    ...laborParts(insured, 70, year),
    occupational: share(grades.occupational * (occupationalRate ?? rates.occupational), 1e5),
    wageFund: share(grades.labor * rates.wageFund, 1e5),
    health: healthEmployer(insured, year),
    pension: share(grades.pension * rates.pension, 1e5),
    other: otherCost,
  };

  return {
    monthly,
    insured,
    grades,
    dailyWage: share(monthly, 30),
    hourlyWage: share(monthly, 240),
    personalLeave,
    sickLeave,
    gross,
    paid,
    employee,
    employer,
    deductions: sum(employee),
    net: paid - sum(employee),
    cost: paid + sum(employer),
    yearlyCost: (monthly + sum(employer)) * 12,
  };
}
