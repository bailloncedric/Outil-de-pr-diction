import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { YearData, MonthlyData, Asset, BacktestSummary } from './types';
import { MONTHS, ASSETS as DEFAULT_ASSETS } from './constants';
import useLocalStorage from './hooks/useLocalStorage';
import { runBacktest as performBacktest } from './services/analysis';


import Header from './components/Header';
import AssetManager from './components/AssetManager';
import SeasonalTable from './components/SeasonalTable';
import Controls from './components/Controls';
import PredictionTool from './components/PredictionTool';
import MonthlyAverageChart from './components/MonthlyAverageChart';
import YearlyPerformanceChart from './components/YearlyPerformanceChart';
import ProfitabilityAnalysis from './components/ProfitabilityAnalysis';
import { fetchCurrentPrice, fetchAndProcessHistoricalData } from './services/coingecko';
import GuideModal from './components/GuideModal';

interface AppState {
  assets: Asset[];
  seasonalData: { [assetId: string]: YearData[] };
  selectedAssetId: string;
}

type ActiveTab = 'dashboard' | 'data' | 'prediction' | 'profitability';

const TabButton: React.FC<{ name: ActiveTab, activeTab: ActiveTab, setActiveTab: (tab: ActiveTab) => void, children: React.ReactNode }> = ({ name, activeTab, setActiveTab, children }) => (
    <button
        onClick={() => setActiveTab(name)}
        className={`px-4 py-2 text-sm font-medium transition-colors rounded-t-lg
            ${activeTab === name
                ? 'bg-[#161B22] border-neutral-800 border-t border-l border-r text-white'
                : 'text-gray-400 hover:text-white hover:bg-neutral-800/50'
            }`}
    >
        {children}
    </button>
);

interface MainContentProps {
  isHistoryLoading: boolean;
  historyError: string | null;
  selectedAsset: Asset;
  activeTab: ActiveTab;
  yearRange: [number, number];
  monthlyAverages: { [key: string]: number };
  yearlyPerformance: { year: number; total: number }[];
  currentAssetData: YearData[];
  onDataUpdate: (year: number, month: string, value: number | null) => void;
  filteredData: YearData[];
  backtestResult: BacktestSummary | null;
  isBacktesting: boolean;
  onRunBacktest: () => void;
  onPredictionClear: () => void;
  onAddYear: () => void;
}

