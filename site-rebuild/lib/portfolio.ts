type NumericLike = number | string | { toString(): string };

export type InvestmentWithQuote = {
  quantity: NumericLike;
  buyPrice: NumericLike;
  livePrice: number;
};

export function calculateInvestmentMetrics(position: InvestmentWithQuote) {
  const quantity = Number(position.quantity);
  const investedAmount = quantity * Number(position.buyPrice);
  const currentValue = quantity * position.livePrice;
  const profitLoss = currentValue - investedAmount;
  const percentageChange = investedAmount === 0 ? 0 : (profitLoss / investedAmount) * 100;

  return {
    investedAmount,
    currentValue,
    profitLoss,
    percentageChange
  };
}
