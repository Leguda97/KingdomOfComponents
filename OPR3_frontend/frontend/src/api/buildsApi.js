import http from "./http";

export const getBuilds = () => http.get("/api/builds");
export const createBuild = (name) => http.post("/api/builds", { name });

export const getBuild = (id) => http.get(`/api/builds/${id}`);
export const addBuildItem = (id, productId, quantity) =>
    http.post(`/api/builds/${id}/items`, { productId, quantity });
export const removeBuildItem = (id, itemId) =>
    http.delete(`/api/builds/${id}/items/${itemId}`);

export const getCompatibility = (id) => http.get(`/api/builds/${id}/compatibility`);
export const validateBuild = (id) => http.get(`/api/builds/${id}/validate`);
export const getBuildSummary = (id) => http.get(`/api/builds/${id}/summary`);
export const checkoutBuild = (id) => http.post(`/api/builds/${id}/checkout`);
