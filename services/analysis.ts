import { YearData, PredictionResult, BacktestDetail, BacktestSummary, ProfitabilitySummary, EquityDataPoint } from '../types';
import { MONTHS } from '../constants';

// This function was originally inside PredictionTool.tsx
export const calculateSingleWeightedPrediction = (data: YearData[], month: string, ratio: number): PredictionResult => {
    // 1. Calculate monthly average (specific to the target month)
    const monthlyValues = data
      .map(d => d.months[month])
      .filter((v): v is number => v !== null && v !== undefined);
    
    const monthlyAverage = monthlyValues.length > 0 
      ? monthlyValues.reduce((sum, val) => sum + val, 0) / monthlyValues.length
      : 0;

    // 2. Calculate annual mean (average of all months in the dataset)
    const allValues = data.flatMap(d => Object.values(d.months))
      .filter((v): v is number => v !== null && v !== undefined);
      
    const annualMean = allValues.length > 0
      ? allValues.reduce((sum, val) => sum + val, 0) / allValues.length
      : 0;

    // Edge case: no data at all
    if (allValues.length === 0) {
      return { central: 0, range: [0, 0], margin: 0, month: month, year: 0, modelUsed: 'weighted' };
    }

    // Edge case: no data for the specific month. In this case, use the annual mean entirely.
    if (monthlyValues.length === 0) {
      const margin = Math.abs(annualMean * 0.2);
      return { central: annualMean, range: [annualMean - margin, annualMean + margin], margin, month, year: 0, modelUsed: 'weighted' };
    }

    // 3. Apply weighting.
    const monthlyWeight = ratio / 100;
    const central = (monthlyAverage * monthlyWeight) + (annualMean * (1 - monthlyWeight));
    
    // 4. Calculate range based on standard deviation for the month
    const stdDev = monthlyValues.length > 0 ? Math.sqrt(
      monthlyValues.map(x => Math.pow(x - monthlyAverage, 2)).reduce((a, b) => a + b) / monthlyValues.length
    ) : 0;
    const margin = stdDev > 0 ? stdDev : Math.abs(central * 0.2);

    const range: [number, number] = [central - margin, central + margin];
    
    return {
      central,
      range,
      margin,
      month: month,
      year: 0, // Year is irrelevant for the core calculation
      modelUsed: 'weighted'
    };
};


export const runBacktest = (predictionData: YearData[]): BacktestSummary => {
    const details: BacktestDetail[] = [];
    const sortedData = [...predictionData].sort((a,b) => a.year - b.year);
    
    let timesAbove = 0;
    let timesBelow = 0;

    for(const yearData of sortedData) {
        for (const month of MONTHS) {
            const actual = yearData.months[month];
            if (actual === null || actual === undefined) continue;

            const pastData = sortedData.filter(d => d.year < yearData.year);
            if (pastData.length === 0) continue; // Not enough data to predict

            const prediction = calculateSingleWeightedPrediction(pastData, month, 70);

            const hit = actual >= prediction.range[0] && actual <= prediction.range[1];
            const directionalHit = (Math.sign(actual) === Math.sign(prediction.central)) || (prediction.central === 0 && actual === 0);
            
            let centralTargetHit = false;
            if (prediction.central > 0) {
              centralTargetHit = actual >= prediction.central;
            } else if (prediction.central < 0) {
              centralTargetHit = actual <= prediction.central;
            } else { // prediction.central is 0
              centralTargetHit = actual === 0;
            }

            const highTargetHit = actual >= prediction.range[1];
            const lowTargetHit = actual <= prediction.range[0];

            if (!hit) {
              if (actual > prediction.range[1]) {
                timesAbove++;
              } else if (actual < prediction.range[0]) {
                timesBelow++;
              }
            }

            details.push({
                period: `${month.slice(0,3)}. ${yearData.year}`,
                predictedRange: prediction.range,
                predictedCentral: prediction.central,
                actual,
                hit,
                directionalHit,
                centralTargetHit,
                highTargetHit,
                lowTargetHit,
            });
        }
    }
    
    const totalHits = details.filter(d => d.hit).length;
    const totalDirectionalHits = details.filter(d => d.directionalHit).length;
    const totalCentralTargetHits = details.filter(d => d.centralTargetHit).length;
    const totalHighTargetHits = details.filter(d => d.highTargetHit).length;
    const totalLowTargetHits = details.filter(d => d.lowTargetHit).length;

    const successRate = details.length > 0 ? (totalHits / details.length) * 100 : 0;
    const directionalSuccessRate = details.length > 0 ? (totalDirectionalHits / details.length) * 100 : 0;
    const centralTargetSuccessRate = details.length > 0 ? (totalCentralTargetHits / details.length) * 100 : 0;
    const highTargetSuccessRate = details.length > 0 ? (totalHighTargetHits / details.length) * 100 : 0;
    const lowTargetSuccessRate = details.length > 0 ? (totalLowTargetHits / details.length) * 100 : 0;
    
    const globalScore = (directionalSuccessRate * 0.4) + (successRate * 0.3) + (centralTargetSuccessRate * 0.2) + (highTargetSuccessRate * 0.1);

    return { globalScore, successRate, directionalSuccessRate, centralTargetSuccessRate, highTargetSuccessRate, lowTargetSuccessRate, details: details.reverse(), timesAbove, timesBelow };
};


