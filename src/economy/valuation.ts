import { getItemDefinition, type CurrencyPurse, type ItemInventory, type ItemMarket } from './catalog';

export function valueGoods(inventory: ItemInventory, market: ItemMarket): number {
  return Object.entries(inventory).reduce((total, [itemId, quantity]) => {
    if (!quantity || quantity <= 0) return total;
    const definition = getItemDefinition(itemId);
    const price = market[itemId as keyof ItemMarket];
    if (!Number.isFinite(price) || price < 0) throw new Error(`Missing or invalid market quote for ${itemId}`);
    return total + quantity * price;
  }, 0);
}

/** Currency purchasing power uses fixed face value, never the commodity quote. */
export function valueCurrency(purse: CurrencyPurse): number {
  return Object.entries(purse).reduce((total, [itemId, quantity]) => {
    if (!quantity || quantity <= 0) return total;
    const denomination = getItemDefinition(itemId).denominationTP;
    if (denomination === undefined) throw new Error(`${itemId} is not a currency denomination`);
    return total + quantity * denomination;
  }, 0);
}

/** Total net worth keeps spendable currency separate from goods valued at market. */
export function calculateNetWorthTP(
  goods: ItemInventory,
  purse: CurrencyPurse,
  market: ItemMarket
): number {
  return valueGoods(goods, market) + valueCurrency(purse);
}

export function transferCurrency(
  purse: CurrencyPurse,
  amountTP: number
): { purse: CurrencyPurse; changeTP: number } {
  if (!Number.isSafeInteger(amountTP) || amountTP < 0) throw new Error('Currency transfer must be a non-negative whole number of TP');
  let remaining = amountTP;
  const next = { ...purse };
  const diamonds = Math.min(next.diamond ?? 0, Math.floor(remaining / 100));
  next.diamond = (next.diamond ?? 0) - diamonds;
  remaining -= diamonds * 100;
  const coal = Math.min(next.coal ?? 0, remaining);
  next.coal = (next.coal ?? 0) - coal;
  remaining -= coal;
  if (remaining > 0) throw new Error('Insufficient currency');
  return { purse: next, changeTP: amountTP };
}
