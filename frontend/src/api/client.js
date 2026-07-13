import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
export const CV_URL = import.meta.env.VITE_CV_SERVICE_URL || "http://localhost:8001";

export const api = axios.create({ baseURL: `${API_URL}/api` });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("angaza_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// --- Auth ---
export const signup = (payload) => api.post("/auth/signup", payload).then((r) => r.data);
export const login = (payload) => api.post("/auth/login", payload).then((r) => r.data);
export const socialLogin = (payload) => api.post("/auth/social", payload).then((r) => r.data);
export const me = () => api.get("/auth/me").then((r) => r.data);

// --- Books / Inventory ---
export const getBooks = () => api.get("/books").then((r) => r.data);
export const getLowStock = () => api.get("/books/low-stock").then((r) => r.data);
export const addStock = (bookId, qty) => api.post(`/books/${bookId}/stock`, { qty }).then((r) => r.data);

// --- Marketplace ---
export const searchListings = (params) => api.get("/marketplace/listings", { params }).then((r) => r.data);
export const listingsForBook = (bookId) => api.get(`/marketplace/listings/book/${bookId}`).then((r) => r.data);
export const getSellers = () => api.get("/marketplace/sellers").then((r) => r.data);
export const getSellerStorefront = (id) => api.get(`/marketplace/sellers/${id}`).then((r) => r.data);
export const getTopBooks = (limit = 5) => api.get("/marketplace/top-books", { params: { limit } }).then((r) => r.data);

// --- Orders ---
export const checkout = (payload) => api.post("/orders/checkout", payload).then((r) => r.data);
export const myOrders = () => api.get("/orders/mine").then((r) => r.data);
export const allOrders = () => api.get("/orders").then((r) => r.data);
export const confirmOrder = (id) => api.patch(`/orders/${id}/confirm`).then((r) => r.data);

// --- Wishlist ---
export const getWishlist = () => api.get("/wishlist").then((r) => r.data);
export const toggleWishlist = (bookId) => api.post("/wishlist/toggle", { bookId }).then((r) => r.data);

// --- Ledger ---
export const getLedger = () => api.get("/ledger").then((r) => r.data);
export const verifyLedger = () => api.get("/ledger/verify").then((r) => r.data);

// --- Alerts ---
export const getAlerts = () => api.get("/alerts").then((r) => r.data);
export const sendAlert = (payload) => api.post("/alerts", payload).then((r) => r.data);

// --- Security / CCTV ---
export const getCameras = () => api.get("/security/cameras").then((r) => r.data);

// --- AI Assistant (RAG) ---
export const askAI = (query) => api.post("/ai/ask", { query }).then((r) => r.data);
