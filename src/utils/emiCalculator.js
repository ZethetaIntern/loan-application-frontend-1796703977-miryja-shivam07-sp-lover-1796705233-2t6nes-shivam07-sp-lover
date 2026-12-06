export const INTEREST_RATES = {
  Personal: 10.5,
  Home: 8.5,
  Business: 14.0,
};

export function formatINR(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function calculateLoanSummary(principal, tenureMonths, loanType) {
  const P = Number(principal) || 0;
  const n = Number(tenureMonths) || 12;
  const annualRate = INTEREST_RATES[loanType] || 10.5;
  const r = annualRate / 12 / 100;

  const factor = (1 + r) ** n;
  const emi = P > 0 ? (P * r * factor) / (factor - 1) : 0;
  const totalPayable = emi * n;
  const totalInterest = Math.max(0, totalPayable - P);

  const rawFee = P * 0.01;
  const processingFee = P > 0 ? Math.min(25000, Math.max(2000, rawFee)) : 0;

  return {
    annualRate,
    emi: Math.round(emi),
    totalCostOfBorrowing: Math.round(totalInterest),
    totalPayable: Math.round(totalPayable),
    processingFee: Math.round(processingFee),
  };
}