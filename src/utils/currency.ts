// Devise du site (marché tunisien) : Dinar tunisien.
export function formatCurrency(amount: number): string {
  return `${amount.toFixed(2)} DT`;
}
