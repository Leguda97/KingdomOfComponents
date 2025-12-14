import http from "./http";

export const getOrders = () => http.get("/api/orders");
export const getOrder = (id) => http.get(`/api/orders/${id}`);

export const getOrdersAdmin = () => http.get("/api/admin/orders");
export const getOrderAdmin = (id) => http.get(`/api/admin/orders/${id}`);
export const updateOrderStatusAdmin = (id, status) =>
    http.put(`/api/admin/orders/${id}/status`, { status });
