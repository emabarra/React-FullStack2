import { request } from "./client";

export const login = (username, password) => request("api/auth/login", "POST", { username, password });
export const registrarse = (datosUsuario) => request("api/auth/registro", "POST", datosUsuario);