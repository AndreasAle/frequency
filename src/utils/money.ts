/** All money is integer cents. */
export const formatMoney = (cents: number): string =>
  '$' + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const formatMoneyShort = (cents: number): string => '$' + Math.round(cents / 100).toLocaleString('en-US')