const MainContent: React.FC<MainContentProps> = ({
  isHistoryLoading,
  historyError,
  selectedAsset,
  activeTab,
  yearRange,
  monthlyAverages,
  yearlyPerformance,
  currentAssetData,
  onDataUpdate,
  filteredData,
  backtestResult,
  isBacktesting,
  onRunBacktest,
  onPredictionClear,
  onAddYear,
}) => {
    if (isHistoryLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-96 bg-[#161B22] rounded-lg border border-neutral-800">
                <svg className="animate-spin h-10 w-10 text-cyan-400 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="text-lg font-semibold text-gray-300">Chargement des données historiques pour {selectedAsset.name}...</p>
                <p className="text-sm text-gray-500">Cela peut prendre quelques secondes.</p>
            </div>
        );
    }
    if (historyError) {
        return (
            <div className="flex flex-col items-center justify-center h-96 bg-red-900/20 rounded-lg border border-red-800 text-center p-4">
                 <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-400 mb-4"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                <h4 className="text-lg font-semibold text-red-300">Erreur de chargement des données</h4>
                <p className="text-red-400 mt-1 text-sm">{historyError}</p>
                <p className="text-xs text-gray-500 mt-2">Cet actif n'est peut-être pas pris en charge ou l'API est temporairement indisponible.</p>
            </div>
        )
    }

    return (
        <>
            {/* Dashboard Tab */}
            <div className={activeTab === 'dashboard' ? 'block' : 'hidden'}>
                <div className="bg-[#161B22] p-4 sm:p-6 rounded-b-lg rounded-tr-lg border border-t-0 border-neutral-800">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-neutral-900/50 p-4 sm:p-6 rounded-lg border border-neutral-800">
                            <h2 className="text-lg font-semibold mb-4">Moyennes Mensuelles ({yearRange[0]} - {yearRange[1]})</h2>
                            <MonthlyAverageChart data={monthlyAverages} />
                        </div>
                        <div className="bg-neutral-900/50 p-4 sm:p-6 rounded-lg border border-neutral-800">
                            <h2 className="text-lg font-semibold mb-4">Performance Annuelle ({yearRange[0]} - {yearRange[1]})</h2>
                            <YearlyPerformanceChart data={yearlyPerformance} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Data Tab */}
            <div className={activeTab === 'data' ? 'block' : 'hidden'}>
                <div className="bg-[#161B22] p-4 sm:p-6 rounded-b-lg rounded-tr-lg border border-t-0 border-neutral-800">
                    <SeasonalTable
                        data={currentAssetData}
                        monthlyAverages={monthlyAverages}
                        onDataUpdate={onDataUpdate}
                        yearRange={yearRange}
                        onAddYear={onAddYear}
                    />
                </div>
            </div>

            {/* Prediction Tab */}
            <div className={activeTab === 'prediction' ? 'block' : 'hidden'}>
                <div className="bg-[#161B22] p-4 sm:p-6 rounded-b-lg rounded-tr-lg border border-t-0 border-neutral-800 mb-6">
                    <PredictionTool
                        predictionData={filteredData}
                        asset={selectedAsset}
                        backtestResult={backtestResult}
                        isBacktesting={isBacktesting}
                        onRunBacktest={onRunBacktest}
                        onPredictionClear={onPredictionClear}
                    />
                </div>
                <div className="bg-[#161B22] p-4 sm:p-6 rounded-lg border border-neutral-800 text-gray-400 text-sm">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-400"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"></path><path d="m9 12 2 2 4-4"></path></svg>
                      <span>Comment fonctionne la prédiction ?</span>
                    </h3>
                    <div className="space-y-4 pl-7">
                        <div>
                            <h4 className="font-semibold text-gray-200">Prédiction Centrale</h4>
                            <p>La valeur centrale est une <strong className="text-cyan-400">moyenne pondérée</strong>. Elle combine deux facteurs : <br/>
                              - <strong className="text-white">70%</strong> de la performance moyenne historique du mois sélectionné.<br/>
                              - <strong className="text-white">30%</strong> de la performance moyenne annuelle globale (un "retour à la moyenne").<br/>
                              Ce mélange vise à capturer à la fois la <strong className="text-cyan-400">tendance saisonnière</strong> spécifique et le <strong className="text-cyan-400">comportement général</strong> de l'actif.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold text-gray-200">Fourchette de Prédiction & Marge d'incertitude</h4>
                            <p>La fourchette est déterminée par la <strong className="text-cyan-400">volatilité historique</strong> du mois, mesurée par son <strong className="text-cyan-400">écart-type</strong>. Un écart-type élevé signifie que les performances passées pour ce mois ont été très dispersées, ce qui entraîne une fourchette de prédiction plus large pour refléter cette plus grande incertitude.</p>
                        </div>
                        <details className="pt-4 border-t border-neutral-700/80 group">
                            <summary className="list-none flex items-center font-semibold text-gray-200 cursor-pointer hover:text-white transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 transform transition-transform duration-200 group-open:rotate-90 flex-shrink-0"><path d="m9 18 6-6-6-6"/></svg>
                                <span>Pourquoi un ratio de 70/30 ? (Explication détaillée)</span>
                            </summary>
                            <div className="mt-3 ml-2 pl-4 border-l border-neutral-700 space-y-3 text-gray-400">
                                <p>
                                    Le choix du ratio 70/30 est un équilibre délibéré entre deux forces qui influencent la performance d'un actif : la <strong className="text-cyan-400">tendance saisonnière spécifique</strong> et le <strong className="text-cyan-400">comportement général à long terme</strong>.
                                </p>
                                <div>
                                    <h5 className="font-semibold text-gray-300">70% - Tendance Saisonnière (La Spécificité du Mois)</h5>
                                    <p className="text-xs mt-1">
                                        C'est la performance moyenne historique <em>uniquement</em> pour le mois que vous analysez. En lui donnant le poids majoritaire, nous faisons principalement confiance à la répétition des schémas saisonniers, qui est l'indicateur le plus pertinent.
                                    </p>
                                </div>
                                 <div>
                                    <h5 className="font-semibold text-gray-300">30% - Retour à la Moyenne (Le Comportement Général)</h5>
                                    <p className="text-xs mt-1">
                                        C'est la performance moyenne de l'actif sur <em>tous</em> les mois. Cela agit comme un <strong className="text-white">garde-fou</strong> : il lisse les anomalies passées, ancre la prédiction dans la réalité globale de l'actif et rend le modèle plus robuste, surtout avec peu de données.
                                    </p>
                                </div>
                                <blockquote className="text-xs italic text-gray-500 pt-2 border-t border-neutral-800/50">
                                    <strong>Analogie de la météo :</strong> Pour prédire la température d'un 15 juillet, vous regarderiez d'abord la moyenne des 15 derniers mois de juillet (70%), mais vous garderiez en tête la température moyenne annuelle de la ville (30%) pour éviter des prédictions extrêmes basées sur une seule anomalie.
                                </blockquote>
                            </div>
                        </details>
                    </div>
                    <p className="text-xs text-gray-500 pt-4 mt-4 border-t border-neutral-700 text-center">Cette analyse est purement statistique et basée sur les données historiques fournies. Elle ne constitue en aucun cas un conseil en investissement.</p>
                </div>
            </div>

            {/* Profitability Tab */}
            <div className={activeTab === 'profitability' ? 'block' : 'hidden'}>
                <div className="bg-[#161B22] p-4 sm:p-6 rounded-b-lg rounded-tr-lg border border-t-0 border-neutral-800">
                    <ProfitabilityAnalysis backtestResult={backtestResult} />
                </div>
            </div>
        </>
    );
};


