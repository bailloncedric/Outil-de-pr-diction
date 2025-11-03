import { YearData, Asset } from './types';

export const MONTHS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'
];

export const ASSETS: Asset[] = [
  {
    id: 'bitcoin',
    name: 'Bitcoin',
    symbol: 'BTC',
    image: 'https://cryptologos.cc/logos/bitcoin-btc-logo.svg?v=029',
    currentPrice: 68000.00,
  },
  {
    id: 'ethereum',
    name: 'Ethereum',
    symbol: 'ETH',
    image: 'https://cryptologos.cc/logos/ethereum-eth-logo.svg?v=029',
    currentPrice: 3500.00,
  },
  {
    id: 'gold',
    name: 'Or (Proxy PAXG)',
    symbol: 'XAU/PAXG',
    image: 'https://i.imgur.com/Q1g9c7D.png',
    currentPrice: 2300.00,
  },
  {
    id: 'nasdaq',
    name: 'Nasdaq 100 (Proxy QQQ)',
    symbol: 'NDX/QQQ',
    image: 'https://i.imgur.com/g03iGth.png',
    currentPrice: 18000.00,
  }
];