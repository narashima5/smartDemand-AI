import axios from "axios";

// Using the provided uvicorn backend default port
const API_BASE_URL = "http://127.0.0.1:8000/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add a request interceptor to inject the JWT token
apiClient.interceptors.request.use(
  (config) => {
    const userStr = localStorage.getItem("smartDemandUser");
    if (userStr) {
      const user = JSON.parse(userStr);
      if (user.token) {
        config.headers.Authorization = `Bearer ${user.token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

export const loginAPI = async (email, password) => {
  try {
    const response = await apiClient.post("/auth/login", { email, password });
    return response.data;
  } catch (error) {
    if (error.response && error.response.data) {
      throw new Error(error.response.data.detail || "Login failed");
    }
    throw new Error("Login failed");
  }
};

export const registerAPI = async (userData) => {
  try {
    // Map frontend keys to backend expectations if needed
    const payload = {
      email: userData.email,
      password: userData.password,
      industry_name: userData.industryName,
      industry_type: userData.industryType,
      manufacturing_category: userData.manufacturingCategory,
    };

    const response = await apiClient.post("/auth/register", payload);
    return response.data;
  } catch (error) {
    if (error.response && error.response.data) {
      throw new Error(error.response.data.detail || "Registration failed");
    }
    throw new Error("Registration failed");
  }
};

export const getDashboardSummary = async () => {
  try {
    const response = await apiClient.get("/dashboard/summary");
    return response.data;
  } catch (error) {
    console.error("Error fetching dashboard summary:", error);
    throw error;
  }
};

export const getForecast = async (productId = "all") => {
  try {
    const response = await apiClient.get(`/forecast/${productId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching forecast for ${productId}:`, error);
    throw error;
  }
};

export const getInventoryOptimization = async (productId = "all") => {
  try {
    const response = await apiClient.get(
      `/inventory/optimization/${productId}`,
    );
    return response.data;
  } catch (error) {
    console.error(`Error fetching inventory info for ${productId}:`, error);
    throw error;
  }
};

export const getProcurementRecommendations = async (productId = "all") => {
  try {
    const response = await apiClient.get(
      `/procurement/recommendation/${productId}`,
    );
    return response.data;
  } catch (error) {
    console.error(`Error fetching procurement for ${productId}:`, error);
    throw error;
  }
};

export const triggerLoginAlerts = async (email) => {
  try {
    const response = await apiClient.post("/notifications/login-alerts", {
      email,
    });
    return response.data;
  } catch (error) {
    console.error("Error triggering login alerts:", error);
    throw error;
  }
};

// Database Sync API Calls
export const getSuppliers = async () => {
  try {
    const response = await apiClient.get("/inventory/suppliers");
    return response.data;
  } catch (error) {
    console.error("Error fetching suppliers:", error);
    throw error;
  }
};

export const getInventoryList = async () => {
  try {
    const response = await apiClient.get("/inventory/status");
    return response.data;
  } catch (error) {
    console.error("Error fetching inventory list:", error);
    throw error;
  }
};

export const addStock = async (productId, quantity) => {
  try {
    const response = await apiClient.post("/inventory/add-stock", {
      product_id: productId,
      quantity,
    });
    return response.data;
  } catch (error) {
    console.error("Error adding stock:", error);
    throw error;
  }
};

export const addNewProduct = async (productData) => {
  try {
    const response = await apiClient.post(
      "/inventory/new-product",
      productData,
    );
    return response.data;
  } catch (error) {
    console.error("Error adding new product:", error);
    throw error;
  }
};

export const getProcurementOrders = async () => {
  try {
    const response = await apiClient.get("/procurement/orders");
    return response.data;
  } catch (error) {
    console.error("Error fetching procurement orders:", error);
    throw error;
  }
};

export const approveProcurementOrder = async (orderId) => {
  try {
    const response = await apiClient.put(
      `/procurement/orders/${orderId}/approve`,
    );
    return response.data;
  } catch (error) {
    console.error("Error approving order:", error);
    throw error;
  }
};

export const updateProcurementOrder = async (
  orderId,
  quantity,
  supplierName,
) => {
  try {
    const response = await apiClient.put(`/procurement/orders/${orderId}`, {
      quantity: quantity,
      supplier_name: supplierName,
    });
    return response.data;
  } catch (error) {
    console.error("Error updating order:", error);
    throw error;
  }
};

export const askChatbot = async (message) => {
  try {
    const response = await apiClient.post("/chatbot/ask", { message });
    return response.data;
  } catch (error) {
    console.error("Error asking chatbot:", error);
    throw error;
  }
};

export default {
  loginAPI,
  registerAPI,
  getDashboardSummary,
  getForecast,
  getInventoryOptimization,
  getProcurementRecommendations,
  triggerLoginAlerts,
  getInventoryList,
  getSuppliers,
  addStock,
  addNewProduct,
  getProcurementOrders,
  approveProcurementOrder,
  updateProcurementOrder,
  askChatbot,
};
