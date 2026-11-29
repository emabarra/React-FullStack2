import { cerrarSesion, getToken } from "../auth/auth";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export async function request(endpoint, method = "GET", body) {
    if (!API_URL) {
        throw new Error("Falta configurar VITE_API_URL en el archivo .env");
    }

    const token = getToken();
    const isFormData = body instanceof FormData;

    const headers = {};
    if (!isFormData) {
        headers["Content-Type"] = "application/json";
    }
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const cleanEndpoint = String(endpoint || "").replace(/^\/+/, "");
    const url = `${API_URL}/${cleanEndpoint}`;

    const req = await fetch(url, {
        method,
        headers,
        body: body ? (isFormData ? body : JSON.stringify(body)) : undefined
    });

    if (req.status === 401 && token) {
        cerrarSesion();
        window.location.href = "/login";
        return;
    }

    if (!req.ok) {
        throw new Error(`Error: ${req.status}`);
    }

    return req.status === 204 ? null : req.json();
}