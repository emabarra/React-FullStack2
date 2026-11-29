import { request } from "./client";

export const obtenerUsuarios = () => request("/api/usuarios");
export const buscarUsuarioPorId = (id) => request(`/api/usuarios/${id}`);
export const agregarUsuario = (usuario) => request("/api/usuarios", "POST", usuario);
export const actualizarUsuario = (usuario) => request("/api/usuarios", "PUT", usuario);
export const eliminarUsuario = (id) => request(`/api/usuarios/${id}`, "DELETE");