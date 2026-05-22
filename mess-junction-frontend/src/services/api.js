import axios from "axios";

const API = axios.create({ baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api" });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("mj_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("mj_token");
      localStorage.removeItem("mj_user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => API.post("/auth/register", data),
  login: (data) => API.post("/auth/login", data),
  getMe: () => API.get("/auth/me"),
  updateProfile: (data) => API.put("/auth/update-profile", data),
  changePassword: (data) => API.put("/auth/change-password", data),
};

export const messAPI = {
  getAll: () => API.get("/messes"),
  getById: (id) => API.get(`/messes/${id}`),
  getMyMess: () => API.get("/messes/my-mess"),
  create: (data) => API.post("/messes", data),
  update: (id, data) => API.put(`/messes/${id}`, data),
};

export const mealPlanAPI = {
  getAll: (messId) => API.get(`/meal-plans${messId ? `?mess_id=${messId}` : ""}`),
  getById: (id) => API.get(`/meal-plans/${id}`),
  create: (data) => API.post("/meal-plans", data),
  update: (id, data) => API.put(`/meal-plans/${id}`, data),
  delete: (id) => API.delete(`/meal-plans/${id}`),
};

export const subscriptionAPI = {
  getMine: () => API.get("/subscriptions/my"),
  getForMess: (messId) => API.get(`/subscriptions/mess/${messId}`),
  subscribe: (data) => API.post("/subscriptions", data),
  cancel: (id) => API.put(`/subscriptions/${id}/cancel`),
  updatePayment: (id, status) => API.put(`/subscriptions/${id}/payment`, { payment_status: status }),
};

export const menuAPI = {
  getItems: (messId) => API.get(`/menu/items?mess_id=${messId}`),
  addItem: (data) => API.post("/menu/items", data),
  updateItem: (id, data) => API.put(`/menu/items/${id}`, data),
  getDaily: (messId, date) => API.get(`/menu/daily?mess_id=${messId}${date ? `&date=${date}` : ""}`),
  setDaily: (data) => API.post("/menu/daily", data),
};

export const leaveAPI = {
  getMine: () => API.get("/leaves/my"),
  request: (data) => API.post("/leaves", data),
  getForMess: (messId) => API.get(`/leaves/mess/${messId}`),
  updateStatus: (id, status) => API.put(`/leaves/${id}/status`, { status }),
};

export const feedbackAPI = {
  get: (messId) => API.get(`/feedback?mess_id=${messId}`),
  add: (data) => API.post("/feedback", data),
  getNotices: (messId) => API.get(`/feedback/notices?mess_id=${messId}`),
  createNotice: (data) => API.post("/feedback/notices", data),
  deleteNotice: (id) => API.delete(`/feedback/notices/${id}`),
};

export default API;