const App: React.FC = () => {
  const [appState, setAppState] = useLocalStorage<AppState>('seasonal-encoder-app-state-v2', {
    assets: DEFAULT_ASSETS,
    seasonalData: {},
    selectedAssetId: DEFAULT_ASSETS[0].id,
  });
  
  const [isAssetManagerOpen, setIsAssetManagerOpen] = useState(false);
  const [isFetchingPrice, setIsFetchingPrice] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');
  const isInitialMount = useRef(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  const [backtestResult, setBacktestResult] = useState<BacktestSummary | null>(null);
  const [isBacktesting, setIsBacktesting] = useState(false);

  const clearBacktestResult = useCallback(() => {
    setBacktestResult(null);
  }, []);
  
  const selectedAsset = useMemo(() => {
    return appState.assets.find(a => a.id === appState.selectedAssetId) || appState.assets[0];
  }, [appState.assets, appState.selectedAssetId]);
  
  const currentAssetData = useMemo(() => {
    return appState.seasonalData[selectedAsset.id] || [];
  }, [appState.seasonalData, selectedAsset.id]);

  useEffect(() => {
    // Using a versioned key allows showing the guide again if it's updated.
    const hasSeenGuide = localStorage.getItem('seasonal-encoder-guide-seen-v1');
    if (!hasSeenGuide) {
      // Small delay to let the main UI render first, feels smoother.
      const timer = setTimeout(() => setIsGuideOpen(true), 500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleCloseGuide = () => {
    localStorage.setItem('seasonal-encoder-guide-seen-v1', 'true');
    setIsGuideOpen(false);
  };


   useEffect(() => {
    const fetchHistory = async () => {
      // The guard clause was removed. The merge logic is now robust enough to run every time,
      // ensuring historical data is always present without overwriting user's manual entries.
      setIsHistoryLoading(true);
      setHistoryError(null);
      try {
        const fetchedData = await fetchAndProcessHistoricalData(selectedAsset.id);
        
        setAppState(current => {
          const existingData = current.seasonalData[selectedAsset.id] || [];
          
          const fetchedDataMap = new Map(fetchedData.map(item => [item.year, item]));
          const existingDataMap = new Map(existingData.map(item => [item.year, item]));
          
          // The final data is the base historical data, updated/extended with any data the user has saved.
          // User's data takes precedence over fetched data for the same year because it's spread second.
          const mergedDataMap = new Map([...fetchedDataMap, ...existingDataMap]);

          const mergedData = Array.from(mergedDataMap.values()).sort((a,b) => a.year - b.year);

          return {
            ...current,
            seasonalData: {
              ...current.seasonalData,
              [selectedAsset.id]: mergedData
            }
          };
        });
      } catch (error) {
        console.error(error);
        const message = error instanceof Error ? error.message : "Erreur inconnue lors du chargement de l'historique.";
        setHistoryError(message);
      } finally {
        setIsHistoryLoading(false);
      }
    };

    fetchHistory();
  }, [selectedAsset.id, setAppState]);


  const { minYear, maxYear } = useMemo(() => {
    const targetMaxYear = 2030;
    if (currentAssetData.length === 0) {
        const currentYear = new Date().getFullYear();
        return { minYear: currentYear - 10, maxYear: targetMaxYear };
    }
    const years = currentAssetData.map(d => d.year);
    return {
      minYear: Math.min(...years),
      maxYear: Math.max(...years, targetMaxYear),
    };
  }, [currentAssetData]);
  
  const [yearRange, setYearRange] = useState<[number, number]>([minYear, maxYear]);
  
  useEffect(() => {
    setYearRange([minYear, maxYear]);
    clearBacktestResult(); // Reset backtest when asset or year range changes implicitly
  }, [minYear, maxYear, selectedAsset.id, clearBacktestResult]);
  
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    setSaveStatus('saved');
    const timer = setTimeout(() => {
      setSaveStatus('idle');
    }, 2000); // Display for 2 seconds

    return () => clearTimeout(timer);
  }, [appState]);

  const filteredData = useMemo(() => {
    return currentAssetData.filter(d => d.year >= yearRange[0] && d.year <= yearRange[1]);
  }, [currentAssetData, yearRange]);

  const monthlyAverages = useMemo(() => {
    const averages: { [key: string]: number } = {};
    MONTHS.forEach(month => {
      const values = filteredData
        .map(d => d.months[month])
        .filter((val): val is number => val !== null && val !== undefined);
      
      averages[month] = values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : 0;
    });
    return averages;
  }, [filteredData]);

  const yearlyPerformance = useMemo(() => {
    return filteredData
      .map(d => ({
        year: d.year,
        total: Object.values(d.months).reduce((acc, val) => acc + (val || 0), 0)
      }))
      .sort((a, b) => a.year - b.year);
  }, [filteredData]);

  const handleAssetChange = (assetId: string) => {
    setAppState(current => ({...current, selectedAssetId: assetId}));
  };

  const handlePriceUpdate = (assetId: string, newPrice: number) => {
    setAppState(current => ({
      ...current,
      assets: current.assets.map(a => a.id === assetId ? {...a, currentPrice: newPrice} : a)
    }));
  };
  
  const handleFetchPrice = async (assetId: string) => {
    setIsFetchingPrice(true);
    try {
      const price = await fetchCurrentPrice(assetId);
      handlePriceUpdate(assetId, price);
    } catch (error) {
      console.error(error);
      alert(error instanceof Error ? error.message : "Une erreur est survenue.");
    } finally {
      setIsFetchingPrice(false);
    }
  };

  const handleAddAsset = (name: string, price: number | null) => {
    const newAsset: Asset = {
      id: `custom-${Date.now()}`,
      name,
      symbol: name.substring(0, 4).toUpperCase(),
      image: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=22d3ee&color=0d1117&bold=true`,
      currentPrice: price ?? undefined,
    };
    setAppState(current => ({
      ...current,
      assets: [...current.assets, newAsset],
      seasonalData: { ...current.seasonalData, [newAsset.id]: [] }
    }));
  };

  const handleUpdateAsset = (id: string, name: string, price: number | null) => {
    setAppState(current => ({
      ...current,
      assets: current.assets.map(a => a.id === id ? {...a, name, symbol: name.substring(0, 4).toUpperCase(), currentPrice: price ?? undefined} : a)
    }));
  };

  const handleDeleteAsset = (id: string) => {
    setAppState(current => {
      if (current.assets.length <= 1) {
        alert("Vous ne pouvez pas supprimer le dernier actif.");
        return current;
      }
      const newAssets = current.assets.filter(a => a.id !== id);
      const newSeasonalData = {...current.seasonalData};
      delete newSeasonalData[id];
      const newSelectedAssetId = id === current.selectedAssetId ? newAssets[0].id : current.selectedAssetId;
      // FIX: The property `selectedId` was incorrect. It should be `selectedAssetId` to match the AppState interface.
      return { assets: newAssets, seasonalData: newSeasonalData, selectedAssetId: newSelectedAssetId };
    });
  };

  const handleDataUpdate = (year: number, month: string, value: number | null) => {
    setAppState(current => {
      const assetData = current.seasonalData[selectedAsset.id] || [];
      const yearExists = assetData.some(d => d.year === year);
      
      let updatedAssetData;
      
      if (yearExists) {
        updatedAssetData = assetData.map(d => {
          if (d.year === year) {
            const newMonths = { ...d.months, [month]: value };
            return { ...d, months: newMonths };
          }
          return d;
        });
      } else {
        const newYearData: YearData = {
          year: year,
          months: MONTHS.reduce((acc, m) => ({ ...acc, [m]: null }), {} as MonthlyData)
        };
        newYearData.months[month] = value;
        updatedAssetData = [...assetData, newYearData];
      }
      
      return {
        ...current,
        seasonalData: {
          ...current.seasonalData,
          [selectedAsset.id]: updatedAssetData
        }
      };
    });
  };
  
  const handleAddYear = () => {
    const newYear = maxYear + 1;

    setAppState(current => {
      const assetData = current.seasonalData[selectedAsset.id] || [];
      
      const yearExists = assetData.some(d => d.year === newYear);
      if (yearExists) return current;
      
      const newYearData: YearData = {
        year: newYear,
        months: MONTHS.reduce((acc, m) => ({ ...acc, [m]: null }), {} as MonthlyData)
      };
      
      const updatedAssetData = [...assetData, newYearData];
      
      return {
        ...current,
        seasonalData: {
          ...current.seasonalData,
          [selectedAsset.id]: updatedAssetData
        }
      };
    });
  };

  const handleRunBacktest = useCallback(async () => {
    setIsBacktesting(true);
    await new Promise(resolve => setTimeout(resolve, 300)); // UX delay
    const result = performBacktest(filteredData);
    setBacktestResult(result);
    setIsBacktesting(false);
  }, [filteredData]);

  return (
    <div className="bg-[#0D1117] text-white min-h-screen font-sans p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-center text-3xl sm:text-4xl font-bold text-white mb-2">Outil de prédiction sur base des données saisonnières</h1>
        <p className="text-center text-sm text-gray-500 mb-8">Cet outil n'est pas un conseil en investissement.</p>
        <Header 
          assets={appState.assets}
          selectedAsset={selectedAsset}
          onAssetChange={handleAssetChange}
          onManageAssetsClick={() => setIsAssetManagerOpen(true)}
          onPriceUpdate={handlePriceUpdate}
          onFetchPrice={handleFetchPrice}
          isFetching={isFetchingPrice}
          saveStatus={saveStatus}
        />
        
        <main className="mt-8">
          <div className="flex border-b border-neutral-800 -mb-px">
              <TabButton name="dashboard" activeTab={activeTab} setActiveTab={setActiveTab}>
                  Dashboard
              </TabButton>
              <TabButton name="data" activeTab={activeTab} setActiveTab={setActiveTab}>
                  Tableau de Données
              </TabButton>
              <TabButton name="prediction" activeTab={activeTab} setActiveTab={setActiveTab}>
                  Outil de Prédiction
              </TabButton>
              <TabButton name="profitability" activeTab={activeTab} setActiveTab={setActiveTab}>
                  Rentabilité du Modèle
              </TabButton>
          </div>

           <div className="bg-[#161B22] p-4 rounded-b-lg rounded-tr-lg border border-t-0 border-neutral-800 mb-6">
                <Controls yearRange={yearRange} setYearRange={setYearRange} minYear={minYear} maxYear={maxYear} />
           </div>

           <MainContent
              isHistoryLoading={isHistoryLoading}
              historyError={historyError}
              selectedAsset={selectedAsset}
              activeTab={activeTab}
              yearRange={yearRange}
              monthlyAverages={monthlyAverages}
              yearlyPerformance={yearlyPerformance}
              currentAssetData={currentAssetData}
              onDataUpdate={handleDataUpdate}
              filteredData={filteredData}
              backtestResult={backtestResult}
              isBacktesting={isBacktesting}
              onRunBacktest={handleRunBacktest}
              onPredictionClear={clearBacktestResult}
              onAddYear={handleAddYear}
           />

        </main>

        {isAssetManagerOpen && (
          <AssetManager
            assets={appState.assets}
            onAddAsset={handleAddAsset}
            onUpdateAsset={handleUpdateAsset}
            onDeleteAsset={handleDeleteAsset}
            onClose={() => setIsAssetManagerOpen(false)}
          />
        )}
        
        {isGuideOpen && (
          <GuideModal onClose={handleCloseGuide} />
        )}
      </div>
    </div>
  );
};

export default App;