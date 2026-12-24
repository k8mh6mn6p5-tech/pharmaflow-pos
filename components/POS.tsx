import React, { useState } from 'react';
import { Medicine, CartItem } from '../types';
import { Search, ShoppingCart, Plus, Minus, Trash2, CreditCard, Sparkles, BrainCircuit } from 'lucide-react';
import { checkDrugInteractions } from '../services/geminiService';

interface POSProps {
  medicines: Medicine[];
  onCheckout: (items: CartItem[], total: number) => void;
}

export const POS: React.FC<POSProps> = ({ medicines, onCheckout }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const filteredMedicines = medicines.filter(m =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) && m.stock > 0
  );

  const addToCart = (med: Medicine) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === med.id);
      if (existing) {
        if (existing.quantity >= med.stock) return prev; // Stock limit
        return prev.map(item => item.id === med.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...med, quantity: 1 }];
    });
    setAiAnalysis(null); // Clear previous analysis when cart changes
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        return newQty > 0 && newQty <= item.stock ? { ...item, quantity: newQty } : item;
      }
      return item;
    }));
    setAiAnalysis(null);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
    setAiAnalysis(null);
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.sellPrice * item.quantity), 0);

  const handleCheckout = () => {
    setIsProcessing(true);
    setTimeout(() => {
      onCheckout(cart, cartTotal);
      setCart([]);
      setIsProcessing(false);
      setAiAnalysis(null);
    }, 1000); // Simulate network
  };

  const handleCheckInteractions = async () => {
    if (cart.length < 2) {
        setAiAnalysis("Add at least 2 items to check for interactions.");
        return;
    }
    setAnalyzing(true);
    const names = cart.map(c => c.name);
    const result = await checkDrugInteractions(names);
    setAiAnalysis(result);
    setAnalyzing(false);
  };

  return (
    <div className="h-full flex gap-6">
      {/* Left: Product Grid */}
      <div className="flex-1 flex flex-col space-y-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <Search className="text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search medicines..."
            className="flex-1 outline-none text-gray-700"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoFocus
          />
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-2 lg:grid-cols-3 gap-4 pb-4">
          {filteredMedicines.map(med => (
            <div 
              key={med.id} 
              onClick={() => addToCart(med)}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:border-primary-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <h3 className="font-semibold text-gray-800 group-hover:text-primary-600 truncate">{med.name}</h3>
                <p className="text-xs text-gray-500 mb-2">{med.category}</p>
                <p className="text-xs text-gray-400 line-clamp-2">{med.description}</p>
              </div>
              <div className="mt-4 flex justify-between items-end">
                <div>
                   <span className="text-xs text-gray-400 block">Stock: {med.stock}</span>
                   <span className="font-bold text-gray-800">Rp {med.sellPrice.toLocaleString()}</span>
                </div>
                <button className="bg-gray-100 text-gray-600 p-2 rounded-lg group-hover:bg-primary-500 group-hover:text-white transition-colors">
                  <Plus size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Cart */}
      <div className="w-96 bg-white rounded-2xl shadow-lg border border-gray-100 flex flex-col h-full overflow-hidden">
        <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
            <div className="flex items-center gap-2">
                 <ShoppingCart className="text-primary-600" size={20} />
                <h2 className="font-bold text-gray-800">Current Order</h2>
            </div>
            <button 
                onClick={handleCheckInteractions}
                disabled={analyzing || cart.length === 0}
                className="text-indigo-600 text-xs flex items-center gap-1 hover:underline disabled:opacity-50"
            >
                <BrainCircuit size={14} />
                {analyzing ? 'Checking...' : 'Check Interactions'}
            </button>
        </div>

        {/* AI Interaction Warning Area */}
        {aiAnalysis && (
            <div className="p-3 bg-indigo-50 border-b border-indigo-100 text-xs text-indigo-800 animate-fade-in">
                <div className="flex gap-2 mb-1 font-bold items-center">
                    <Sparkles size={12} />
                    <span>AI Pharmacist Note:</span>
                </div>
                {aiAnalysis}
            </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <ShoppingCart size={48} className="mb-2 opacity-20" />
              <p>Cart is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                <div className="flex-1 min-w-0 mr-2">
                  <h4 className="font-medium text-gray-800 truncate">{item.name}</h4>
                  <p className="text-xs text-gray-500">Rp {item.sellPrice.toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => updateQuantity(item.id, -1)} className="p-1 text-gray-500 hover:bg-white rounded shadow-sm"><Minus size={14} /></button>
                  <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)} className="p-1 text-gray-500 hover:bg-white rounded shadow-sm"><Plus size={14} /></button>
                  <button onClick={() => removeFromCart(item.id)} className="p-1 text-red-400 hover:bg-red-50 rounded ml-1"><Trash2 size={14} /></button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 bg-gray-50 border-t">
          <div className="flex justify-between mb-2 text-gray-500">
            <span>Items</span>
            <span>{cart.length}</span>
          </div>
          <div className="flex justify-between mb-6 text-xl font-bold text-gray-800">
            <span>Total</span>
            <span>Rp {cartTotal.toLocaleString()}</span>
          </div>
          
          <button 
            disabled={cart.length === 0 || isProcessing}
            onClick={handleCheckout}
            className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-primary-500/30 flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            {isProcessing ? (
              'Processing...'
            ) : (
              <>
                <CreditCard size={20} /> Charge Rp {cartTotal.toLocaleString()}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};