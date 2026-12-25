/**
 * Universal item economy.
 * Market value is the commodity price; denominationTP is the fixed face value
 * when the same item type is held in the currency purse.
 */
export type ItemCategory = 'currency' | 'mineral' | 'building' | 'food' | 'equipment' | 'utility' | 'misc';

export interface ItemDefinition {
  id: string;
  name: string;
  category: ItemCategory;
  baseMarketValueTP: number;
  denominationTP?: number;
}

export const ITEM_CATALOG: readonly ItemDefinition[] = [
  { id: 'coal', name: 'Coal', category: 'currency', baseMarketValueTP: 1, denominationTP: 1 },
  { id: 'diamond', name: 'Diamond', category: 'currency', baseMarketValueTP: 34, denominationTP: 100 },
  { id: 'copper_ingot', name: 'Copper Ingot', category: 'mineral', baseMarketValueTP: 3 },
  { id: 'iron_ingot', name: 'Iron Ingot', category: 'mineral', baseMarketValueTP: 8 },
  { id: 'gold_ingot', name: 'Gold Ingot', category: 'mineral', baseMarketValueTP: 16 },
  { id: 'lapis_lazuli', name: 'Lapis Lazuli', category: 'mineral', baseMarketValueTP: 5 },
  { id: 'redstone', name: 'Redstone Dust', category: 'mineral', baseMarketValueTP: 4 },
  { id: 'emerald', name: 'Emerald', category: 'mineral', baseMarketValueTP: 22 },
  { id: 'ancient_debris', name: 'Ancient Debris', category: 'mineral', baseMarketValueTP: 55 },
  { id: 'netherite_ingot', name: 'Netherite Ingot', category: 'mineral', baseMarketValueTP: 220 },
  { id: 'raw_iron', name: 'Raw Iron', category: 'mineral', baseMarketValueTP: 6 },
  { id: 'raw_gold', name: 'Raw Gold', category: 'mineral', baseMarketValueTP: 12 },
  { id: 'raw_copper', name: 'Raw Copper', category: 'mineral', baseMarketValueTP: 2 },
  { id: 'oak_log', name: 'Oak Log', category: 'building', baseMarketValueTP: 2 },
  { id: 'stone', name: 'Stone', category: 'building', baseMarketValueTP: 1 },
  { id: 'cobblestone', name: 'Cobblestone', category: 'building', baseMarketValueTP: 1 },
  { id: 'dirt', name: 'Dirt', category: 'building', baseMarketValueTP: 1 },
  { id: 'glass', name: 'Glass', category: 'building', baseMarketValueTP: 2 },
  { id: 'obsidian', name: 'Obsidian', category: 'building', baseMarketValueTP: 7 },
  { id: 'sand', name: 'Sand', category: 'building', baseMarketValueTP: 1 },
  { id: 'wheat', name: 'Wheat', category: 'food', baseMarketValueTP: 2 },
  { id: 'bread', name: 'Bread', category: 'food', baseMarketValueTP: 3 },
  { id: 'cooked_beef', name: 'Cooked Beef', category: 'food', baseMarketValueTP: 5 },
  { id: 'golden_carrot', name: 'Golden Carrot', category: 'food', baseMarketValueTP: 9 },
  { id: 'elytra', name: 'Elytra', category: 'equipment', baseMarketValueTP: 180 },
  { id: 'shulker_box', name: 'Shulker Box', category: 'utility', baseMarketValueTP: 90 },
  { id: 'totem_of_undying', name: 'Totem of Undying', category: 'equipment', baseMarketValueTP: 75 },
  { id: 'enchanted_golden_apple', name: 'Enchanted Golden Apple', category: 'food', baseMarketValueTP: 250 },
  { id: 'book', name: 'Book', category: 'misc', baseMarketValueTP: 3 },
  { id: 'paper', name: 'Paper', category: 'misc', baseMarketValueTP: 1 },
  { id: 'gunpowder', name: 'Gunpowder', category: 'misc', baseMarketValueTP: 6 },
  { id: 'ender_pearl', name: 'Ender Pearl', category: 'misc', baseMarketValueTP: 12 },
  { id: 'blaze_rod', name: 'Blaze Rod', category: 'misc', baseMarketValueTP: 8 }
] as const;

export type ItemId = (typeof ITEM_CATALOG)[number]['id'];
export type ItemInventory = Partial<Record<ItemId, number>>;
export type ItemMarket = Record<ItemId, number>;
export type CurrencyPurse = Partial<Record<'coal' | 'diamond', number>>;

const byId = new Map<string, ItemDefinition>(ITEM_CATALOG.map(item => [item.id, item]));

export function getItemDefinition(itemId: string): ItemDefinition {
  const definition = byId.get(itemId);
  if (!definition) throw new Error(`Unknown item id: ${itemId}. Add it to ITEM_CATALOG with a market value first.`);
  return definition;
}

export function createBaseMarket(): ItemMarket {
  return Object.fromEntries(ITEM_CATALOG.map(item => [item.id, item.baseMarketValueTP])) as ItemMarket;
}

export function validateItemCatalog(): void {
  const ids = new Set<string>();
  for (const item of ITEM_CATALOG) {
    if (ids.has(item.id)) throw new Error(`Duplicate item id: ${item.id}`);
    if (!Number.isFinite(item.baseMarketValueTP) || item.baseMarketValueTP < 0) {
      throw new Error(`Invalid market value for ${item.id}`);
    }
    if (item.denominationTP !== undefined && item.denominationTP <= 0) {
      throw new Error(`Invalid currency denomination for ${item.id}`);
    }
    ids.add(item.id);
  }
}
