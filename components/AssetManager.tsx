import React, { useState, useEffect } from 'react';
import { Asset } from '../types';
import { ASSETS } from '../constants'; // To identify default assets

interface AssetManagerProps {
  assets: Asset[];
  onAddAsset: (name: string, price: number | null) => void;
  onUpdateAsset: (id: string, name: string, price: number | null) => void;
  onDeleteAsset: (id: string) => void;
  onClose: () => void;
}

const isDefaultAsset = (id: string) => ASSETS.some(a => a.id === id);

const AssetManager: React.FC<AssetManagerProps> = ({ assets, onAddAsset, onUpdateAsset, onDeleteAsset, onClose }) => {
  const [assetName, setAssetName] = useState('');
  const [assetPrice, setAssetPrice] = useState('');
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);

  useEffect(() => {
    if (editingAsset) {
      setAssetName(editingAsset.name);
      setAssetPrice(editingAsset.currentPrice?.toString() ?? '');
    } else {
      resetForm();
    }
  }, [editingAsset]);

  const resetForm = () => {
    setAssetName('');
    setAssetPrice('');
    setEditingAsset(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (assetName.trim()) {
      const price = assetPrice ? parseFloat(assetPrice) : null;
      if (editingAsset) {
        onUpdateAsset(editingAsset.id, assetName, price);
      } else {
        onAddAsset(assetName, price);
      }
      resetForm();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-[#161B22] border border-neutral-700 rounded-lg shadow-2xl w-full max-w-md p-6 relative"
        onClick={e => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-white">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
        <h3 className="text-xl font-bold text-white mb-4">{editingAsset ? 'Modifier' : 'Gérer'} les actifs</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-2">
            <input
              type="text"
              value={assetName}
              onChange={(e) => setAssetName(e.target.value)}
              placeholder="Nom de l'actif"
              required
              className="flex-grow bg-neutral-800 border border-neutral-700 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block w-full p-2.5"
            />
            <input
              type="number"
              value={assetPrice}
              onChange={(e) => setAssetPrice(e.target.value)}
              placeholder="Prix actuel (optionnel)"
              step="any"
              className="w-full sm:w-40 bg-neutral-800 border border-neutral-700 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block p-2.5"
            />
          </div>
          <div className="flex space-x-2">
            <button type="submit" className="flex-grow px-5 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-md transition-colors">
              {editingAsset ? 'Mettre à jour' : 'Ajouter'}
            </button>
            {editingAsset && (
              <button type="button" onClick={resetForm} className="px-5 py-2.5 bg-neutral-700 hover:bg-neutral-600 text-white font-semibold rounded-md transition-colors">
                Annuler
              </button>
            )}
          </div>
        </form>

        <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
          {assets.map(asset => (
            <div key={asset.id} className="flex justify-between items-center p-2 bg-neutral-800 rounded-md">
              <div>
                <span className="text-gray-300">{asset.name}</span>
                {asset.currentPrice && <span className="text-xs text-gray-500 ml-2">${asset.currentPrice.toLocaleString()}</span>}
              </div>
              {!isDefaultAsset(asset.id) && (
                <div className="flex items-center space-x-2">
                  <button onClick={() => setEditingAsset(asset)} className="text-cyan-400 hover:text-cyan-300 font-semibold text-xs">MODIFIER</button>
                  <button onClick={() => onDeleteAsset(asset.id)} className="text-red-500 hover:text-red-400 font-semibold text-xs">SUPPRIMER</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AssetManager;