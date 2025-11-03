import React from 'react';

interface GuideModalProps {
  onClose: () => void;
}

const GuideStep: React.FC<{ icon: React.ReactNode, title: string, description: string }> = ({ icon, title, description }) => (
    <div className="flex items-start space-x-4">
        <div className="flex-shrink-0 bg-neutral-800 p-3 rounded-lg">
            {icon}
        </div>
        <div>
            <h4 className="text-lg font-bold text-white">{title}</h4>
            <p className="text-sm text-gray-400 mt-1">{description}</p>
        </div>
    </div>
);

const GuideModal: React.FC<GuideModalProps> = ({ onClose }) => {

    const TableIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-400">
            <path d="M12 3v18"/>
            <rect width="18" height="18" x="3" y="3" rx="2"/>
            <path d="M3 9h18"/>
            <path d="M3 15h18"/>
        </svg>
    );

    const ChartIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-400">
            <path d="M3 3v18h18"/>
            <path d="m19 9-5 5-4-4-3 3"/>
        </svg>
    );

    const BrainIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-400">
            <path d="M15.5 2.5a4.47 4.47 0 0 0-3.5 1.75 4.47 4.47 0 0 0-3.5-1.75 4.5 4.5 0 0 0-1.5 8.5A4.5 4.5 0 0 0 12 22a4.5 4.5 0 0 0 5-3.5 4.5 4.5 0 0 0-1.5-8.5Z" /><path d="M12 14.5V18" /><path d="M8.5 12.5a4.5 4.5 0 0 1 7 0" /><path d="M15.25 10.25a2.5 2.5 0 0 0-5.5 0" /><path d="M12 2.5V4" />
        </svg>
    );

    return (
        <div 
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={onClose}
        >
            <style>{`
                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                .animate-fade-in {
                    animation: fade-in 0.3s ease-out forwards;
                }
                @keyframes slide-up {
                    from { transform: translateY(20px) scale(0.98); opacity: 0; }
                    to { transform: translateY(0) scale(1); opacity: 1; }
                }
                .animate-slide-up {
                    animation: slide-up 0.4s ease-out forwards;
                }
            `}</style>
            <div 
              className="bg-[#161B22] border border-neutral-700 rounded-lg shadow-2xl w-full max-w-2xl p-8 relative animate-slide-up"
              onClick={e => e.stopPropagation()}
            >
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-white">Bienvenue sur l'Outil de Prédiction Saisonnière !</h2>
                    <p className="text-gray-400 mt-2">Un guide rapide pour vous aider à démarrer.</p>
                </div>

                <div className="space-y-6">
                    <GuideStep 
                        icon={<TableIcon />}
                        title="1. Tableau de Données"
                        description="C'est ici que tout commence. Encodez ou modifiez vos données de performance mensuelles. Les données historiques pour les actifs connus sont chargées automatiquement pour vous faire gagner du temps."
                    />
                    <GuideStep 
                        icon={<ChartIcon />}
                        title="2. Dashboard"
                        description="Visualisez les tendances en un coup d'œil. Cet onglet transforme vos données brutes en graphiques clairs, montrant les moyennes mensuelles et la performance annuelle pour repérer facilement les schémas saisonniers."
                    />
                    <GuideStep 
                        icon={<BrainIcon />}
                        title="3. Outil de Prédiction"
                        description="Le cœur de l'application. Utilisez le modèle statistique pour générer des prédictions basées sur les données historiques. N'oubliez pas de lancer un backtest pour évaluer la fiabilité passée du modèle."
                    />
                </div>

                <div className="mt-8 pt-6 border-t border-neutral-700/50 text-center">
                    <button 
                        onClick={onClose} 
                        className="px-8 py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-[#161B22]"
                    >
                        Commencer l'analyse
                    </button>
                </div>
            </div>
        </div>
    );
};

export default GuideModal;