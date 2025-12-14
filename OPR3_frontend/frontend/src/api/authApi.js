import http from "./http";

export const register = (username, email, password) =>
    http.post("/api/auth/register", { username, email, password });

export const login = (username, password) =>
    http.post("/api/auth/login", { username, password });
