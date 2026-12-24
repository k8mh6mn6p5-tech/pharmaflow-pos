import React, { useEffect, useState } from 'react';
import { Medicine, Transaction } from '../types';
import { TrendingUp, AlertTriangle, Package, DollarSign, Sparkles } from 'lucide-react';
import { analyzeSalesTrends } from '../services/geminiService';

interface DashboardProps {
  medicines: Medicine[];
  transactions: Transaction[];
}

export const Dashboard: React.FC<DashboardProps> = ({ medicines, transactions }) => {
  const [aiInsight, setAiInsight] = useState<string>('Loading AI insights...');

  // Derived Metrics
  const lowStockItems = medicines.filter(m => m.stock < 50);
  const expiringSoonItems = medicines.filter(m => {
    const exp = new Date(m.expiryDate);
    const now = new Date();
    const threeMonthsFromNow = new Date();
    threeMonthsFromNow.setMonth(now.getMonth() + 3);
    return exp <= threeMonthsFromNow && exp >= now;
  });
  const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0);

  useEffect(() => {
    if (transactions.length > 0) {
        analyzeSalesTrends(transactions).then(setAiInsight);
    } else {
        setAiInsight("No transactions to analyze yet.");
    }
  }, [transactions]);

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800">Dashboard Overview</h2>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
            <Package size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Medicines</p>
            <p className="text-2xl font-bold text-gray-800">{medicines.length}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-red-100 text-red-600 rounded-full">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Low Stock / Expiring</p>
            <p className="text-2xl font-bold text-gray-800">{lowStockItems.length + expiringSoonItems.length}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-green-100 text-green-600 rounded-full">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Revenue</p>
            <p className="text-2xl font-bold text-gray-800">Rp {totalRevenue.toLocaleString()}</p>
          </div>
        </div>

         <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-purple-100 text-purple-600 rounded-full">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Transactions</p>
            <p className="text-2xl font-bold text-gray-800">{transactions.length}</p>
          </div>
        </div>
      </div>

      {/* AI Insight Section */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
                <Sparkles size={20} className="text-yellow-300" />
                <h3 className="font-semibold text-lg">Gemini Business Insight</h3>
            </div>
            <p className="text-indigo-100 leading-relaxed max-w-2xl">
                {aiInsight}
            </p>
        </div>
        <div className="absolute right-0 top-0 opacity-10 transform translate-x-1/4 -translate-y-1/4">
             <TrendingUp size={200} />
        </div>
      </div>

      {/* Alerts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Expiring Soon</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b">
                  <th className="pb-2 font-medium text-gray-500">Name</th>
                  <th className="pb-2 font-medium text-gray-500">Expiry</th>
                  <th className="pb-2 font-medium text-gray-500">Stock</th>
                </tr>
              </thead>
              <tbody>
                {expiringSoonItems.length === 0 ? (
                  <tr><td colSpan={3} className="py-4 text-center text-gray-400">No items expiring soon.</td></tr>
                ) : (
                  expiringSoonItems.map(m => (
                    <tr key={m.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 text-gray-800">{m.name}</td>
                      <td className="py-3 text-red-500 font-medium">{m.expiryDate}</td>
                      <td className="py-3 text-gray-600">{m.stock}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Transactions</h3>
          <div className="overflow-x-auto">
             <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b">
                  <th className="pb-2 font-medium text-gray-500">ID</th>
                  <th className="pb-2 font-medium text-gray-500">Total</th>
                  <th className="pb-2 font-medium text-gray-500">Items</th>
                </tr>
              </thead>
              <tbody>
                {transactions.slice(-5).reverse().map(t => (
                   <tr key={t.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 text-gray-500 text-xs">#{t.id.slice(0,6)}</td>
                      <td className="py-3 text-gray-800 font-medium">Rp {t.total.toLocaleString()}</td>
                      <td className="py-3 text-gray-600">{t.items.length} items</td>
                    </tr>
                ))}
                {transactions.length === 0 && (
                   <tr><td colSpan={3} className="py-4 text-center text-gray-400">No recent transactions.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};