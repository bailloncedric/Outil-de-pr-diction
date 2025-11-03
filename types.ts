export interface MonthlyData {
  [key: string]: number | null;
}

export interface YearData {
  year: number;
  months: MonthlyData;
}

export interface Asset {
  id: string;
  name: string;
  symbol: string;
  image: string;
  currentPrice?: number;
}

export interface PredictionResult {
  central: number;
  range: [number, number];
  margin: number;
  month: string;
  year: number;
  modelUsed: 'weighted';
  correctionReason?: string;
}

export interface BacktestDetail {
  period: string;
  predictedRange: [number, number];
  predictedCentral: number;
  actual: number;
  hit: boolean;
  directionalHit: boolean;
  centralTargetHit: boolean;
  highTargetHit: boolean;
  lowTargetHit: boolean;
}

export interface BacktestSummary {
  globalScore: number;
  successRate: number;
  directionalSuccessRate: number;
  centralTargetSuccessRate: number;
  highTargetSuccessRate: number;
  lowTargetSuccessRate: number;
  details: BacktestDetail[];
  timesAbove: number;
  timesBelow: number;
}

export interface EquityDataPoint {
  period: string;
  modelReturn: number;
  buyAndHoldReturn: number;
}

export interface ProfitabilitySummary {
  modelCumulativeReturn: number;
  buyAndHoldCumulativeReturn: number;
  winRate: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  averageGain: number;
  averageLoss: number;
  profitFactor: number;
  equityCurve: EquityDataPoint[];
  rrr: number;
}