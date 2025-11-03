import React, { useState, useEffect } from 'react';
import { Asset } from '../types';
import { isFetchable } from '../services/coingecko';

interface HeaderProps {
  assets: Asset[];
  selectedAsset: Asset;
  onAssetChange: (assetId: string) => void;
  onManageAssetsClick: () => void;
  onPriceUpdate: (assetId: string, newPrice: number) => void;
  onFetchPrice: (assetId: string) => void;
  isFetching: boolean;
  saveStatus: 'idle' | 'saved';
}

const Header: React.FC<HeaderProps> = ({ assets, selectedAsset, onAssetChange, onManageAssetsClick, onPriceUpdate, onFetchPrice, isFetching, saveStatus }) => {
  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [priceInputValue, setPriceInputValue] = useState('');

  useEffect(() => {
    // Reset editing state if the selected asset changes
    setIsEditingPrice(false);
  }, [selectedAsset]);

  const handlePriceClick = () => {
    if (selectedAsset.currentPrice !== undefined) {
      setPriceInputValue(selectedAsset.currentPrice.toString());
    }
    setIsEditingPrice(true);
  };

  const handlePriceBlur = () => {
    setIsEditingPrice(false);
    const newPrice = parseFloat(priceInputValue);
    if (!isNaN(newPrice) && newPrice > 0) {
      onPriceUpdate(selectedAsset.id, newPrice);
    }
  };

  const handlePriceKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    } else if (e.key === 'Escape') {
      setIsEditingPrice(false);
      // No need to reset value, blur will handle it or user just cancels
    }
  };

  const RefreshIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M3 12a9 9 0 0 1 9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>
  );

  const LoaderIcon = () => (
     <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
  );

  return (
    <header className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
      <div className="flex items-center mb-4 sm:mb-0">
        <div>
          <h1 className="text-gray-400 text-lg">{selectedAsset.symbol}</h1>
          <h2 className="text-white text-2xl font-bold">{selectedAsset.name}</h2>
          <div className="flex items-center space-x-2 mt-1">
            {isEditingPrice ? (
              <input
                type="number"
                value={priceInputValue}
                onChange={(e) => setPriceInputValue(e.target.value)}
                onBlur={handlePriceBlur}
                onKeyDown={handlePriceKeyDown}
                autoFocus
                className="w-40 bg-neutral-700 border border-cyan-500 text-white text-lg font-mono rounded-md px-2 py-0.5 outline-none"
              />
            ) : (
              selectedAsset.currentPrice !== undefined && (
                <p 
                  className="text-lg text-cyan-400 font-mono cursor-pointer hover:bg-neutral-700/50 rounded-md px-2 py-0.5"
                  onClick={handlePriceClick}
                  title={isFetchable(selectedAsset.id) 
                    ? "Cliquez pour modifier le prix" 
                    : "Prix manuel. La récupération automatique n'est pas disponible pour cet actif."}
                >
                  ${selectedAsset.currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              )
            )}
            {isFetchable(selectedAsset.id) && (
              <button 
                onClick={() => onFetchPrice(selectedAsset.id)} 
                disabled={isFetching}
                className="p-1.5 text-cyan-400 bg-neutral-800 rounded-full hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-wait"
                aria-label="Récupérer le prix actuel"
                title="Récupérer le prix actuel"
              >
                {isFetching ? <LoaderIcon /> : <RefreshIcon />}
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <div className="relative">
          <select
            value={selectedAsset.id}
            onChange={(e) => onAssetChange(e.target.value)}
            className="bg-neutral-800 border border-neutral-700 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block w-full p-2.5 appearance-none pr-8"
          >
            {assets.map(asset => (
              <option key={asset.id} value={asset.id}>
                {asset.name}
              </option>
            ))}
          </select>
           <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
          </div>
        </div>
        <button 
          onClick={onManageAssetsClick}
          className="p-2.5 bg-neutral-800 border border-neutral-700 rounded-lg hover:bg-neutral-700 transition-colors"
          aria-label="Gérer les actifs"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 6H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/><path d="M14 4.5V2a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v2.5"/><path d="M18 13h-3a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h3"/><path d="M22 13v6"/></svg>
        </button>
      </div>
      
      {/* Save Status Indicator */}
      <div className={`absolute -top-2 right-0 transition-all duration-300 ease-in-out pointer-events-none ${saveStatus === 'saved' ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}>
        <div className="flex items-center space-x-1.5 bg-green-900/60 text-green-300 text-xs font-semibold px-3 py-1.5 rounded-full backdrop-blur-sm">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-green-400"><path d="M20 6 9 17l-5-5"/></svg>
            <span>Enregistré</span>
        </div>
      </div>
    </header>
  );
};

export default Header;