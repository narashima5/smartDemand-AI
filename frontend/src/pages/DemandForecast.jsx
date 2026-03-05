import React, { useState, useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import { TrendingUp, Filter, Download, Calendar } from 'lucide-react';
import { getForecastData } from '../data/mockData';
import { downloadCSV } from '../utils/formatters';

const DemandForecast = () => {
  const [timeframe, setTimeframe] = useState('30');
  const [product, setProduct] = useState('all');

  const chartData = useMemo(() => {
    let data = getForecastData(product);
    const limit = parseInt(timeframe, 10);
    // Rough estimation of how many entries map to the timeframe
    const count = limit === 30 ? 7 : limit === 60 ? 11 : data.length;
    return data.slice(0, count);
  }, [product, timeframe]);

  const handleExport = () => {
    downloadCSV(chartData, `demand_forecast_${product}_${timeframe}d`);
  };
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Demand Forecast</h1>
          <p className="text-sm text-gray-500 mt-1">Machine-learning powered prediction for future material demand.</p>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select 
              className="w-full bg-white border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 pl-9 pr-8 py-2 appearance-none shadow-sm cursor-pointer hover:border-gray-300 transition-colors"
              value={product}
              onChange={(e) => setProduct(e.target.value)}
            >
              <option value="all">All Products</option>
              <option value="steel">Steel Sheets</option>
              <option value="copper">Copper Wire</option>
              <option value="motors">AC Motors</option>
            </select>
          </div>
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Main Chart Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 rounded-lg">
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Demand Trend Analysis</h2>
              <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
               <span className="w-2 h-2 rounded-full bg-blue-600 inline-block mr-1"></span> Predicted
               <span className="w-2 h-2 rounded-full bg-gray-400 inline-block ml-3 mr-1"></span> Historical
              </p>
            </div>
          </div>
          
          <div className="flex bg-gray-100 p-1 rounded-lg">
            {['30', '60', '90'].map(days => (
              <button 
                key={days}
                onClick={() => setTimeframe(days)}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                  timeframe === days 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {days}D
              </button>
            ))}
          </div>
        </div>

        <div className="w-full h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorHist" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9CA3AF" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#9CA3AF" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} dy={15} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} dx={-15} />
              <RechartsTooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
              />
              <Area 
                type="monotone" 
                dataKey="historical" 
                stroke="#9ca3af" 
                strokeWidth={3} 
                fillOpacity={1} 
                fill="url(#colorHist)" 
                connectNulls
              />
              <Area 
                type="monotone" 
                dataKey="predicted" 
                stroke="#2563EB" 
                strokeWidth={3} 
                fillOpacity={1} 
                fill="url(#colorPredicted)" 
                strokeDasharray="5 5"
                connectNulls
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detail Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Calendar className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-gray-900">Peak Demand Window</h3>
          </div>
          <p className="text-2xl font-bold text-gray-900 mb-1">Oct 15 - Oct 22</p>
          <p className="text-sm text-gray-500">Expected 15% increase in volume</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-gray-900">Forecast Accuracy</h3>
          </div>
          <p className="text-2xl font-bold text-gray-900 mb-1">94.2%</p>
          <p className="text-sm text-gray-500">Based on past 30 days RMSE</p>
        </div>

         <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <Filter className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-gray-900">Highest Variance</h3>
          </div>
          <p className="text-2xl font-bold text-gray-900 mb-1">Copper Wire</p>
          <p className="text-sm text-gray-500">±12% volatility detected</p>
        </div>
      </div>

    </div>
  );
};

export default DemandForecast;
