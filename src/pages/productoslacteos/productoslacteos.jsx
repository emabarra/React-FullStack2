import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import styles from "./productoslacteos.module.css";
import Navbar_tienda from "../../components/navbar/navbar";
import App_alert from "../../components/alert/alert";
import { obtenerCategorias } from "../../api/productoApi";

const LLAVE_CARRITO = "carrito";

const IMAGENES_POR_CODIGO = {
    PL001: "/imagenes/yogurt.jpg",
    PL002: "/imagenes/quesillo.jpg",
    PL003: "/imagenes/mantequilla.jpg",
};

const IMAGEN_POR_DEFECTO = "/imagenes/yogurt.jpg";

function ProductosLacteos() {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [carrito, setCarrito] = useState([]);
    const [mensajeCompra, setMensajeCompra] = useState("");

    const [showAlert, setShowAlert] = useState(false);
    const [msgAlert, setMsgAlert] = useState("");
    const [disenoAlert, setDisenoAlert] = useState("primary");

    useEffect(() => {
        const storageActual = localStorage.getItem(LLAVE_CARRITO);
        if (storageActual) {
            try {
                setCarrito(JSON.parse(storageActual));
            } catch {
                setCarrito([]);
            }
        }
    }, []);

    useEffect(() => {
        async function cargarLacteos() {
            try {
                setCargando(true);
                const categorias = await obtenerCategorias();
                const listaCats = Array.isArray(categorias) ? categorias : [];

                const catLacteos = listaCats.find((cat) => {
                    const nombre = String(cat.nombre_categoria || "")
                        .trim()
                        .toLowerCase()
                        .normalize("NFD")
                        .replace(/[\u0300-\u036f]/g, "");
                    return nombre === "producto lacteo" || nombre === "productos lacteos";
                });

                const prodsCat = Array.isArray(catLacteos?.productos) ? catLacteos.productos : [];
                const normalizados = prodsCat.map((p) => {
                    const codigo = String(p.codigoProducto || "").trim().toUpperCase();
                    return {
                        id: p.id_productos,
                        codigo,
                        nombre: p.nombreProducto,
                        precio: Number(p.precioProductos ?? 0),
                        stock: Number(p.stockProducto ?? 0),
                        descripcion: p.descripcionProducto || "",
                        imagen: IMAGENES_POR_CODIGO[codigo] || IMAGEN_POR_DEFECTO,
                    };
                });

                setProductos(normalizados);
            } catch (error) {
                console.error("Error al cargar productos lácteos:", error);
                setDisenoAlert("danger");
                setMsgAlert("No se pudieron cargar los productos desde la base de datos.");
                setShowAlert(true);
            } finally {
                setCargando(false);
            }
        }

        cargarLacteos();
    }, []);

    const guardarYActualizarCarrito = (nuevoCarrito) => {
        setCarrito(nuevoCarrito);
        localStorage.setItem(LLAVE_CARRITO, JSON.stringify(nuevoCarrito));
    };

    function agregarAlCarrito(producto) {
        const precioUnitario = Number(producto.precio ?? producto.precioPor500g ?? 0);
        const itemParaCarrito = {
            ...producto,
            precioCalculado: precioUnitario,
        };
        const nuevoCarrito = [...carrito, itemParaCarrito];
        guardarYActualizarCarrito(nuevoCarrito);
        setMensajeCompra("");
    }

    function eliminarDelCarrito(indexEliminar) {
        const nuevoCarrito = carrito.filter((_, index) => index !== indexEliminar);
        guardarYActualizarCarrito(nuevoCarrito);
    }

    function finalizarCompra() {
        if (carrito.length === 0) {
            setDisenoAlert("warning");
            setMsgAlert("El carrito no debe estar vacio.");
            setShowAlert(true);
            return;
        }

        setMensajeCompra("¡Gracias por tu compra! Tu pedido ha sido procesado exitosamente.");
        guardarYActualizarCarrito([]);
    }

    const total = carrito.reduce(
        (sum, item) => sum + Number(item.precioCalculado ?? item.precio ?? item.precioPorKg ?? item.precioPor500g ?? 0),
        0
    );

    return (
        <>
            <Navbar_tienda />
            <App_alert
                mostrarAlerta={showAlert}
                cerrarAlerta={() => setShowAlert(false)}
                variant={disenoAlert}
                msg={msgAlert}
            />

            <main>
                <section className={styles.descProducto}>
                    <div className={styles.contenedorDesc}>
                        <h2>Productos Lácteos</h2>
                        <p>
                            Los productos lácteos de HuertoHogar provienen de granjas locales que se dedican a la producción
                            responsable y de calidad. Ofrecemos una gama de leches, yogures y otros derivados que conservan su
                            frescura y sabor auténtico. Ricos en calcio y nutrientes esenciales, nuestros lácteos son perfectos
                            para complementar una dieta equilibrada.
                        </p>
                    </div>
                </section>

                <section className={styles.seccionCarrito}>
                    <h2>Carrito de Compras</h2>
                    {carrito.length === 0 ? (
                        <p className="text-muted">El carrito está vacío.</p>
                    ) : (
                        <ul className={styles.listaCarrito}>
                            {carrito.map((item, index) => (
                                <li key={`${item.id}-${index}`} className={styles.itemCarrito}>
                                    <span>
                                        {item.nombre} - $
                                        {Number(item.precioCalculado ?? item.precio ?? item.precioPorKg ?? item.precioPor500g ?? 0).toLocaleString()}
                                    </span>
                                    <button
                                        className="btn btn-sm btn-outline-danger"
                                        onClick={() => eliminarDelCarrito(index)}
                                    >
                                        Eliminar
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}

                    <p className={styles.totalCarrito}>Total: ${total.toLocaleString()}</p>

                    <button className="btn btn-success" onClick={finalizarCompra}>
                        Finalizar compra
                    </button>

                    {mensajeCompra && <div className="mt-3 text-success fw-bold">{mensajeCompra}</div>}
                </section>

                <section>
                    <div className={styles.contenedorCard}>
                        {cargando ? (
                            <p className="text-muted">Cargando productos lácteos...</p>
                        ) : productos.length === 0 ? (
                            <p className="text-muted">No hay productos registrados en esta categoría.</p>
                        ) : (
                            productos.map((prod) => (
                                <div key={prod.id} className={styles.card}>
                                    <h3>{prod.nombre}</h3>
                                    <img src={prod.imagen} alt={prod.nombre} />
                                    <p className={styles.precioStock}>
                                        Precio: ${Number(prod.precio).toLocaleString()}
                                    </p>
                                    <p className={styles.precioStock}>
                                        Stock: {prod.stock} unidades de 500g
                                    </p>
                                    <p>{prod.descripcion}</p>
                                    <div className={styles.contenedorBtn}>
                                        <button
                                            className="btn btn-success"
                                            onClick={() => agregarAlCarrito(prod)}
                                        >
                                            Agregar al carrito
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </main>

            <footer className={styles.footer}>
                <div className={styles.footerContenido}>
                    <p>&copy; Sitio web realizado por YZ spa - Versión 1.0</p>
                    <a href="#"><i className="bi bi-instagram"></i> Instagram</a>{" "}
                    <a href="#"><i className="bi bi-tiktok"></i> Tiktok</a>{" "}
                    <a href="#"><i className="bi bi-facebook"></i> Facebook</a>{" "}
                    <Link to="/contacto">
                        <i className="bi bi-telephone-fill"></i> Contacto
                    </Link>
                </div>
            </footer>
        </>
    );
}

export default ProductosLacteos;