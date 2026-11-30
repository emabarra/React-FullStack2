import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Form from "react-bootstrap/Form";
import InputGroup from "react-bootstrap/InputGroup";
import styles from "./gestionprod.module.css";
import Navbar_Admin from "../../components/navbarAdmin/navbarAdmin";
import App_alert from "../../components/alert/alert";
import {
  obtenerCategorias,
  obtenerProductos,
  buscarProductoPorId,
  agregarProducto,
  actualizarProducto,
  eliminarProducto,
} from "../../api/productoApi";

const ITEMS_POR_PAGINA = 10;

const formInicial = {
  id_productos: null,
  idCategoria: "",
  codigo: "",
  nombre: "",
  descripcion: "",
  precio: "",
  stock: "",
  stockCrit: "",
};

function GestionProductos() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [paginaActual, setPaginaActual] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  const [formProd, setFormProd] = useState(formInicial);
  const [codigoPE, setCodigoPE] = useState("");

  const [mostrarAlerta, setMostrarAlerta] = useState(false);
  const [variant, setVariant] = useState("danger");
  const [msg, setMsg] = useState("");

  const lanzarAlerta = (tipoVariant, mensaje) => {
    setVariant(tipoVariant);
    setMsg(mensaje);
    setMostrarAlerta(true);
  };

  const cargarDatos = async () => {
    try {
      setCargando(true);
      const [prodsData, catsData] = await Promise.all([
        obtenerProductos(),
        obtenerCategorias(),
      ]);

      const listaProds = Array.isArray(prodsData) ? prodsData : [];
      const listaCats = Array.isArray(catsData) ? catsData : [];

      setProductos(listaProds);
      setCategorias(listaCats);
      setPaginaActual(1);

      if (listaCats.length > 0) {
        const primerId = listaCats[0].idCategoria ?? listaCats[0].id_categoria;
        setFormProd((prev) => ({
          ...prev,
          idCategoria: prev.idCategoria || String(primerId),
        }));
      }
    } catch (error) {
      console.error("Error al cargar productos:", error);
      lanzarAlerta("danger", "No se pudieron cargar los productos desde la base de datos.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const totalPaginas = Math.max(1, Math.ceil(productos.length / ITEMS_POR_PAGINA));
  const indiceInicio = (paginaActual - 1) * ITEMS_POR_PAGINA;
  const productosPaginados = productos.slice(indiceInicio, indiceInicio + ITEMS_POR_PAGINA);

  useEffect(() => {
    if (paginaActual > totalPaginas) {
      setPaginaActual(totalPaginas);
    }
  }, [paginaActual, totalPaginas]);

  const handleChange = (e) => {
    setFormProd({
      ...formProd,
      [e.target.name]: e.target.value,
    });
  };

  const handleBuscar = async () => {
    const codBuscado = formProd.codigo.trim().toLowerCase();
    if (!codBuscado) {
      lanzarAlerta("danger", "Ingresa un código de producto para buscar.");
      return;
    }

    const encontradoLocal = productos.find(
      (p) => String(p.codigoProducto ?? "").trim().toLowerCase() === codBuscado
    );

    if (!encontradoLocal) {
      lanzarAlerta("danger", "No se encontró ningún producto con ese código.");
      return;
    }

    try {
      const detalle = await buscarProductoPorId(encontradoLocal.id_productos);
      const base = detalle || encontradoLocal;
      setFormProd((prev) => ({
        ...prev,
        id_productos: base.id_productos ?? null,
        codigo: base.codigoProducto ?? "",
        nombre: base.nombreProducto ?? "",
        descripcion: base.descripcionProducto ?? "",
        precio: String(base.precioProductos ?? ""),
        stock: String(base.stockProducto ?? ""),
        stockCrit: String(base.stockCritico ?? ""),
      }));
      lanzarAlerta("success", "Producto encontrado y cargado en el formulario.");
    } catch (error) {
      console.error("Error al buscar producto por ID:", error);
      setFormProd((prev) => ({
        ...prev,
        id_productos: encontradoLocal.id_productos ?? null,
        codigo: encontradoLocal.codigoProducto ?? "",
        nombre: encontradoLocal.nombreProducto ?? "",
        descripcion: encontradoLocal.descripcionProducto ?? "",
        precio: String(encontradoLocal.precioProductos ?? ""),
        stock: String(encontradoLocal.stockProducto ?? ""),
        stockCrit: String(encontradoLocal.stockCritico ?? ""),
      }));
      lanzarAlerta("success", "Producto encontrado y cargado en el formulario.");
    }
  };

  const handleGuardar = async (e) => {
    e.preventDefault();

    if (formProd.codigo.trim().length < 3) {
      lanzarAlerta("danger", "El código del producto debe tener al menos 3 caracteres.");
      return;
    }

    if (!formProd.nombre.trim() || formProd.nombre.length > 100) {
      lanzarAlerta("danger", "El nombre es obligatorio y no puede superar los 100 caracteres.");
      return;
    }

    if (Number(formProd.precio) < 0 || formProd.precio === "") {
      lanzarAlerta("danger", "El precio del producto debe ser un número positivo o 0.");
      return;
    }

    if (Number(formProd.stock) < 0 || formProd.stock === "") {
      lanzarAlerta("danger", "El stock del producto debe ser un número positivo o 0.");
      return;
    }

    if (!formProd.idCategoria) {
      lanzarAlerta("danger", "Debes seleccionar una categoría.");
      return;
    }

    const esEdicion = formProd.id_productos !== null && formProd.id_productos !== undefined;

    try {
      setGuardando(true);

      if (esEdicion) {
        const payloadActualizar = {
          idProductos: Number(formProd.id_productos),
          idCategoria: Number(formProd.idCategoria),
          codigoProducto: formProd.codigo.trim(),
          nombreProducto: formProd.nombre.trim(),
          descripcionProducto: formProd.descripcion.trim(),
          precioProductos: Number(formProd.precio),
          stockProducto: Number(formProd.stock),
          stockCritico: Number(formProd.stockCrit || 0),
        };
        await actualizarProducto(payloadActualizar);
        lanzarAlerta("success", "¡Producto modificado correctamente!");
      } else {
        const payloadAgregar = {
          idCategoria: Number(formProd.idCategoria),
          codigoProducto: formProd.codigo.trim(),
          nombreProducto: formProd.nombre.trim(),
          descripcionProducto: formProd.descripcion.trim(),
          precioProductos: Number(formProd.precio),
          stockProducto: Number(formProd.stock),
          stockCritico: Number(formProd.stockCrit || 0),
        };
        await agregarProducto(payloadAgregar);
        lanzarAlerta("success", "¡Producto agregado correctamente!");
      }

      const primerId = categorias[0]
        ? String(categorias[0].idCategoria ?? categorias[0].id_categoria)
        : "";
      setFormProd({ ...formInicial, idCategoria: primerId });
      await cargarDatos();
    } catch (error) {
      console.error("Error al guardar producto:", error);
      lanzarAlerta("danger", "No se pudo guardar el producto. Revisa los datos.");
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (e) => {
    e.preventDefault();
    const codBuscado = codigoPE.trim().toLowerCase();
    if (codBuscado.length < 3) {
      lanzarAlerta("danger", "El código a eliminar debe tener al menos 3 caracteres.");
      return;
    }

    const objetivo = productos.find(
      (p) => String(p.codigoProducto ?? "").trim().toLowerCase() === codBuscado
    );

    if (!objetivo) {
      lanzarAlerta("danger", "No existe un producto registrado con ese código.");
      return;
    }

    try {
      setEliminando(true);
      await eliminarProducto(objetivo.id_productos);
      lanzarAlerta("success", "¡Producto eliminado correctamente!");
      setCodigoPE("");
      if (formProd.id_productos === objetivo.id_productos) {
        setFormProd(formInicial);
      }
      await cargarDatos();
    } catch (error) {
      console.error("Error al eliminar producto:", error);
      lanzarAlerta("danger", "No se pudo eliminar el producto.");
    } finally {
      setEliminando(false);
    }
  };

  return (
    <>
      <Navbar_Admin />

      <App_alert
        mostrarAlerta={mostrarAlerta}
        cerrarAlerta={() => setMostrarAlerta(false)}
        variant={variant}
        msg={msg}
      />

      <main className="py-4">
        <section className="mb-5">
          <div className="container-lg">
            <div className="text-center mt-2">
              <h2 className="text-dark">Lista de productos</h2>
              <div className="card shadow-sm border mt-3 text-start">
                <div className="card-body">
                  {cargando ? (
                    <p className="text-muted text-center mb-0">Cargando productos...</p>
                  ) : productos.length === 0 ? (
                    <p className="text-muted text-center mb-0">
                      No hay productos registrados en la base de datos.
                    </p>
                  ) : (
                    <>
                      <div className="list-group list-group-flush">
                        {productosPaginados.map((prod) => (
                          <div
                            key={prod.id_productos ?? prod.codigoProducto}
                            className="list-group-item list-group-item-action flex-column align-items-start"
                          >
                            <div className="d-flex w-100 justify-content-between">
                              <h5 className="mb-1 text-success fw-bold">{prod.codigoProducto}</h5>
                              <small className="text-muted">Stock: {prod.stockProducto}</small>
                            </div>
                            <p className="mb-1 fw-bold text-dark">{prod.nombreProducto}</p>
                            <small className="text-muted d-block">{prod.descripcionProducto}</small>
                            <small className="fw-semibold text-primary">
                              Precio: ${Number(prod.precioProductos).toLocaleString()} | Stock crítico:{" "}
                              {prod.stockCritico}
                            </small>
                          </div>
                        ))}
                      </div>

                      {productos.length > ITEMS_POR_PAGINA && (
                        <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
                          <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm"
                            disabled={paginaActual === 1}
                            onClick={() => setPaginaActual((prev) => Math.max(1, prev - 1))}
                          >
                            Anterior
                          </button>
                          <span className="text-dark small fw-semibold">
                            Página {paginaActual} de {totalPaginas} ({productos.length} productos)
                          </span>
                          <button
                            type="button"
                            className="btn btn-outline-primary btn-sm"
                            disabled={paginaActual === totalPaginas}
                            onClick={() =>
                              setPaginaActual((prev) => Math.min(totalPaginas, prev + 1))
                            }
                          >
                            Siguiente página
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="agregarprod" className="mb-5">
          <div className="container-lg">
            <div className="text-center">
              <h2 className="text-dark">
                {formProd.id_productos
                  ? `Modificar Producto (ID: ${formProd.id_productos})`
                  : "Agregar o Modificar Producto"}
              </h2>
            </div>
            <div className="row justify-content-center my-4">
              <div className="col-lg-8">
                <form onSubmit={handleGuardar}>
                  <Form.Label className="text-dark">Código del Producto</Form.Label>
                  <InputGroup className="mb-3">
                    <Form.Control
                      name="codigo"
                      placeholder="e.g VO009"
                      value={formProd.codigo}
                      onChange={handleChange}
                    />
                    <button
                      className="btn btn-outline-primary"
                      type="button"
                      onClick={handleBuscar}
                    >
                      Buscar
                    </button>
                    {formProd.id_productos && (
                      <button
                        className="btn btn-outline-secondary"
                        type="button"
                        onClick={() => setFormProd(formInicial)}
                      >
                        Limpiar
                      </button>
                    )}
                  </InputGroup>

                  <Form.Label className="text-dark">Nombre del Producto</Form.Label>
                  <InputGroup className="mb-3">
                    <Form.Control
                      name="nombre"
                      placeholder="e.g Patatas Orgánicas"
                      value={formProd.nombre}
                      onChange={handleChange}
                    />
                  </InputGroup>

                  <Form.Label className="text-dark">Descripción (opcional)</Form.Label>
                  <InputGroup className="mb-3">
                    <Form.Control
                      as="textarea"
                      name="descripcion"
                      rows={3}
                      value={formProd.descripcion}
                      onChange={handleChange}
                    />
                  </InputGroup>

                  <div className="row">
                    <div className="col-md-4">
                      <Form.Label className="text-dark">Precio ($)</Form.Label>
                      <InputGroup className="mb-3">
                        <Form.Control
                          type="number"
                          name="precio"
                          placeholder="e.g 1200"
                          value={formProd.precio}
                          onChange={handleChange}
                        />
                      </InputGroup>
                    </div>
                    <div className="col-md-4">
                      <Form.Label className="text-dark">Stock</Form.Label>
                      <InputGroup className="mb-3">
                        <Form.Control
                          type="number"
                          name="stock"
                          placeholder="e.g 100"
                          value={formProd.stock}
                          onChange={handleChange}
                        />
                      </InputGroup>
                    </div>
                    <div className="col-md-4">
                      <Form.Label className="text-dark">Stock Crítico</Form.Label>
                      <InputGroup className="mb-3">
                        <Form.Control
                          type="number"
                          name="stockCrit"
                          placeholder="e.g 20"
                          value={formProd.stockCrit}
                          onChange={handleChange}
                        />
                      </InputGroup>
                    </div>
                  </div>

                  <Form.Label className="text-dark">Categoría</Form.Label>
                  <Form.Select
                    name="idCategoria"
                    className="mb-3"
                    value={formProd.idCategoria}
                    onChange={handleChange}
                  >
                    <option value="">Seleccione una categoría</option>
                    {categorias.map((cat) => {
                      const idCat = cat.idCategoria ?? cat.id_categoria;
                      return (
                        <option key={idCat} value={idCat}>
                          {cat.nombre_categoria}
                        </option>
                      );
                    })}
                  </Form.Select>

                  <div className="mt-4 text-center">
                    <button type="submit" disabled={guardando} className="btn btn-primary w-100">
                      {guardando
                        ? "Guardando..."
                        : formProd.id_productos
                        ? "Actualizar Producto"
                        : "Guardar Producto"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>

        <section id="eliminarprod" className="mb-5">
          <div className="container-lg">
            <div className="text-center">
              <h2 className="text-dark">Eliminar Producto</h2>
            </div>
            <div className="row justify-content-center my-4">
              <div className="col-lg-6">
                <form onSubmit={handleEliminar}>
                  <Form.Label className="text-dark">Código del producto a eliminar</Form.Label>
                  <InputGroup className="mb-3">
                    <Form.Control
                      placeholder="e.g VO009"
                      value={codigoPE}
                      onChange={(e) => setCodigoPE(e.target.value)}
                    />
                  </InputGroup>

                  <div className="mt-3 text-center">
                    <button type="submit" disabled={eliminando} className="btn btn-danger w-100">
                      {eliminando ? "Eliminando..." : "Eliminar Producto"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerContenido}>
          <p>&copy; Sitio web realizado por YZ spa - Versión 1.0</p>
          <div className={styles.footerNav}>
            <Link to="#">Políticas de Privacidad</Link>
            <Link to="#">Términos y Condiciones</Link>
            <Link to="#">Ayuda</Link>
          </div>
        </div>
      </footer>
    </>
  );
}

export default GestionProductos;