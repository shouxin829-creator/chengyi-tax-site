import {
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
  const g = gradeFor(laborGrades, salary);
  return share(g * rates.labor * percent, 1e7) + share(g * rates.employment * percent, 1e7);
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

export function calculateSalary({ salary, healthDependents = 0, pensionPercent = 0, taxDependents = 0 }) {
  const pensionGrade = gradeFor(pensionGrades, salary);
  const employee = {
    labor: laborPremium(salary, 20),
    health: healthEmployee(salary, healthDependents),
    pension: share(pensionGrade * pensionPercent, 100),
  };
  employee.tax = withholdingTax(salary - employee.pension, taxDependents);
  employee.total = employee.labor + employee.health + employee.pension + employee.tax;

  const employer = {
    labor: laborPremium(salary, 70),
    health: healthEmployer(salary),
    pension: share(pensionGrade * rates.pension, 1e5),
    occupational: share(gradeFor(occupationalGrades, salary) * rates.occupational, 1e5),
    wageFund: share(gradeFor(laborGrades, salary) * rates.wageFund, 1e5),
  };
  employer.total = employer.labor + employer.health + employer.pension + employer.occupational + employer.wageFund;

  return { salary, employee, employer, net: salary - employee.total, cost: salary + employer.total };
}
