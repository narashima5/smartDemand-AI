import React, { useState } from 'react';
import { Bell, Search, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, notifications, clearNotification } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex w-full justify-between items-center bg-white shadow-sm px-6 py-4">
      {/* Search Bar - hidden on very small screens */}
      <div className="flex-1 flex items-center">
        <div className="relative w-full max-w-md hidden md:block">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="w-5 h-5 text-gray-400" />
          </div>
          <input 
            type="text" 
            className="block w-full p-2.5 pl-10 text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-200 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow" 
            placeholder="Search analytics, products..." 
          />
        </div>
      </div>

      {/* Right side icons */}
      <div className="flex items-center space-x-4">
        
        {/* Notifications Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
          >
            {notifications && notifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
            )}
            <Bell className="w-6 h-6" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 origin-top-right animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
                <span className="text-xs bg-blue-100 text-blue-700 py-0.5 px-2 rounded-full font-medium">
                  {notifications?.length || 0} New
                </span>
              </div>
              <div className="max-h-96 overflow-y-auto w-full">
                {notifications && notifications.length > 0 ? (
                  notifications.map((alert) => (
                    <div key={alert.id} className="px-4 py-3 border-b border-gray-50 hover:bg-gray-50/50 transition-colors relative group">
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 rounded">{alert.status}</span>
                        <button 
                          onClick={() => clearNotification(alert.id)}
                          className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-700 transition-opacity"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-sm font-medium text-gray-900 leading-snug">{alert.name}</p>
                      <p className="text-xs text-gray-500 mt-1">{alert.message}</p>
                    </div>
                  ))
                ) : (
                  <div className="px-4 py-6 text-center text-sm text-gray-500 flex flex-col items-center">
                    <Bell className="w-8 h-8 text-gray-300 mb-2" />
                    All caught up!
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-3 cursor-pointer pl-2 border-l border-gray-200">
          <div className="flex flex-col text-right hidden md:block">
            <span className="text-sm font-medium text-gray-900 whitespace-nowrap max-w-[150px] overflow-hidden text-ellipsis">
              {user ? user.industryName : 'Guest'}
            </span>
            <span className="text-xs text-gray-500">{user ? user.role : 'Supply Chain Mgr'}</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 border border-blue-200 shadow-sm shrink-0">
            <User className="w-5 h-5" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
