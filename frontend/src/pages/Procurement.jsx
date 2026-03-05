import React, { useState, useEffect } from 'react';
import { ShoppingCart, AlertTriangle, ShieldCheck, Clock, CheckCircle2, X } from 'lucide-react';
import api from '../services/api';
import { formatCurrency, formatNumber } from '../utils/formatters';

const RiskBadge = ({ level }) => {
  const styles = {
    Low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Medium: 'bg-amber-50 text-amber-700 border-amber-200',
    High: 'bg-red-50 text-red-700 border-red-200'
  };
  
  const icons = {
    Low: <ShieldCheck className="w-3 h-3 mr-1" />,
    Medium: <Clock className="w-3 h-3 mr-1" />,
    High: <AlertTriangle className="w-3 h-3 mr-1" />
  };

  return (
    <span className={`flex items-center w-max px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[level] || styles.Medium}`}>
      {icons[level] || icons.Medium} {level || 'Medium'} Risk
    </span>
  );
};

const Procurement = () => {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState('');
  
  // Edit Modal State
  const [editingId, setEditingId] = useState(null);
  const [editQty, setEditQty] = useState('');
  const [editSupplier, setEditSupplier] = useState('');

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const orders = await api.getProcurementOrders();
      setData(orders);
    } catch (error) {
      console.error("Failed to fetch procurement orders", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleApprove = async (id) => {
    try {
      await api.approveProcurementOrder(id);
      await fetchOrders(); // Refresh to catch status update
      setToastMessage('Purchase order successfully approved and sent to supplier.');
      setTimeout(() => setToastMessage(''), 3000);
    } catch (error) {
      console.error("Failed to approve order", error);
    }
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setEditQty(item.quantity.toString());
    setEditSupplier(item.supplier);
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    try {
      const newQty = parseInt(editQty);
      await api.updateProcurementOrder(editingId, newQty, editSupplier);
      await fetchOrders(); // Refresh to catch new quantity/supplier/cost
      setEditingId(null);
    } catch (error) {
      console.error("Failed to update order", error);
    }
  };

  const pendingItems = data.filter(r => r.status === 'pending');
  const highRiskItems = pendingItems.filter(r => r.risk === 'High');

  return (
    <div className="space-y-6 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-white border border-emerald-100 shadow-lg rounded-xl p-4 flex items-start gap-3 animate-in slide-in-from-right-8 duration-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5" />
          <div>
            <h4 className="font-semibold text-gray-900 text-sm">Order Approved</h4>
            <p className="text-gray-600 text-sm">{toastMessage}</p>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingId && (
        <div className="fixed inset-0 bg-gray-800/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">Edit Purchase Order</h3>
              <button onClick={() => setEditingId(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveEdit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                <input 
                  type="text" 
                  required
                  value={editSupplier}
                  onChange={(e) => setEditSupplier(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                <input 
                  type="number" 
                  required
                  min="1"
                  value={editQty}
                  onChange={(e) => setEditQty(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setEditingId(null)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Procurement Recommendations</h1>
        <p className="text-sm text-gray-500 mt-1">AI-generated purchase orders based on demand forecasts and current inventory.</p>
      </div>

      {/* Urgent Action Cards */}
      {highRiskItems.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {highRiskItems.map((rec) => (
            <div key={`urgent-${rec.id}`} className="bg-red-50/50 rounded-2xl border border-red-100 p-6 flex flex-col justify-between relative overflow-hidden group hover:bg-red-50 transition-colors">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-bl-[100px] -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
              
              <div className="flex justify-between items-start mb-6 z-10">
                <div className="flex gap-4 items-start">
                  <div className="p-3 bg-red-100 text-red-600 rounded-xl">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">{rec.product}</h3>
                    <p className="text-red-600 text-sm font-medium">Order by {rec.date} to prevent stockout</p>
                  </div>
                </div>
                <RiskBadge level={rec.risk} />
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6 z-10">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Quantity</p>
                  <p className="font-semibold text-gray-900">{formatNumber(rec.quantity)} units</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Supplier</p>
                  <p className="font-semibold text-gray-900 truncate">{rec.supplier}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Est. Cost</p>
                  <p className="font-semibold text-gray-900">{formatCurrency(rec.cost)}</p>
                </div>
              </div>

              <div className="flex gap-3 z-10">
                <button 
                  onClick={() => handleApprove(rec.id)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-xl font-medium transition-colors shadow-sm flex justify-center items-center gap-2"
                >
                  <ShoppingCart className="w-4 h-4" /> Approve Order
                </button>
                <button 
                  onClick={() => openEditModal(rec)}
                  className="px-4 py-2.5 bg-white border border-red-200 text-red-700 rounded-xl font-medium hover:bg-red-50 transition-colors"
                >
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* All Recommendations Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mt-8">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Upcoming Replenishments</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-100">
              <tr>
                <th scope="col" className="px-6 py-4 font-semibold tracking-wider">Product</th>
                <th scope="col" className="px-6 py-4 font-semibold tracking-wider">Supplier</th>
                <th scope="col" className="px-6 py-4 font-semibold tracking-wider text-right">Qty</th>
                <th scope="col" className="px-6 py-4 font-semibold tracking-wider text-right">Est. Cost</th>
                <th scope="col" className="px-6 py-4 font-semibold tracking-wider">Recommended Date</th>
                <th scope="col" className="px-6 py-4 font-semibold tracking-wider">Risk Level</th>
                <th scope="col" className="px-6 py-4 font-semibold tracking-wider">Status</th>
                <th scope="col" className="px-6 py-4 font-semibold tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.map((rec) => (
                <tr key={rec.id} className="bg-white hover:bg-gray-50/50 transition-colors group">
                  <td className="px-6 py-4 font-medium text-gray-900">{rec.product}</td>
                  <td className="px-6 py-4 text-gray-600">{rec.supplier}</td>
                  <td className="px-6 py-4 text-right font-medium text-gray-900">{formatNumber(rec.quantity)}</td>
                  <td className="px-6 py-4 text-right text-gray-600">{formatCurrency(rec.cost)}</td>
                  <td className="px-6 py-4 text-gray-600">{rec.date}</td>
                  <td className="px-6 py-4">
                    <RiskBadge level={rec.risk} />
                  </td>
                  <td className="px-6 py-4">
                    {rec.status === 'approved' ? (
                      <span className="flex items-center text-emerald-600 font-medium text-xs">
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Approved
                      </span>
                    ) : (
                      <span className="flex items-center text-gray-500 font-medium text-xs">
                         Pending
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {rec.status === 'pending' && (
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100">
                         <button onClick={() => openEditModal(rec)} className="text-gray-500 hover:text-blue-600 px-2 font-medium">Edit</button>
                         <button onClick={() => handleApprove(rec.id)} className="text-blue-600 font-medium hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-lg transition-colors">
                           Approve
                         </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Procurement;
