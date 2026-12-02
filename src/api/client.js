import { cerrarSesion, getToken } from "../auth/auth";

const API_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");

export async function request(endpoint, method = "GET", body) {
    const token = getToken();
    const isFormData = body instanceof FormData;

    const headers = {};
    if (!isFormData) {
        headers["Content-Type"] = "application/json";
    }
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    let cleanEndpoint = String(endpoint || "").replace(/^\/+/, "");
    if (API_URL.endsWith("/api") && cleanEndpoint.startsWith("api/")) {
        cleanEndpoint = cleanEndpoint.slice(4);
    }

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

    if (req.status === 204) {
        return null;
    }

    const text = await req.text();
    if (!text) {
        return null;
    }

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}