export const calculateProfitability = (details: BacktestDetail[]): ProfitabilitySummary => {
    let modelEquity = 100;
    let buyAndHoldEquity = 100;
    let winningTrades = 0;
    let losingTrades = 0;
    let totalGain = 0;
    let totalLoss = 0;
    
    const equityCurve: EquityDataPoint[] = [];
    
    const monthMap: { [key: string]: number } = MONTHS.reduce((acc, month, index) => {
        acc[month.slice(0, 3)] = index;
        return acc;
    }, {} as { [key: string]: number });
    
    const sortedDetails = [...details].sort((a, b) => {
        const [aMonthStr, aYearStr] = a.period.split('. ');
        const [bMonthStr, bYearStr] = b.period.split('. ');
        const aYear = parseInt(aYearStr);
        const bYear = parseInt(bYearStr);
        if (aYear !== bYear) return aYear - bYear;
        return monthMap[aMonthStr] - monthMap[bMonthStr];
    });

    for (const trade of sortedDetails) {
        let tradeReturn = 0;
        
        // Simple strategy: trade if prediction is not zero, with a small threshold.
        const tradeThreshold = 0.5; // Only trade if prediction is > 0.5% or < -0.5%
        if (Math.abs(trade.predictedCentral) > tradeThreshold) {
            // Long if prediction > 0, Short if prediction < 0
            tradeReturn = trade.predictedCentral > 0 ? trade.actual / 100 : -trade.actual / 100;
        }

        if (Math.abs(trade.predictedCentral) > tradeThreshold) {
            if (tradeReturn > 0) {
                winningTrades++;
                totalGain += tradeReturn;
            } else if (tradeReturn < 0) { // Don't count 0% as a loss
                losingTrades++;
                totalLoss += Math.abs(tradeReturn);
            }
        }
        
        modelEquity *= (1 + tradeReturn);
        buyAndHoldEquity *= (1 + trade.actual / 100);
        
        equityCurve.push({
            period: trade.period,
            modelReturn: (modelEquity / 100 - 1) * 100,
            buyAndHoldReturn: (buyAndHoldEquity / 100 - 1) * 100
        });
    }

    const totalTrades = winningTrades + losingTrades;
    const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;
    const averageGain = winningTrades > 0 ? (totalGain / winningTrades) * 100 : 0;
    const averageLoss = losingTrades > 0 ? (totalLoss / losingTrades) * 100 : 0;
    const profitFactor = totalLoss > 0 ? totalGain / totalLoss : winningTrades > 0 ? Infinity : 1;
    const rrr = averageLoss > 0 ? averageGain / averageLoss : winningTrades > 0 ? Infinity : 1;

    return {
        modelCumulativeReturn: (modelEquity / 100 - 1) * 100,
        buyAndHoldCumulativeReturn: (buyAndHoldEquity / 100 - 1) * 100,
        winRate,
        totalTrades,
        winningTrades,
        losingTrades,
        averageGain,
        averageLoss,
        profitFactor,
        equityCurve,
        rrr
    };
};
