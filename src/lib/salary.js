import {
  employmentGrades,
  healthGrades,
  incomeTax,
  laborGrades,
  occupationalGrades,
  pensionGrades,
  rates,
} from "../config/salaryRates.js";

// 四捨五入；分子、分母都是整數
const share = (numerator, denominator) => Math.floor((2 * numerator + denominator) / (2 * denominator));

export const gradeFor = (grades, salary) => grades.find((g) => salary <= g) ?? grades[grades.length - 1];

// 勞保與就保分開四捨五入後相加（與勞保局分攤表相同）
export function laborPremium(salary, percent) {
  return (
    share(gradeFor(laborGrades, salary) * rates.labor * percent, 1e7) +
    share(gradeFor(employmentGrades, salary) * rates.employment * percent, 1e7)
  );
}

export function healthEmployee(salary, dependents = 0) {
  const perPerson = share(gradeFor(healthGrades, salary) * rates.health * 30, 1e7);
  return perPerson * (1 + Math.min(dependents, 3));
}

export const healthEmployer = (salary) =>
  share(gradeFor(healthGrades, salary) * rates.health * 60 * rates.healthHousehold, 1e9);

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

// salary：月薪（決定投保級距）；overtime、bonus：當月另外給的，不影響投保級距
// occupationalRate：職災保險費率，單位是十萬分之一（0.21% = 210）
export function calculateSalary({
  salary,
  overtime = 0,
  bonus = 0,
  personalLeaveHours = 0,
  sickLeaveHours = 0,
  healthDependents = 0,
  pensionPercent = 0,
  taxDependents = 0,
  occupationalRate = rates.occupational,
}) {
  const grades = {
    labor: gradeFor(laborGrades, salary),
    employment: gradeFor(employmentGrades, salary),
    health: gradeFor(healthGrades, salary),
    pension: gradeFor(pensionGrades, salary),
    occupational: gradeFor(occupationalGrades, salary),
  };

  // 時薪＝月薪 ÷ 30 ÷ 8；事假不給薪、普通病假給半薪
  const personalLeave = share(salary * personalLeaveHours, 240);
  const sickLeave = share(salary * sickLeaveHours, 480);
  const paid = salary + overtime + bonus - personalLeave - sickLeave;

  const employee = {
    labor: laborPremium(salary, 20),
    health: healthEmployee(salary, healthDependents),
    pension: share(grades.pension * pensionPercent, 100),
  };
  // 加班費以法定時數內免稅計算；獎金屬非每月給付，另外判斷
  const bonusTax =
    bonus >= incomeTax.bonusThreshold ? Math.floor((bonus * incomeTax.bonusPercent) / 100) : 0;
  employee.tax =
    withholdingTax(salary - personalLeave - sickLeave - employee.pension, taxDependents) + bonusTax;
  employee.total = employee.labor + employee.health + employee.pension + employee.tax;

  const employer = {
    labor: laborPremium(salary, 70),
    health: healthEmployer(salary),
    pension: share(grades.pension * rates.pension, 1e5),
    occupational: share(grades.occupational * occupationalRate, 1e5),
    wageFund: share(grades.labor * rates.wageFund, 1e5),
  };
  employer.total =
    employer.labor + employer.health + employer.pension + employer.occupational + employer.wageFund;

  return {
    salary,
    grades,
    personalLeave,
    sickLeave,
    paid,
    employee,
    employer,
    net: paid - employee.total,
    cost: paid + employer.total,
  };
}
