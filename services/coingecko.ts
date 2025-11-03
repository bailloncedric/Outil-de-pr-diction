import { YearData } from '../types';
import { STATIC_HISTORICAL_DATA } from './staticData';
import { ASSETS } from '../constants';

/**
 * Checks if an asset has historical data available.
 * @param assetId The internal ID of the asset.
 * @returns True if the asset is supported, false otherwise.
 */
export const isFetchable = (assetId: string): boolean => {
    // We can "fetch" prices and data for assets that have static data.
    return assetId in STATIC_HISTORICAL_DATA;
};

/**
 * "Fetches" the current price for a given asset from our constants.
 * In a real-world scenario, this would be an API call. Here, it uses a fallback price.
 * @param assetId The internal ID of the asset (e.g., 'bitcoin').
 * @returns A promise that resolves to the current price in USD.
 */
export const fetchCurrentPrice = async (assetId: string): Promise<number> => {
  // Simulate network delay for better UX
  await new Promise(resolve => setTimeout(resolve, 300));

  const asset = ASSETS.find(a => a.id === assetId);
  if (asset && asset.currentPrice) {
    // Return a slightly randomized price to simulate real-time changes
    const randomFactor = 1 + (Math.random() - 0.5) / 100; // +/- 0.5%
    return asset.currentPrice * randomFactor;
  }
  
  if (!isFetchable(assetId)) {
      throw new Error("La récupération automatique du prix n'est pas prise en charge pour cet actif.");
  }

  // Fallback if price is not in constants
  throw new Error("Prix actuel non disponible pour cet actif.");
};


/**
 * "Fetches" and processes historical data for a given asset from a static source.
 * This function replaces the live API call to avoid authentication issues.
 * @param assetId The internal ID of the asset.
 * @returns A promise that resolves to an array of YearData.
 */
export const fetchAndProcessHistoricalData = async (assetId:string): Promise<YearData[]> => {
    // Simulate network delay to mimic a real API call
    await new Promise(resolve => setTimeout(resolve, 800));

    if (isFetchable(assetId)) {
        // Return a deep copy to prevent mutations from affecting the source data
        return JSON.parse(JSON.stringify(STATIC_HISTORICAL_DATA[assetId]));
    }
    
    if (assetId.startsWith('custom-')) {
        // For custom assets, return empty data so the user can fill it.
        // The UI will show the table but it will be empty.
        return [];
    }

    throw new Error("L'historique des données n'est pas disponible pour cet actif.");
}
