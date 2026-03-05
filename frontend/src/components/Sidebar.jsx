import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  BarChart3, 
  TrendingUp, 
  Package, 
  ShoppingCart, 
  PieChart, 
  Activity,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', icon: <BarChart3 className="w-5 h-5" />, path: '/' },
    { name: 'Demand Forecast', icon: <TrendingUp className="w-5 h-5" />, path: '/forecast' },
    { name: 'Inventory Status', icon: <Package className="w-5 h-5" />, path: '/inventory' },
    { name: 'Procurement', icon: <ShoppingCart className="w-5 h-5" />, path: '/procurement' },
    { name: 'Analytics', icon: <PieChart className="w-5 h-5" />, path: '/analytics' },
  ];

  return (
    <aside className="w-64 flex flex-col h-screen bg-white shadow-[1px_0_10px_rgba(0,0,0,0.05)] z-40 transition-transform">
      {/* Logo Area */}
      <div className="flex items-center justify-center h-20 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-blue-400 flex items-center justify-center shadow-md">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 tracking-tight">
            SmartDemand<span className="text-blue-600">AI</span>
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-6 px-4">
        <div className="space-y-1">
          <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Main Menu</p>
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center px-4 py-3 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 shadow-[inset_0_1px_4px_rgba(0,0,0,0.03)] font-medium'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              <div className="flex items-center gap-3 w-full">
                <span className={({ isActive }) => isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'}>
                  {React.cloneElement(item.icon, {
                    className: `w-5 h-5 transition-colors duration-200`
                  })}
                </span>
                <span className="text-sm">{item.name}</span>
              </div>
            </NavLink>
          ))}
        </div>
      </div>

      {/* Bottom Settings & Logout */}
      <div className="p-4 border-t border-gray-100 space-y-2">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 text-sm text-red-600 rounded-xl hover:bg-red-50 transition-colors font-medium"
        >
          <LogOut className="w-5 h-5 text-red-500" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
