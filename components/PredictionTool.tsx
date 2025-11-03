import React, { useState, useEffect, useMemo } from 'react';
import { YearData, PredictionResult, Asset, BacktestSummary } from '../types';
import { MONTHS } from '../constants';
import { calculateSingleWeightedPrediction } from '../services/analysis';
import PredictionAnalysisChart from './PredictionAnalysisChart';
import PricePredictionChart from './PricePredictionChart';


interface PredictionToolProps {
  predictionData: YearData[];
  asset: Asset;
  backtestResult: BacktestSummary | null;
  isBacktesting: boolean;
  onRunBacktest: () => void;
  onPredictionClear: () => void;
}

const PredictionTool: React.FC<PredictionToolProps> = ({ predictionData, asset, backtestResult, isBacktesting, onRunBacktest, onPredictionClear }) => {
  const [originalPrediction, setOriginalPrediction] = useState<PredictionResult | null>(null);
  const [predictionResult, setPredictionResult] = useState<PredictionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isBiasCorrectionEnabled, setIsBiasCorrectionEnabled] = useState(false);


  const [weightedRatio, setWeightedRatio] = useState(70);
  
  const nextYear = new Date().getFullYear() + 1;
  const [targetMonth, setTargetMonth] = useState<string>(MONTHS[0]);
  const [targetYear, setTargetYear] = useState<number>(nextYear);
  
  // Reset prediction when data or asset changes
  useEffect(() => {
    setOriginalPrediction(null);
    setPredictionResult(null);
    setError(null);
    onPredictionClear();
    setIsBiasCorrectionEnabled(false);
  }, [predictionData, asset, weightedRatio, onPredictionClear]);

  // This effect applies the bias correction whenever the original prediction is made,
  // or when the user toggles the correction switch.
  useEffect(() => {
    if (!originalPrediction) {
      setPredictionResult(null);
      return;
    }

    if (isBiasCorrectionEnabled && backtestResult) {
      const { timesAbove, timesBelow } = backtestResult;
      const totalFailures = timesAbove + timesBelow;

      if (totalFailures > 0) {
        const biasFactor = (timesAbove - timesBelow) / totalFailures;
        const adjustment = biasFactor * originalPrediction.margin;

        const correctedResult: PredictionResult = {
          ...originalPrediction,
          central: originalPrediction.central + adjustment,
          range: [
            originalPrediction.range[0] + adjustment,
            originalPrediction.range[1] + adjustment,
          ],
          correctionReason: `La fourchette a été décalée de ${adjustment.toFixed(2).replace('.',',')}% pour compenser un biais historique (le prix a terminé ${timesAbove} fois au-dessus vs. ${timesBelow} fois en dessous de la fourchette).`
        };
        setPredictionResult(correctedResult);
        return;
      }
    }

    // If correction is disabled or not possible, show the original prediction
    setPredictionResult({...originalPrediction, correctionReason: undefined});

  }, [originalPrediction, isBiasCorrectionEnabled, backtestResult]);


  const calculatePrediction = async () => {
    setIsLoading(true);
    setError(null);
    setOriginalPrediction(null);
    setPredictionResult(null);
    onPredictionClear(); // Reset backtest on new prediction
    setIsBiasCorrectionEnabled(false);
    
    try {
        await new Promise(resolve => setTimeout(resolve, 200)); // UX delay
        const finalResult = calculateSingleWeightedPrediction(predictionData, targetMonth, weightedRatio);
        finalResult.year = targetYear;
        setOriginalPrediction(finalResult);

    } catch (e) {
        console.error(e);
        const errorMessage = e instanceof Error ? e.message : "Une erreur inconnue est survenue.";
        setError(errorMessage);
        setOriginalPrediction(null);
        setPredictionResult(null);
    } finally {
        setIsLoading(false);
    }
  };


  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
      {/* Controls */}
      <div className="md:col-span-1 space-y-4">
        <div>
            <label className="block mb-2 text-sm font-medium text-gray-300">Modèle de Prédiction</label>
            <div className="flex bg-neutral-800 border border-neutral-700 rounded-lg p-1">
                <div className="flex-1 text-center px-2 py-1 rounded-md text-sm bg-cyan-600 text-white font-semibold">
                    <span>Statistique</span>
                </div>
            </div>
        </div>

        {/* --- DYNAMIC CONTROLS SECTION --- */}
        <div className="bg-neutral-800/50 border border-neutral-700/80 rounded-lg p-3 space-y-4">
              <div>
                  <label htmlFor="weighted-ratio" className="block mb-2 text-sm font-medium text-gray-300">Ratio Saisonnalité / Moyenne</label>
                  <input
                    id="weighted-ratio"
                    type="range"
                    min="10"
                    max="90"
                    step="5"
                    value={weightedRatio}
                    onChange={(e) => setWeightedRatio(Number(e.target.value))}
                    className="w-full h-2 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>Moyenne</span>
                      <span className="font-bold text-white">{weightedRatio}% / {100-weightedRatio}%</span>
                      <span>Saisonnalité</span>
                  </div>
              </div>
        </div>
        {/* --- END DYNAMIC CONTROLS --- */}
        
        <div>
            <label htmlFor="target-month" className="block mb-2 text-sm font-medium text-gray-300">Mois Cible</label>
            <select
                id="target-month"
                value={targetMonth}
                onChange={(e) => setTargetMonth(e.target.value)}
                className="bg-neutral-800 border border-neutral-700 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block w-full p-2.5"
            >
                {MONTHS.map(month => (
                    <option key={month} value={month} className="capitalize">{month.charAt(0).toUpperCase() + month.slice(1)}</option>
                ))}
            </select>
        </div>
        <div>
            <label htmlFor="target-year" className="block mb-2 text-sm font-medium text-gray-300">Année Cible</label>
            <input
                type="number"
                id="target-year"
                value={targetYear}
                onChange={(e) => setTargetYear(Number(e.target.value))}
                className="bg-neutral-800 border border-neutral-700 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block w-full p-2.5"
            />
        </div>
        
        <button
            onClick={calculatePrediction}
            disabled={isLoading}
            className="w-full px-5 py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg transition-colors disabled:bg-cyan-800/50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
             {isLoading && (
                 <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 R-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            )}
            <span>{isLoading ? 'Analyse en cours...' : 'Lancer la Prédiction'}</span>
        </button>
      </div>

      {/* Results */}
      <div className="md:col-span-2">
      {isLoading && (
         <div className="flex justify-center items-center h-full min-h-[200px] bg-neutral-800/50 rounded-lg">
            <p className="text-gray-400">Analyse des données saisonnières en cours...</p>
        </div>
      )}
      {!isLoading && error && (
          <div className="flex flex-col justify-center items-center h-full min-h-[200px] bg-red-900/50 rounded-lg p-6 text-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-400 mb-4"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
              <h4 className="text-lg font-semibold text-red-300">Erreur de Prédiction</h4>
              <p className="text-red-400 mt-1 text-sm">{error}</p>
          </div>
      )}
      {!isLoading && !error && predictionResult && (
        <div className="bg-neutral-800/50 rounded-lg p-6 space-y-6">
            {/* Section for numerical prediction */}
            <div>
                <h4 className="text-lg font-bold text-white mb-3">
                    Résultat de la prédiction pour <span className="capitalize">{predictionResult.month} {predictionResult.year}</span>
                    {predictionResult.correctionReason && <span className="ml-2 text-xs font-normal bg-cyan-900 text-cyan-300 px-2 py-0.5 rounded-full">Corrigé</span>}
                </h4>

                {predictionResult.correctionReason && (
                    <div className="mb-4 p-3 bg-cyan-900/50 border border-cyan-800 rounded-lg text-xs text-cyan-300 flex items-start space-x-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0 mt-0.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                        <span>{predictionResult.correctionReason}</span>
                    </div>
                )}


                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                    <div>
                        <p className="text-sm text-gray-400">Prédiction Basse</p>
                        <p className={`text-2xl font-bold ${predictionResult.range[0] >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {predictionResult.range[0].toFixed(2).replace('.', ',')}%
                        </p>
                    </div>
                    <div className="border-2 border-cyan-500 rounded-lg p-3 bg-cyan-500/10">
                        <p className="text-sm text-cyan-300">Prédiction Centrale</p>
                        <p className={`text-3xl font-bold ${predictionResult.central >= 0 ? 'text-cyan-300' : 'text-orange-400'}`}>
                            {predictionResult.central.toFixed(2).replace('.', ',')}%
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-400">Prédiction Haute</p>
                        <p className={`text-2xl font-bold ${predictionResult.range[1] >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {predictionResult.range[1].toFixed(2).replace('.', ',')}%
                        </p>
                    </div>
                </div>
                <div className="text-center mt-4">
                    <div className="text-sm text-gray-400">
                        <p>
                            Fourchette de prédiction : <span className="font-mono text-gray-300">{predictionResult.range[0].toFixed(2).replace('.', ',')}%</span> à <span className="font-mono text-gray-300">{predictionResult.range[1].toFixed(2).replace('.', ',')}%</span>
                        </p>
                        <p>
                            Marge d'incertitude : <span className="font-mono text-gray-300">±{predictionResult.margin.toFixed(2).replace('.', ',')}%*</span>
                        </p>
                    </div>
                </div>

                {asset.currentPrice && (
                    (() => {
                        const currentPrice = asset.currentPrice;
                        const lowPrice = currentPrice * (1 + predictionResult.range[0] / 100);
                        const centralPrice = currentPrice * (1 + predictionResult.central / 100);
                        const highPrice = currentPrice * (1 + predictionResult.range[1] / 100);

                        const risk = currentPrice - lowPrice;
                        const rewardCentral = centralPrice - currentPrice;
                        const rewardHigh = highPrice - currentPrice;

                        const getRrrText = (reward: number, risk: number): string | null => {
                            if (risk <= 0) {
                                return reward > 0 ? 'RRR: ∞' : null;
                            }
                            if (reward <= 0) {
                                return null;
                            }
                            const ratio = reward / risk;
                            return `RRR: ${ratio.toFixed(1)}:1`;
                        };
                        
                        const rrrCentralText = getRrrText(rewardCentral, risk);
                        const rrrHighText = getRrrText(rewardHigh, risk);

                        return (
                            <div className="mt-6 pt-6 border-t border-neutral-700">
                                <h5 className="text-center text-md font-semibold text-gray-200 mb-3">
                                    Objectifs de Prix
                                    <span className="block text-xs text-gray-500 font-normal">
                                        Basé sur un prix actuel de ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </span>
                                </h5>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                                    <div>
                                        <p className="text-sm text-gray-400">Objectif Bas</p>
                                        <p className={`text-xl font-mono ${predictionResult.range[0] >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                            ${lowPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">Risque</p>
                                    </div>
                                    <div className="p-2 bg-cyan-900/40 rounded-lg">
                                        <p className="text-sm text-cyan-300">Objectif Central</p>
                                        <p className={`text-2xl font-mono font-bold ${predictionResult.central >= 0 ? 'text-cyan-300' : 'text-orange-400'}`}>
                                            ${centralPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </p>
                                         {rrrCentralText && (
                                            <p className="text-xs text-cyan-400 mt-1 font-semibold">{rrrCentralText}</p>
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-400">Objectif Haut</p>
                                        <p className={`text-xl font-mono ${predictionResult.range[1] >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                            ${highPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </p>
                                        {rrrHighText && (
                                            <p className="text-xs text-green-400 mt-1 font-semibold">{rrrHighText}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })()
                )}
            </div>

            {/* Backtesting Section */}
            <div className="border-t border-neutral-700 pt-6">
                <h5 className="text-lg font-bold text-white mb-4 text-center">Fiabilité Historique (Backtest)</h5>
                {!backtestResult && (
                    <div className="text-center">
                        <p className="text-sm text-gray-400 mb-4">Évaluez la performance passée du modèle statistique sur cet actif.</p>
                        <button
                            onClick={onRunBacktest}
                            disabled={isBacktesting}
                            className="px-5 py-2.5 bg-neutral-700 hover:bg-neutral-600 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-wait flex items-center justify-center mx-auto space-x-2"
                        >
                            {isBacktesting && (
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            )}
                            <span>{isBacktesting ? 'Calcul en cours...' : 'Lancer le Backtest'}</span>
                        </button>
                    </div>
                )}
                {backtestResult && (
                    <div className="text-center space-y-4">
                        <div className="mb-6 bg-neutral-900/30 py-4 rounded-lg">
                            <p className="text-md text-gray-300 flex items-center justify-center space-x-1.5">
                                <span>Score de Fiabilité Globale</span>
                                <span className="cursor-help" title="Score pondéré: 40% Direction, 30% Fourchette, 20% Objectif Central, 10% Objectif Haut">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                                </span>
                            </p>
                            <p className="text-6xl font-bold text-cyan-400 my-1">{backtestResult.globalScore.toFixed(0)}<span className="text-3xl text-gray-500">/100</span></p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
                            <div className="p-3 bg-neutral-900/50 rounded-lg lg:col-span-3">
                                <p className="text-sm text-gray-400">Taux de réussite (Fourchette)</p>
                                <p className="text-3xl font-bold text-cyan-400 my-1">{backtestResult.successRate.toFixed(1)}%</p>
                                <p className="text-xs text-gray-500">Le réel était dans la fourchette.</p>
                            </div>
                            <div className="p-3 bg-neutral-900/50 rounded-lg lg:col-span-3">
                                <p className="text-sm text-gray-400 flex items-center justify-center space-x-1">
                                    <span>Précision Directionnelle</span>
                                     <span className="cursor-help" title="Le modèle a correctement prédit la direction du mouvement (hausse ou baisse), indépendamment de la magnitude.">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                                    </span>
                                </p>
                                <p className="text-3xl font-bold text-cyan-400 my-1">{backtestResult.directionalSuccessRate.toFixed(1)}%</p>
                                 <p className="text-xs text-gray-500">La direction était correcte.</p>
                            </div>
                             <div className="p-3 bg-neutral-900/50 rounded-lg lg:col-span-2">
                                <p className="text-sm text-gray-400 flex items-center justify-center space-x-1">
                                    <span>Objectif Central Atteint</span>
                                     <span className="cursor-help" title="La performance réelle a atteint ou dépassé la prédiction centrale (ex: prédit +5%, réel +5.5% = succès).">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                                    </span>
                                </p>
                                <p className="text-3xl font-bold text-cyan-400 my-1">{backtestResult.centralTargetSuccessRate.toFixed(1)}%</p>
                                 <p className="text-xs text-gray-500">La prédiction a été atteinte.</p>
                            </div>
                            <div className="p-3 bg-neutral-900/50 rounded-lg lg:col-span-2">
                                <p className="text-sm text-gray-400 flex items-center justify-center space-x-1">
                                    <span>Objectif Haut Atteint</span>
                                     <span className="cursor-help" title="La performance réelle a atteint ou dépassé la prédiction haute de la fourchette.">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                                    </span>
                                </p>
                                <p className="text-3xl font-bold text-cyan-400 my-1">{backtestResult.highTargetSuccessRate.toFixed(1)}%</p>
                                 <p className="text-xs text-gray-500">Le scénario optimiste a été atteint.</p>
                            </div>
                            <div className="p-3 bg-neutral-900/50 rounded-lg lg:col-span-2">
                                <p className="text-sm text-gray-400 flex items-center justify-center space-x-1">
                                    <span>Objectif Bas Atteint</span>
                                     <span className="cursor-help" title="La performance réelle a été égale ou inférieure à la prédiction basse de la fourchette. Un taux élevé indique une sous-estimation du risque.">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                                    </span>
                                </p>
                                <p className="text-3xl font-bold text-orange-400 my-1">{backtestResult.lowTargetSuccessRate.toFixed(1)}%</p>
                                 <p className="text-xs text-gray-500">Le scénario pessimiste a été dépassé.</p>
                            </div>
                        </div>
                        <p className="text-xs text-gray-500 !mt-2">
                           Sur {backtestResult.details.length} simulations, le prix a été <span className="font-semibold text-green-400">{backtestResult.timesAbove} fois supérieur</span> et <span className="font-semibold text-red-400">{backtestResult.timesBelow} fois inférieur</span> à la fourchette.
                        </p>

                        {/* Bias Correction Toggle */}
                        <div className="bg-neutral-900/50 border border-neutral-700/80 rounded-lg p-3 max-w-sm mx-auto">
                           <style>{`
                            .toggle-checkbox:checked {
                                right: 0;
                                border-color: #22d3ee;
                            }
                            .toggle-checkbox:checked + .toggle-label {
                                background-color: #22d3ee;
                            }
                           `}</style>
                           <label className="flex items-center cursor-pointer">
                                <div className="relative">
                                    <input type="checkbox" className="sr-only toggle-checkbox" checked={isBiasCorrectionEnabled} onChange={e => setIsBiasCorrectionEnabled(e.target.checked)} />
                                    <div className="block bg-neutral-700 w-14 h-8 rounded-full toggle-label"></div>
                                    <div className="dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition"></div>
                                </div>
                                <div className="ml-3 text-gray-300 text-sm text-left">
                                    <span className="font-semibold">Correction de Biais</span>
                                    <p className="text-xs text-gray-500">Ajuste la prédiction selon le biais historique.</p>
                                </div>
                           </label>
                        </div>
                        

                        <details className="text-left group pt-2">
                          <summary className="list-none text-xs text-gray-400 cursor-pointer hover:text-white transition-colors flex items-center justify-center">
                              Voir le détail
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-1 transform transition-transform duration-200 group-open:rotate-90"><path d="m9 18 6-6-6-6"/></svg>
                          </summary>
                          <div className="mt-3 max-h-60 overflow-y-auto bg-neutral-900/70 p-3 rounded-lg border border-neutral-700">
                              <table className="w-full text-xs">
                                  <thead>
                                      <tr className="text-gray-400">
                                          <th className="p-1 font-semibold text-left">Période</th>
                                          <th className="p-1 font-semibold text-right">Prédit</th>
                                          <th className="p-1 font-semibold text-right">Réel</th>
                                          <th className="p-1 font-semibold text-center">Résultat</th>
                                      </tr>
                                  </thead>
                                  <tbody>
                                    {backtestResult.details.map((d, i) => (
                                      <tr key={i} className="border-t border-neutral-800">
                                          <td className="p-1.5 text-gray-300 font-mono text-left">{d.period}</td>
                                          <td className="p-1.5 text-gray-400 font-mono text-right">{d.predictedCentral.toFixed(1)}%</td>
                                          <td className={`p-1.5 font-mono font-bold text-right ${d.actual >= 0 ? 'text-green-400' : 'text-red-400'}`}>{d.actual.toFixed(1)}%</td>
                                          <td className="p-1.5 text-center">
                                              {d.hit ? 
                                                <span className="font-bold text-green-400">✓ Succès</span> : 
                                                <span className="text-red-400">✗ Échec</span>
                                              }
                                          </td>
                                      </tr>
                                    ))}
                                  </tbody>
                              </table>
                          </div>
                        </details>
                    </div>
                )}
            </div>

            {/* Visual Analysis Section */}
            <div className="border-t border-neutral-700 pt-6">
                <h4 className="text-lg font-bold text-white mb-4 text-center">Analyse Visuelle</h4>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-center">
                    <div>
                        <h5 className="text-md font-semibold text-gray-200 mb-3 text-center">Prédiction vs. Historique</h5>
                        <PredictionAnalysisChart result={predictionResult} data={predictionData} />
                    </div>
                    {asset.currentPrice && (
                        <div>
                            <h5 className="text-md font-semibold text-gray-200 mb-3 text-center">Projection des Objectifs de Prix</h5>
                            <PricePredictionChart result={predictionResult} asset={asset} />
                        </div>
                    )}
                </div>
            </div>
            
            <p className="text-xs text-gray-500 pt-4 text-center border-t border-neutral-700">* La marge est basée sur la volatilité historique. Ce n'est pas un conseil financier.</p>
        </div>
      )}
       {!isLoading && !error && !predictionResult && (
        <div className="flex flex-col justify-center items-center h-full min-h-[200px] bg-neutral-800/50 rounded-lg p-6 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-neutral-500 mb-4">
                <path d="M15.5 2.5a4.47 4.47 0 0 0-3.5 1.75 4.47 4.47 0 0 0-3.5-1.75 4.5 4.5 0 0 0-1.5 8.5A4.5 4.5 0 0 0 12 22a4.5 4.5 0 0 0 5-3.5 4.5 4.5 0 0 0-1.5-8.5Z" />
                <path d="M12 14.5V18" />
                <path d="M8.5 12.5a4.5 4.5 0 0 1 7 0" />
                <path d="M15.25 10.25a2.5 2.5 0 0 0-5.5 0" />
                <path d="M12 2.5V4" />
            </svg>
            <h4 className="text-lg font-semibold text-gray-300">Prêt à sonder l'avenir ?</h4>
            <p className="text-gray-500 mt-1">Configurez les options et lancez l'analyse pour obtenir une prédiction.</p>
        </div>
      )}
      </div>
    </div>
  );
};

export default PredictionTool;