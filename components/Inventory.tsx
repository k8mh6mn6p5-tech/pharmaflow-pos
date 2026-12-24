import React, { useState } from 'react';
import { Medicine } from '../types';
import { Plus, Edit, Trash2, Search, X, Sparkles } from 'lucide-react';
import { getMedicineInfo } from '../services/geminiService';

interface InventoryProps {
  medicines: Medicine[];
  onAdd: (med: Medicine) => void;
  onUpdate: (med: Medicine) => void;
  onDelete: (id: string) => void;
}

export const Inventory: React.FC<InventoryProps> = ({ medicines, onAdd, onUpdate, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<Medicine | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState<Partial<Medicine>>({
    name: '', category: '', stock: 0, buyPrice: 0, sellPrice: 0, expiryDate: ''
  });

  const filteredMedicines = medicines.filter(m =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (med?: Medicine) => {
    if (med) {
      setEditingMed(med);
      setFormData(med);
    } else {
      setEditingMed(null);
      setFormData({ name: '', category: '', stock: 0, buyPrice: 0, sellPrice: 0, expiryDate: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMed) {
      onUpdate({ ...editingMed, ...formData } as Medicine);
    } else {
      const newMed: Medicine = {
        id: Math.random().toString(36).substr(2, 9),
        ...formData as any
      };
      onAdd(newMed);
    }
    setIsModalOpen(false);
  };

  const handleAiDescription = async () => {
    if (!formData.name) return;
    setAiLoading(true);
    const desc = await getMedicineInfo(formData.name);
    setFormData(prev => ({ ...prev, description: desc }));
    setAiLoading(false);
  }

  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Inventory Management</h2>
        <button
          onClick={() => handleOpenModal()}
          className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus size={18} /> Add Medicine
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
        <Search className="text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Search by name or category..."
          className="flex-1 outline-none text-gray-700"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex-1">
        <div className="overflow-auto h-full">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="p-4 font-medium text-gray-500 border-b">Name</th>
                <th className="p-4 font-medium text-gray-500 border-b">Category</th>
                <th className="p-4 font-medium text-gray-500 border-b">Stock</th>
                <th className="p-4 font-medium text-gray-500 border-b">Price (Sell)</th>
                <th className="p-4 font-medium text-gray-500 border-b">Expiry</th>
                <th className="p-4 font-medium text-gray-500 border-b text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMedicines.map(med => (
                <tr key={med.id} className="hover:bg-gray-50 transition-colors border-b last:border-0">
                  <td className="p-4 text-gray-800 font-medium">{med.name}</td>
                  <td className="p-4 text-gray-600"><span className="px-2 py-1 bg-gray-100 rounded-full text-xs">{med.category}</span></td>
                  <td className={`p-4 font-semibold ${med.stock < 50 ? 'text-red-500' : 'text-green-600'}`}>
                    {med.stock}
                  </td>
                  <td className="p-4 text-gray-800">Rp {med.sellPrice.toLocaleString()}</td>
                  <td className="p-4 text-gray-600 text-sm">{med.expiryDate}</td>
                  <td className="p-4 text-right space-x-2">
                    <button onClick={() => handleOpenModal(med)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                      <Edit size={18} />
                    </button>
                    <button onClick={() => onDelete(med.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b">
              <h3 className="text-xl font-bold text-gray-800">{editingMed ? 'Edit Medicine' : 'Add Medicine'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <div className="flex gap-2">
                    <input
                    type="text"
                    required
                    className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                    <button 
                        type="button" 
                        onClick={handleAiDescription}
                        disabled={!formData.name || aiLoading}
                        className="bg-indigo-50 text-indigo-600 p-2 rounded-lg hover:bg-indigo-100 disabled:opacity-50"
                        title="Auto-fill description with AI"
                    >
                        <Sparkles size={20} className={aiLoading ? "animate-spin" : ""} />
                    </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                />
              </div>

               <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                  rows={2}
                  placeholder="Generated by AI or entered manually..."
                  value={formData.description || ''}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Buy Price</label>
                  <input
                    type="number"
                    required
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                    value={formData.buyPrice}
                    onChange={e => setFormData({ ...formData, buyPrice: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sell Price</label>
                  <input
                    type="number"
                    required
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                    value={formData.sellPrice}
                    onChange={e => setFormData({ ...formData, sellPrice: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
                  <input
                    type="number"
                    required
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                    value={formData.stock}
                    onChange={e => setFormData({ ...formData, stock: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                  <input
                    type="date"
                    required
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                    value={formData.expiryDate}
                    onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                <button type="submit" className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 shadow-lg shadow-primary-500/30">
                  {editingMed ? 'Update Medicine' : 'Add Medicine'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};