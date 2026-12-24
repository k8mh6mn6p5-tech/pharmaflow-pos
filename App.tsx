import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Inventory } from './components/Inventory';
import { POS } from './components/POS';
import { Medicine, Transaction, User, UserRole, View, CartItem } from './types';
import { INITIAL_MEDICINES, MOCK_USERS } from './constants';
import { Lock, User as UserIcon } from 'lucide-react';

export default function App() {
  // --- Global State (Simulating Backend) ---
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>(View.LOGIN);
  
  const [medicines, setMedicines] = useState<Medicine[]>(INITIAL_MEDICINES);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // --- Handlers ---
  const handleLogin = (role: UserRole) => {
    const user = MOCK_USERS.find(u => u.role === role);
    if (user) {
      setCurrentUser(user);
      setCurrentView(role === UserRole.ADMIN ? View.DASHBOARD : View.POS);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView(View.LOGIN);
  };

  // Inventory Handlers
  const handleAddMedicine = (med: Medicine) => {
    setMedicines(prev => [...prev, med]);
  };

  const handleUpdateMedicine = (med: Medicine) => {
    setMedicines(prev => prev.map(m => m.id === med.id ? med : m));
  };

  const handleDeleteMedicine = (id: string) => {
    setMedicines(prev => prev.filter(m => m.id !== id));
  };

  // POS Handlers
  const handleCheckout = (items: CartItem[], total: number) => {
    // 1. Create Transaction
    const newTransaction: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      items: items,
      total: total,
      cashierId: currentUser?.id || 'unknown'
    };
    setTransactions(prev => [...prev, newTransaction]);

    // 2. Deduct Stock
    setMedicines(prev => prev.map(med => {
      const soldItem = items.find(i => i.id === med.id);
      if (soldItem) {
        return { ...med, stock: med.stock - soldItem.quantity };
      }
      return med;
    }));

    alert("Transaction completed successfully!");
  };

  // --- Render ---

  if (currentView === View.LOGIN) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md text-center">
            <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Lock size={32} />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Welcome to PharmaFlow</h1>
            <p className="text-gray-500 mb-8">Select your role to access the system</p>
            
            <div className="space-y-4">
                <button 
                    onClick={() => handleLogin(UserRole.ADMIN)}
                    className="w-full flex items-center justify-center gap-3 p-4 border border-gray-200 rounded-xl hover:border-primary-500 hover:bg-primary-50 hover:text-primary-700 transition-all group"
                >
                    <div className="bg-gray-100 p-2 rounded-full group-hover:bg-white"><UserIcon size={20} /></div>
                    <span className="font-semibold">Login as Admin (Owner)</span>
                </button>
                <button 
                    onClick={() => handleLogin(UserRole.CASHIER)}
                    className="w-full flex items-center justify-center gap-3 p-4 border border-gray-200 rounded-xl hover:border-primary-500 hover:bg-primary-50 hover:text-primary-700 transition-all group"
                >
                    <div className="bg-gray-100 p-2 rounded-full group-hover:bg-white"><UserIcon size={20} /></div>
                    <span className="font-semibold">Login as Cashier</span>
                </button>
            </div>
            <p className="mt-8 text-xs text-gray-400">
                Note: This is a frontend demo. Data resets on reload.
            </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {currentUser && (
        <Sidebar 
          currentView={currentView} 
          role={currentUser.role}
          onChangeView={setCurrentView}
          onLogout={handleLogout}
        />
      )}
      
      <main className="flex-1 overflow-auto p-8">
        <div className="max-w-7xl mx-auto h-full">
            {currentView === View.DASHBOARD && (
                <Dashboard medicines={medicines} transactions={transactions} />
            )}
            {currentView === View.INVENTORY && (
                <Inventory 
                    medicines={medicines} 
                    onAdd={handleAddMedicine}
                    onUpdate={handleUpdateMedicine}
                    onDelete={handleDeleteMedicine}
                />
            )}
            {currentView === View.POS && (
                <POS medicines={medicines} onCheckout={handleCheckout} />
            )}
        </div>
      </main>
    </div>
  );
}