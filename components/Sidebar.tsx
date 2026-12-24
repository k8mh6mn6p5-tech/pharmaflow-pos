import React from 'react';
import { View, UserRole } from '../types';
import { LayoutDashboard, ShoppingCart, Package, LogOut, Pill } from 'lucide-react';

interface SidebarProps {
  currentView: View;
  role: UserRole;
  onChangeView: (view: View) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, role, onChangeView, onLogout }) => {
  const MenuItem = ({ view, icon: Icon, label }: { view: View, icon: any, label: string }) => (
    <button
      onClick={() => onChangeView(view)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors mb-1 ${
        currentView === view 
          ? 'bg-primary-50 text-primary-700 font-medium' 
          : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
      }`}
    >
      <Icon size={20} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="w-64 bg-white h-screen border-r border-gray-200 flex flex-col flex-shrink-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white">
          <Pill size={18} />
        </div>
        <span className="font-bold text-xl text-gray-800 tracking-tight">PharmaFlow</span>
      </div>

      <div className="flex-1 px-4 py-4">
        {role === UserRole.ADMIN && (
          <>
            <div className="text-xs font-semibold text-gray-400 uppercase px-4 mb-2 mt-2">Management</div>
            <MenuItem view={View.DASHBOARD} icon={LayoutDashboard} label="Dashboard" />
            <MenuItem view={View.INVENTORY} icon={Package} label="Inventory" />
          </>
        )}
        
        <div className="text-xs font-semibold text-gray-400 uppercase px-4 mb-2 mt-6">Sales</div>
        <MenuItem view={View.POS} icon={ShoppingCart} label="Point of Sale" />
      </div>

      <div className="p-4 border-t border-gray-100">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut size={20} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};