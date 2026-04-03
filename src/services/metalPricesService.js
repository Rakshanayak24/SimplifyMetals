// src/services/metalPricesService.js
/**
 * Metal Prices Service
 * Fetches live prices from goldapi.io (free tier).
 * Falls back to realistic mock data if API is unavailable or key is missing.
 *
 * To use live data: set your API key from https://www.goldapi.io/
 */

const GOLDAPI_KEY = 'YOUR API'; // Replace with your key
const BASE_URL = 'https://www.goldapi.io/api';

// INR conversion rate (approximate — ideally fetched from forex API)
const USD_TO_INR = 83.5;

const METAL_SYMBOLS = {
  gold: 'XAU',
  silver: 'XAG',
  platinum: 'XPT',
  palladium: 'XPD',
};

// Troy ounce to grams conversion
const TROY_OZ_TO_GRAM = 31.1035;

/**
 * Generate realistic mock data for a metal
 */
function generateMockData(metalKey) {
  const baseData = {
    gold:      { usd_per_oz: 2340, prev_close: 2318, open: 2325, change_pct: 0.94 },
    silver:    { usd_per_oz: 29.8,  prev_close: 29.2,  open: 29.5,  change_pct: 2.05 },
    platinum:  { usd_per_oz: 975,   prev_close: 960,   open: 968,   change_pct: 1.56 },
    palladium: { usd_per_oz: 1020,  prev_close: 1005,  open: 1010,  change_pct: 1.49 },
  };

  const base = baseData[metalKey];
  // Small random fluctuation to simulate live data
  const jitter = (Math.random() - 0.5) * 0.02;
  const price_usd = base.usd_per_oz * (1 + jitter);

  return {
    metal: metalKey,
    price_usd_per_oz: price_usd,
    price_inr_per_gram: (price_usd / TROY_OZ_TO_GRAM) * USD_TO_INR,
    price_inr_per_10g: ((price_usd / TROY_OZ_TO_GRAM) * USD_TO_INR) * 10,
    prev_close_usd: base.prev_close,
    open_usd: base.open,
    change_pct: base.change_pct + jitter * 100,
    timestamp: new Date().toISOString(),
    source: 'mock',
  };
}

/**
 * Fetch a single metal's price from GoldAPI
 */
async function fetchFromGoldAPI(metalKey) {
  const symbol = METAL_SYMBOLS[metalKey];
  const response = await fetch(`${BASE_URL}/${symbol}/INR`, {
    headers: {
      'x-access-token': GOLDAPI_KEY,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`GoldAPI error: ${response.status}`);
  }

  const data = await response.json();

  return {
    metal: metalKey,
    price_usd_per_oz: data.price,
    price_inr_per_gram: data.price_gram_24k || (data.price / TROY_OZ_TO_GRAM) * USD_TO_INR,
    price_inr_per_10g: (data.price_gram_24k || (data.price / TROY_OZ_TO_GRAM) * USD_TO_INR) * 10,
    prev_close_usd: data.prev_close_price,
    open_usd: data.open_price,
    change_pct: data.ch,
    timestamp: new Date().toISOString(),
    source: 'goldapi',
  };
}

/**
 * Main function to fetch price for a single metal.
 * Falls back to mock if API key not set or call fails.
 */
export async function fetchMetalPrice(metalKey) {
  if (GOLDAPI_KEY === 'YOUR_GOLDAPI_KEY_HERE') {
    // Simulate network delay for realism
    await new Promise((r) => setTimeout(r, 600 + Math.random() * 800));
    return generateMockData(metalKey);
  }

  try {
    return await fetchFromGoldAPI(metalKey);
  } catch (err) {
    console.warn(`[MetalService] Falling back to mock for ${metalKey}:`, err.message);
    return generateMockData(metalKey);
  }
}

/**
 * Fetch all metals — called independently so each has its own loading state.
 */
export const METALS = [
  {
    key: 'gold',
    name: 'Gold',
    purity: '24 Karat',
    symbol: 'Au',
    emoji: '🥇',
    gradientColors: ['#8B6514', '#C8992A', '#F5D97E'],
    accentColor: '#C8992A',
    lightColor: '#F5D97E',
  },
  {
    key: 'silver',
    name: 'Silver',
    purity: '999 Pure',
    symbol: 'Ag',
    emoji: '🥈',
    gradientColors: ['#374151', '#6B7280', '#E5E7EB'],
    accentColor: '#9CA3AF',
    lightColor: '#E5E7EB',
  },
  {
    key: 'platinum',
    name: 'Platinum',
    purity: '950 Fine',
    symbol: 'Pt',
    emoji: '💎',
    gradientColors: ['#0C4A6E', '#0369A1', '#7DD3FC'],
    accentColor: '#38BDF8',
    lightColor: '#BAE6FD',
  },
  {
    key: 'palladium',
    name: 'Palladium',
    purity: '999.5 Pure',
    symbol: 'Pd',
    emoji: '✨',
    gradientColors: ['#4C1D95', '#7C3AED', '#C084FC'],
    accentColor: '#A855F7',
    lightColor: '#E9D5FF',
  },
];
