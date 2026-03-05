import React, { useState, useMemo, useEffect } from 'react';
import { Package, Search, Filter, AlertCircle, ArrowUp, ArrowDown, X, Plus } from 'lucide-react';
import api from '../services/api';

const StatusBadge = ({ status }) => {
  const styles = {
    Healthy: 'bg-emerald-100 text-emerald-700',
    Warning: 'bg-amber-100 text-amber-700',
    Critical: 'bg-red-100 text-red-700'
  };
  const resolvedStyle = styles[status] || 'bg-gray-100 text-gray-700';
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${resolvedStyle}`}>
      {status}
    </span>
  );
};

const StockProgressBar = ({ current, safety }) => {
  const max = safety * 3;
  const percentage = Math.min(100, Math.max(5, (current / max) * 100));
  
  let color = 'bg-emerald-500';
  if (current <= safety) color = 'bg-red-500';
  else if (current <= safety * 1.5) color = 'bg-amber-500';

  return (
    <div className="flex items-center gap-3">
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div className={`${color} h-2 rounded-full transition-all duration-500`} style={{ width: `${percentage}%` }}></div>
      </div>
      <span className="text-xs font-medium text-gray-500 w-10 text-right">{current}</span>
    </div>
  );
};

const InventoryMonitoring = () => {
  const [data, setData] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Add Stock Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newStockProduct, setNewStockProduct] = useState('');
  const [newStockQty, setNewStockQty] = useState('');

  // Register New Product Modal State
  const [isNewProductModalOpen, setIsNewProductModalOpen] = useState(false);
  const [newProductForm, setNewProductForm] = useState({
    product_name: '',
    category: 'Electronics',
    supplier_name: '',
    lead_time_days: 7,
    current_stock: 0,
    reorder_point: 100,
    safety_stock: 50
  });

  const searchInputRef = React.useRef(null);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [inventoryList, suppliersList] = await Promise.all([
        api.getInventoryList(),
        api.getSuppliers()
      ]);
      setData(inventoryList);
      setSuppliers(suppliersList);
      
      if (inventoryList.length > 0 && !newStockProduct) {
        setNewStockProduct(inventoryList[0].id);
      }
      if (suppliersList.length > 0) {
        setNewProductForm(prev => ({ ...prev, supplier_name: suppliersList[0].name }));
      }
    } catch (error) {
      console.error("Failed to fetch inventory or suppliers", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredData = useMemo(() => {
    return data.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [data, searchTerm]);

  const handleAddStock = async (e) => {
    e.preventDefault();
    const productId = parseInt(newStockProduct);
    const qty = parseInt(newStockQty) || 0;
    
    if (qty > 0) {
      try {
        await api.addStock(productId, qty);
        await fetchData(); // Refresh data
      } catch (error) {
        console.error("Failed to add stock", error);
      }
    }
    
    setIsAddModalOpen(false);
    setNewStockQty('');
  };

  const handleRegisterProduct = async (e) => {
    e.preventDefault();
    try {
      await api.addNewProduct({
        ...newProductForm,
        lead_time_days: parseInt(newProductForm.lead_time_days),
        current_stock: parseInt(newProductForm.current_stock),
        reorder_point: parseInt(newProductForm.reorder_point),
        safety_stock: parseInt(newProductForm.safety_stock)
      });
      await fetchData(); // Refresh table to show new product
      setIsNewProductModalOpen(false);
      // Reset form
      const savedName = newProductForm.product_name;
      setNewProductForm(prev => ({
        ...prev,
        product_name: '',
        current_stock: 0,
        reorder_point: 100,
        safety_stock: 50
      }));
      alert(`Success: Product "${savedName}" has been added to inventory!`);
    } catch (error) {
      console.error("Failed to register new product", error);
      alert("Error: Failed to register product. Please check your inputs or try again.");
    }
  };

  return (
    <div className="space-y-6 relative">
      {/* Add Stock Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-gray-800/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-600" /> Receive Stock
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddStock} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                <select 
                  value={newStockProduct}
                  onChange={(e) => setNewStockProduct(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  {data.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity Received</label>
                <input 
                  type="number" 
                  required
                  min="1"
                  value={newStockQty}
                  onChange={(e) => setNewStockQty(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g. 500"
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700">Update Stock</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register New Product Modal */}
      {isNewProductModalOpen && (
        <div className="fixed inset-0 bg-gray-800/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Package className="w-5 h-5 text-emerald-600" /> Register New Product
              </h3>
              <button onClick={() => setIsNewProductModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRegisterProduct} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
                  <input 
                    type="text" required
                    value={newProductForm.product_name}
                    onChange={(e) => setNewProductForm({...newProductForm, product_name: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select 
                    value={newProductForm.category}
                    onChange={(e) => setNewProductForm({...newProductForm, category: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Energy">Energy</option>
                    <option value="Raw Materials">Raw Materials</option>
                    <option value="Materials">Materials</option>
                    <option value="Software">Software</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                  <input 
                    type="text"
                    required
                    list="supplier-options"
                    value={newProductForm.supplier_name}
                    onChange={(e) => setNewProductForm({...newProductForm, supplier_name: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Type or select supplier"
                  />
                  <datalist id="supplier-options">
                    {suppliers.map(s => <option key={s.id} value={s.name} />)}
                  </datalist>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Lead Time (Days)</label>
                  <input 
                    type="number" required min="1"
                    value={newProductForm.lead_time_days}
                    onChange={(e) => setNewProductForm({...newProductForm, lead_time_days: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Initial Stock</label>
                  <input 
                    type="number" required min="0"
                    value={newProductForm.current_stock}
                    onChange={(e) => setNewProductForm({...newProductForm, current_stock: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reorder Point</label>
                  <input 
                    type="number" required min="1"
                    value={newProductForm.reorder_point}
                    onChange={(e) => setNewProductForm({...newProductForm, reorder_point: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Safety Stock</label>
                  <input 
                    type="number" required min="1"
                    value={newProductForm.safety_stock}
                    onChange={(e) => setNewProductForm({...newProductForm, safety_stock: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsNewProductModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700">Register Product</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Inventory Status</h1>
          <p className="text-sm text-gray-500 mt-1">Monitor real-time stock levels across all categories.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsNewProductModalOpen(true)}
            className="flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Product</span>
          </button>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            <Package className="w-4 h-4" />
            <span className="hidden sm:inline">Add Stock</span>
          </button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-1">Total Items</div>
          <div className="text-2xl font-bold text-gray-900">{1243 + data.length}</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-red-100 p-5">
          <div className="text-red-500 text-xs font-medium uppercase tracking-wider mb-1 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> Critical Stock
          </div>
          <div className="text-2xl font-bold text-red-600">
            {data.filter(item => item.status === 'Critical').length}
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-amber-100 p-5">
          <div className="text-amber-500 text-xs font-medium uppercase tracking-wider mb-1">Running Low</div>
          <div className="text-2xl font-bold text-amber-600">
            {data.filter(item => item.status === 'Warning').length}
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-emerald-100 p-5">
          <div className="text-emerald-500 text-xs font-medium uppercase tracking-wider mb-1">Healthy</div>
          <div className="text-2xl font-bold text-emerald-600">
            {1186 + data.filter(item => item.status === 'Healthy').length}
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div className="relative w-full max-w-sm">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="w-4 h-4 text-gray-400" />
            </div>
            <input 
              ref={searchInputRef}
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full p-2 pl-9 text-sm text-gray-900 bg-white rounded-lg border border-gray-200 focus:ring-blue-500 focus:border-blue-500" 
              placeholder="Search products by name or category..." 
            />
          </div>
        </div>

        {/* Table Wrapper */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-100">
              <tr>
                <th scope="col" className="px-6 py-4 font-semibold tracking-wider">Product Name</th>
                <th scope="col" className="px-6 py-4 font-semibold tracking-wider">Category</th>
                <th scope="col" className="px-6 py-4 font-semibold tracking-wider w-48">Stock Level</th>
                <th scope="col" className="px-6 py-4 font-semibold tracking-wider text-right">Safety Stock</th>
                <th scope="col" className="px-6 py-4 font-semibold tracking-wider text-right">Reorder Point</th>
                <th scope="col" className="px-6 py-4 font-semibold tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredData.map((item) => (
                <tr key={item.id} className="bg-white hover:bg-blue-50/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{item.name}</span>
                      {item.trend === 'down' && <ArrowDown className="w-3 h-3 text-red-500" />}
                      {item.trend === 'up' && <ArrowUp className="w-3 h-3 text-emerald-500" />}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600 font-medium">
                    {item.category}
                  </td>
                  <td className="px-6 py-4">
                    <StockProgressBar current={item.stock} safety={item.safetyStock} />
                  </td>
                  <td className="px-6 py-4 text-right text-gray-600">
                    {item.safetyStock}
                  </td>
                  <td className="px-6 py-4 text-right text-gray-600">
                    {item.reorderPoint}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={item.status} />
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-gray-500">No products found matching your search.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination mock */}
        <div className="p-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500 bg-gray-50/50">
          <div>Showing 1 to {filteredData.length} of {data.length} entries</div>
          <div className="flex gap-1">
            <button className="px-3 py-1 border border-gray-200 rounded text-gray-400 cursor-not-allowed bg-white">Previous</button>
            <button className="px-3 py-1 bg-blue-600 text-white rounded font-medium">1</button>
            <button className="px-3 py-1 border border-gray-200 rounded hover:bg-gray-50 bg-white">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryMonitoring;
