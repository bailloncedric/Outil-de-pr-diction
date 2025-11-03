import React, { useMemo } from 'react';
import { BacktestSummary } from '../types';
import { calculateProfitability } from '../services/analysis';

interface StatCardProps {
    title: string;
    value: string;
    positive?: boolean;
    negative?: boolean;
    tooltip?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, positive, negative, tooltip }) => (
    <div className="bg-neutral-900/50 p-4 rounded-lg text-center">
        <h4 className="text-sm text-gray-400 flex items-center justify-center space-x-1">
            <span>{title}</span>
            {tooltip && (
                <span className="cursor-help" title={tooltip}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                </span>
            )}
        </h4>
        <p className={`text-4xl font-bold my-2 ${positive ? 'text-green-400' : negative ? 'text-red-400' : 'text-white'}`}>
            {value}
        </p>
    </div>
);


const ProfitabilityAnalysis: React.FC<{ backtestResult: BacktestSummary | null }> = ({ backtestResult }) => {

    const profitabilitySummary = useMemo(() => {
        if (!backtestResult) return null;
        // The details are reversed for display in PredictionTool, reverse them back for chronological analysis
        const chronologicalDetails = [...backtestResult.details].reverse();
        return calculateProfitability(chronologicalDetails);
    }, [backtestResult]);

    if (!backtestResult) {
        return (
            <div className="flex flex-col justify-center items-center h-96 text-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-neutral-600 mb-4"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
                <h3 className="text-xl font-semibold text-gray-300">Analyse de la rentabilité</h3>
                <p className="text-gray-500 mt-2 max-w-md">Pour simuler la rentabilité historique du modèle, veuillez d'abord lancer un backtest depuis l'onglet "Outil de Prédiction".</p>
            </div>
        );
    }
    
    if (!profitabilitySummary) return null;
    
    return (
        <div>
            <h2 className="text-2xl font-bold text-white mb-2 text-center">Simulation de Rentabilité</h2>
            <p className="text-sm text-gray-400 text-center mb-6">Basée sur une stratégie simple : Achat si prédiction &gt; 0.5%, Vente si &lt; -0.5%.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <StatCard 
                    title="Taux de Succès"
                    value={`${profitabilitySummary.winRate.toFixed(1)}%`}
                    positive={profitabilitySummary.winRate > 50}
                    negative={profitabilitySummary.winRate < 40}
                    tooltip={`Pourcentage de trades profitables. (${profitabilitySummary.winningTrades} gagnants sur ${profitabilitySummary.totalTrades} trades)`}
                />
                <StatCard 
                    title="Facteur de Profit"
                    value={profitabilitySummary.profitFactor === Infinity ? '∞' : profitabilitySummary.profitFactor.toFixed(2)}
                    positive={profitabilitySummary.profitFactor > 1.5}
                    negative={profitabilitySummary.profitFactor < 1}
                    tooltip="Gains bruts totaux divisés par les pertes brutes totales. Un score > 1 indique une stratégie profitable."
                />
                <StatCard 
                    title="Ratio Risque/Rendement"
                    value={profitabilitySummary.rrr === Infinity ? '∞' : `${profitabilitySummary.rrr.toFixed(2)}:1`}
                    positive={profitabilitySummary.rrr >= 2}
                    negative={profitabilitySummary.rrr < 1}
                    tooltip="Rapport entre le gain moyen d'un trade gagnant et la perte moyenne d'un trade perdant."
                />
            </div>

            <div className="mt-8 pt-6 border-t border-neutral-800 text-sm text-gray-400 bg-neutral-900/30 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-400"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"></path><path d="m9 12 2 2 4-4"></path></svg>
                    <span>Comment sont calculées ces métriques ?</span>
                </h3>
                <div className="space-y-4 pl-7">
                    <div>
                        <h4 className="font-semibold text-gray-200">Taux de Succès</h4>
                        <p>
                            Cette métrique indique le pourcentage de trades qui ont été profitables. Un "trade" est simulé pour chaque mois où la prédiction du modèle était suffisamment forte (supérieure à +0.5% ou inférieure à -0.5%). Les trades avec un résultat de 0% ne sont ni comptés comme des succès, ni comme des échecs.
                        </p>
                    </div>
                    <div>
                        <h4 className="font-semibold text-gray-200">Ratio Risque/Rendement (RRR)</h4>
                        <p>
                            Le RRR compare le <strong className="text-cyan-400">gain moyen</strong> d'un trade gagnant à la <strong className="text-cyan-400">perte moyenne</strong> d'un trade perdant. Un ratio de 2:1, par exemple, signifie que vos gains moyens sont deux fois plus élevés que vos pertes moyennes. Il est calculé en divisant le gain moyen par la perte moyenne sur l'ensemble des trades simulés.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfitabilityAnalysis;