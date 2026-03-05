import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, 
  Package, 
  AlertTriangle, 
  ShieldAlert 
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from 'recharts';
import { inventoryChartData } from '../data/mockData';
import { downloadCSV } from '../utils/formatters';
import api from '../services/api';

const getStatusColor = (status) => {
  if (status === 'high') return '#10b981'; // green-500
  if (status === 'medium') return '#f59e0b'; // amber-500
  return '#ef4444'; // red-500
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [demandData, setDemandData] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [inventoryList, setInventoryList] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        const inventory = await api.getInventoryList();
        setInventoryList(inventory);
        
        // Critical Alerts
        const criticalItems = inventory.filter(item => item.status === 'Critical');
        setAlerts(criticalItems);

        if (inventory.length > 0) {
          setSelectedProductId(inventory[0].id);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  useEffect(() => {
    const fetchForecast = async () => {
      if (!selectedProductId) return;
      try {
        const forecastResponse = await api.getForecast(selectedProductId);
        const formattedForecast = forecastResponse.forecast.map((val, idx) => ({
          day: String(idx + 1).padStart(2, '0'),
          demand: Math.round(val)
        }));
        setDemandData(formattedForecast);
      } catch (error) {
        console.error("Failed to fetch forecast", error);
      }
    };
    fetchForecast();
  }, [selectedProductId]);

  const handleDownloadReport = () => {
    downloadCSV(demandData, 'demand_forecast_report');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-sm text-gray-500 mt-1">Welcome back. Here's what's happening with your supply chain today.</p>
        </div>
        <button 
          onClick={handleDownloadReport}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
        >
          Download Report
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard 
          title="Predicted Demand" 
          value="14,230" 
          trend="+12.5%" 
          isPositive={true}
          icon={<TrendingUp className="w-6 h-6 text-blue-600" />}
          colorClass="bg-blue-50"
        />
        <KPICard 
          title="Current Inventory" 
          value="8,450" 
          trend="-2.4%" 
          isPositive={false}
          icon={<Package className="w-6 h-6 text-indigo-600" />}
          colorClass="bg-indigo-50"
        />
        <KPICard 
          title="Procurement Alerts" 
          value="12" 
          trend="Requires action" 
          isWarning={true}
          icon={<AlertTriangle className="w-6 h-6 text-amber-600" />}
          colorClass="bg-amber-50"
        />
        <KPICard 
          title="Supply Risk Score" 
          value="Low" 
          trend="Stable" 
          isPositive={true}
          icon={<ShieldAlert className="w-6 h-6 text-emerald-600" />}
          colorClass="bg-emerald-50"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 lg:col-span-2 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-gray-900">30-Day Demand Forecast</h2>
            <select 
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2"
            >
              {inventoryList.map(item => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={demandData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} dx={-10} />
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  itemStyle={{ color: '#111827', fontWeight: 500 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="demand" 
                  stroke="#2563EB" 
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#2563EB', strokeWidth: 2, stroke: '#FFFFFF' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Side Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Inventory Status</h2>
          <div className="flex-1 w-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventoryChartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#374151', fontSize: 12, fontWeight: 500}} width={90} />
                <RechartsTooltip cursor={{fill: '#F3F4F6'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                <Bar dataKey="stock" radius={[0, 4, 4, 0]} barSize={24}>
                  {inventoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getStatusColor(entry.status)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row - Alerts */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Urgent Procurement Alerts
          </h2>
          <button 
            onClick={() => navigate('/procurement')}
            className="text-sm text-blue-600 font-medium hover:text-blue-700"
          >
            View All
          </button>
        </div>
        <div className="overflow-x-auto border border-gray-100 rounded-xl">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-100">
              <tr>
                <th scope="col" className="px-6 py-4 font-semibold">Product</th>
                <th scope="col" className="px-6 py-4 font-semibold">Current Stock</th>
                <th scope="col" className="px-6 py-4 font-semibold">Action Required</th>
                <th scope="col" className="px-6 py-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {alerts.length > 0 ? alerts.map(alert => (
                <tr key={alert.id} className="bg-white border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">{alert.name}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-red-600 font-medium">
                      <div className="w-2 h-2 rounded-full bg-red-500"></div>
                      {alert.stock} units
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">Reorder minimum {alert.reorderPoint} immediately</td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => navigate('/procurement')} className="text-blue-600 font-medium hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-lg transition-colors">Order Now</button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-gray-500">No urgent alerts. Looking good!</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Subcomponent for KPI Cards
const KPICard = ({ title, value, trend, isPositive, isWarning, icon, colorClass }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col group hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl ${colorClass} transition-transform group-hover:scale-110 duration-300`}>
          {icon}
        </div>
        {!isWarning && (
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
            isPositive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
          }`}>
            {trend}
          </span>
        )}
        {isWarning && (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700">
            {trend}
          </span>
        )}
      </div>
      <div>
        <h3 className="text-gray-500 font-medium text-sm mb-1">{title}</h3>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );
};

export default Dashboard;
