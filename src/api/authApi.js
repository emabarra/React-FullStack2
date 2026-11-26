import { request } from "./client";

export const login = (username, password) => request("auth/login", "POST", { username, password });
export const registrarse = (username, password) => request("auth/registrarse", "POST", { username, password });