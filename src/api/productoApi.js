import { request } from "./client";

export const obtenerCategorias = () => request("/api/categoria");
export const obtenerProductos = () => request("/api/categoria/producto");
export const buscarProductoPorId = (idProducto) => request(`/api/categoria/producto/${idProducto}`);
export const agregarProducto = (producto) => request("/api/categoria/producto", "POST", producto);
export const actualizarProducto = (producto) => request("/api/categoria/producto", "PUT", producto);
export const eliminarProducto = (idProducto) => request(`/api/categoria/producto/${idProducto}`, "DELETE");