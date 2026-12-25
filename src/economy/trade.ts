import { getItemDefinition, type CurrencyPurse, type ItemId, type ItemInventory, type ItemMarket } from './catalog';
import { transferCurrency, valueCurrency } from './valuation';

export interface EconomicAccount {
  goods: ItemInventory;
  currency: CurrencyPurse;
}

export interface TradeRequest {
  itemId: ItemId;
  quantity: number;
}

export interface TradeResult {
  buyer: EconomicAccount;
  seller: EconomicAccount;
  totalTP: number;
  itemId: ItemId;
  quantity: number;
}

function purseFromTP(balanceTP: number): CurrencyPurse {
  if (!Number.isSafeInteger(balanceTP) || balanceTP < 0) throw new Error('Invalid TP balance');
  return { diamond: Math.floor(balanceTP / 100), coal: balanceTP % 100 };
}

/** Executes a goods-for-currency trade at the current market quote, with exact change. */
export function executeTrade(
  buyer: EconomicAccount,
  seller: EconomicAccount,
  request: TradeRequest,
  market: ItemMarket
): TradeResult {
  const definition = getItemDefinition(request.itemId);
  if (!Number.isSafeInteger(request.quantity) || request.quantity <= 0) {
    throw new Error('Trade quantity must be a positive whole number');
  }
  const available = seller.goods[request.itemId] ?? 0;
  if (available < request.quantity) throw new Error('Seller has insufficient goods');
  const unitPriceTP = market[request.itemId];
  if (!Number.isSafeInteger(unitPriceTP) || unitPriceTP < 0) {
    throw new Error(`Invalid market quote for ${definition.id}`);
  }
  const totalTP = unitPriceTP * request.quantity;
  if (!Number.isSafeInteger(totalTP)) throw new Error('Trade total exceeds supported TP precision');

  const buyerPayment = transferCurrency(buyer.currency, totalTP);
  const sellerBalance = valueCurrency(seller.currency) + totalTP;
  const buyerGoods = { ...buyer.goods, [request.itemId]: (buyer.goods[request.itemId] ?? 0) + request.quantity };
  const sellerGoods = { ...seller.goods, [request.itemId]: available - request.quantity };

  return {
    buyer: { goods: buyerGoods, currency: buyerPayment.purse },
    seller: { goods: sellerGoods, currency: purseFromTP(sellerBalance) },
    totalTP,
    itemId: request.itemId,
    quantity: request.quantity
  };
}
