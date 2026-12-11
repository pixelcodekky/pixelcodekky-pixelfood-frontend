/** Cents → "S$4.50" */
export const formatSGD = (cents: number) => `S$${(cents / 100).toFixed(2)}`;
