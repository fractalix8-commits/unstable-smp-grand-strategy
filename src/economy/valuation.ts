import { getItemDefinition, type CurrencyPurse, type ItemInventory, type ItemMarket } from './catalog';

export function valueGoods(inventory: ItemInventory, market: ItemMarket): number {
  return Object.entries(inventory).reduce((total, [itemId, quantity]) => {
    if (quantity === undefined || quantity === 0) return total;
    if (!Number.isSafeInteger(quantity) || quantity < 0) throw new Error(`Invalid goods quantity for ${itemId}`);
    getItemDefinition(itemId);
    const price = market[itemId as keyof ItemMarket];
    if (!Number.isFinite(price) || price < 0) throw new Error(`Missing or invalid market quote for ${itemId}`);
    return total + quantity * price;
  }, 0);
}

/** Currency purchasing power uses fixed face value, never the commodity quote. */
export function valueCurrency(purse: CurrencyPurse): number {
  return Object.entries(purse).reduce((total, [itemId, quantity]) => {
    if (quantity === undefined || quantity === 0) return total;
    if (!Number.isSafeInteger(quantity) || quantity < 0) throw new Error(`Invalid currency quantity for ${itemId}`);
    const denomination = getItemDefinition(itemId).denominationTP;
    if (denomination === undefined) throw new Error(`${itemId} is not a currency denomination`);
    return total + quantity * denomination;
  }, 0);
}

/** Net worth combines market-valued goods with face-valued currency. */
export function calculateNetWorthTP(goods: ItemInventory, purse: CurrencyPurse, market: ItemMarket): number {
  return valueGoods(goods, market) + valueCurrency(purse);
}

/** Spend TP and return change as the largest supported denominations. */
export function transferCurrency(
  purse: CurrencyPurse,
  amountTP: number
): { purse: CurrencyPurse; remainingBalanceTP: number } {
  if (!Number.isSafeInteger(amountTP) || amountTP < 0) throw new Error('Currency transfer must be a non-negative whole number of TP');
  const balance = valueCurrency(purse);
  if (balance < amountTP) throw new Error('Insufficient currency');
  const remainingBalanceTP = balance - amountTP;
  const diamonds = Math.floor(remainingBalanceTP / 100);
  const coal = remainingBalanceTP % 100;
  return { purse: { diamond: diamonds, coal }, remainingBalanceTP };
}
