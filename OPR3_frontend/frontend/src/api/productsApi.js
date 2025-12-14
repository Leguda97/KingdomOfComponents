import http from "./http";

export const getProducts = () => http.get("/api/products");
export const createProduct = (payload) => http.post("/api/products", payload);
