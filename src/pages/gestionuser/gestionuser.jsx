import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Form from "react-bootstrap/Form";
import InputGroup from "react-bootstrap/InputGroup";
import styles from "./gestionuser.module.css";
import Navbar_Admin from "../../components/navbarAdmin/navbarAdmin";
import App_alert from "../../components/alert/alert";
import SelectRegionComuna from "../../components/selectRegionComuna/selectRegionComuna";
import {
  obtenerUsuarios,
  buscarUsuarioPorId,
  agregarUsuario,
  actualizarUsuario,
  eliminarUsuario,
} from "../../api/usuariosApi";

const ITEMS_POR_PAGINA = 10;

const formInicial = {
  id_usuarios: null,
  run: "",
  nombre: "",
  apellidos: "",
  correo: "",
  username: "",
  password: "",
  fechaNac: "",
  region: "",
  comuna: "",
  tipo: "Cliente",
  direccion: "",
};

function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [paginaActual, setPaginaActual] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  const [formUser, setFormUser] = useState(formInicial);
  const [runUserEli, setRunUserEli] = useState("");

  const [mostrarAlerta, setMostrarAlerta] = useState(false);
  const [variant, setVariant] = useState("danger");
  const [msg, setMsg] = useState("");

  const lanzarAlerta = (tipoVariant, mensaje) => {
    setVariant(tipoVariant);
    setMsg(mensaje);
    setMostrarAlerta(true);
  };

  const cargarUsuarios = async () => {
    try {
      setCargando(true);
      const data = await obtenerUsuarios();
      const lista = Array.isArray(data) ? data : [];
      setUsuarios(lista);
      setPaginaActual(1);
    } catch (error) {
      console.error("Error al obtener usuarios:", error);
      lanzarAlerta("danger", "No se pudieron cargar los usuarios desde la base de datos.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const totalPaginas = Math.max(1, Math.ceil(usuarios.length / ITEMS_POR_PAGINA));
  const indiceInicio = (paginaActual - 1) * ITEMS_POR_PAGINA;
  const usuariosPaginados = usuarios.slice(indiceInicio, indiceInicio + ITEMS_POR_PAGINA);

  useEffect(() => {
    if (paginaActual > totalPaginas) {
      setPaginaActual(totalPaginas);
    }
  }, [paginaActual, totalPaginas]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "region") {
      setFormUser({ ...formUser, region: value, comuna: "" });
    } else {
      setFormUser({ ...formUser, [name]: value });
    }
  };

  const mapearUsuarioAForm = (u) => ({
    id_usuarios: u.id_usuarios ?? null,
    run: String(u.rut_usuario ?? u.run ?? ""),
    nombre: u.nombre_usuario ?? u.nombre ?? "",
    apellidos: u.apellidos_usuario ?? u.apellidos ?? "",
    correo: u.correo_usuario ?? u.correo ?? "",
    username: u.username ?? "",
    password: "",
    fechaNac: "",
    region: u.region_usuario ?? u.region ?? "",
    comuna: u.comuna_usuario ?? u.comuna ?? "",
    tipo: u.tiposUsuario?.categoria_usuario ?? u.tipo ?? "Cliente",
    direccion: u.direccion_usuario ?? u.direccion ?? "",
  });

  const handleBuscar = async () => {
    const termino = formUser.run.trim();
    if (!termino) {
      lanzarAlerta("danger", "Ingresa un RUN para buscar el usuario.");
      return;
    }

    const encontradoLocal = usuarios.find((u) => {
      const rutActual = String(u.rut_usuario ?? u.run ?? "").trim().toLowerCase();
      return rutActual === termino.toLowerCase();
    });

    const idObjetivo = encontradoLocal?.id_usuarios;

    if (!idObjetivo) {
      lanzarAlerta("danger", "No se encontró ningún usuario con ese RUN.");
      return;
    }

    try {
      const detalle = await buscarUsuarioPorId(idObjetivo);
      setFormUser(mapearUsuarioAForm(detalle || encontradoLocal));
      lanzarAlerta("success", "Usuario encontrado y cargado en el formulario.");
    } catch (error) {
      console.error("Error al buscar usuario por ID:", error);
      setFormUser(mapearUsuarioAForm(encontradoLocal));
      lanzarAlerta("warning", "Cargado desde la lista local; revisa la conexión con el servidor.");
    }
  };

  const handleGuardar = async (e) => {
    e.preventDefault();

    if (formUser.run.trim().length < 7 || formUser.run.trim().length > 9) {
      lanzarAlerta("danger", "El RUN debe tener entre 7 y 9 números sin puntos ni guión.");
      return;
    }

    if (formUser.nombre.trim().length < 2 || formUser.nombre.trim().length > 50) {
      lanzarAlerta("danger", "El nombre debe contener entre 2 y 50 caracteres.");
      return;
    }

    if (!formUser.region) {
      lanzarAlerta("danger", "Por favor seleccione una Región.");
      return;
    }

    if (!formUser.comuna) {
      lanzarAlerta("danger", "Por favor seleccione una Comuna.");
      return;
    }

    const esEdicion = formUser.id_usuarios !== null && formUser.id_usuarios !== undefined;

    if (!esEdicion && (!formUser.username.trim() || !formUser.password.trim())) {
      lanzarAlerta("danger", "Para crear un usuario nuevo debes ingresar username y contraseña.");
      return;
    }

    try {
      setGuardando(true);

      if (esEdicion) {
        const payloadActualizar = {
          id_usuarios: formUser.id_usuarios,
          rut_usuario: formUser.run.trim(),
          nombre_usuario: formUser.nombre.trim(),
          apellidos_usuario: formUser.apellidos.trim(),
          correo_usuario: formUser.correo.trim(),
          region_usuario: formUser.region.trim(),
          comuna_usuario: formUser.comuna.trim(),
          direccion_usuario: formUser.direccion.trim(),
          tipo_usuario: formUser.tipo,
        };

        if (formUser.username.trim()) {
          payloadActualizar.username = formUser.username.trim();
        }
        if (formUser.password.trim()) {
          payloadActualizar.password = formUser.password;
        }

        await actualizarUsuario(payloadActualizar);
        lanzarAlerta("success", "¡Usuario modificado con éxito!");
      } else {
        const payloadAgregar = {
          rut_usuario: formUser.run.trim(),
          nombre_usuario: formUser.nombre.trim(),
          apellidos_usuario: formUser.apellidos.trim(),
          correo_usuario: formUser.correo.trim(),
          region_usuario: formUser.region.trim(),
          comuna_usuario: formUser.comuna.trim(),
          direccion_usuario: formUser.direccion.trim(),
          username: formUser.username.trim(),
          password: formUser.password,
          tipo_usuario: formUser.tipo,
        };

        await agregarUsuario(payloadAgregar);
        lanzarAlerta("success", "¡Usuario registrado con éxito!");
      }

      setFormUser(formInicial);
      await cargarUsuarios();
    } catch (error) {
      console.error("Error al guardar usuario:", error);
      if (String(error.message).includes("409")) {
        lanzarAlerta("warning", "Ese nombre de usuario ya existe.");
      } else {
        lanzarAlerta("danger", "No se pudo guardar el usuario. Revisa los datos.");
      }
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (e) => {
    e.preventDefault();

    const termino = runUserEli.trim();
    if (termino.length < 7 || termino.length > 9) {
      lanzarAlerta("danger", "El RUN ingresado debe tener entre 7 y 9 dígitos.");
      return;
    }

    const usuarioObjetivo = usuarios.find((u) => {
      const rutActual = String(u.rut_usuario ?? u.run ?? "").trim().toLowerCase();
      return rutActual === termino.toLowerCase();
    });

    if (!usuarioObjetivo || !usuarioObjetivo.id_usuarios) {
      lanzarAlerta("danger", "No existe un usuario con ese RUN.");
      return;
    }

    try {
      setEliminando(true);
      await eliminarUsuario(usuarioObjetivo.id_usuarios);
      lanzarAlerta("success", "¡Usuario eliminado correctamente!");
      setRunUserEli("");
      if (formUser.id_usuarios === usuarioObjetivo.id_usuarios) {
        setFormUser(formInicial);
      }
      await cargarUsuarios();
    } catch (error) {
      console.error("Error al eliminar usuario:", error);
      lanzarAlerta("danger", "No se pudo eliminar el usuario.");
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
              <h2 className="text-dark">Lista de usuarios</h2>
              <div className="card shadow-sm border mt-3 text-start">
                <div className="card-body">
                  {cargando ? (
                    <p className="text-muted text-center mb-0">Cargando usuarios...</p>
                  ) : usuarios.length === 0 ? (
                    <p className="text-muted text-center mb-0">
                      No hay usuarios registrados en la base de datos.
                    </p>
                  ) : (
                    <>
                      <div className="list-group list-group-flush">
                        {usuariosPaginados.map((user, idx) => {
                          const runMostrar = user.rut_usuario ?? user.run ?? "Sin RUN";
                          const nombreMostrar = user.nombre_usuario ?? user.nombre ?? "";
                          const apellidosMostrar = user.apellidos_usuario ?? user.apellidos ?? "";
                          const correoMostrar = user.correo_usuario ?? user.correo ?? "";
                          const regionMostrar = user.region_usuario ?? user.region ?? "";
                          const comunaMostrar = user.comuna_usuario ?? user.comuna ?? "";
                          const tipoMostrar =
                            user.tiposUsuario?.categoria_usuario ?? user.tipo ?? "Sin rol";

                          return (
                            <div
                              key={user.id_usuarios ?? runMostrar ?? idx}
                              className="list-group-item list-group-item-action flex-column align-items-start"
                            >
                              <div className="d-flex w-100 justify-content-between">
                                <h5 className="mb-1 text-success fw-bold">RUN: {runMostrar}</h5>
                                <small className="badge bg-secondary">{tipoMostrar}</small>
                              </div>
                              <p className="mb-1 fw-bold text-dark">
                                {nombreMostrar} {apellidosMostrar}
                              </p>
                              <small className="text-muted d-block">{correoMostrar}</small>
                              {regionMostrar && comunaMostrar && (
                                <small className="text-primary">
                                  {comunaMostrar}, {regionMostrar}
                                </small>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {usuarios.length > ITEMS_POR_PAGINA && (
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
                            Página {paginaActual} de {totalPaginas} ({usuarios.length} usuarios)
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

        <section id="agregarUser" className="mb-5">
          <div className="container-lg">
            <div className="text-center">
              <h2 className="text-dark">
                {formUser.id_usuarios
                  ? `Modificar Usuario (ID: ${formUser.id_usuarios})`
                  : "Agregar o Modificar Usuario"}
              </h2>
            </div>
            <div className="row justify-content-center my-4">
              <div className="col-lg-8">
                <form onSubmit={handleGuardar}>
                  <Form.Label className="text-dark">RUN del usuario (Sin puntos ni guión)</Form.Label>
                  <InputGroup className="mb-3">
                    <Form.Control
                      name="run"
                      placeholder="e.g 217897653"
                      value={formUser.run}
                      onChange={handleChange}
                    />
                    <button
                      className="btn btn-outline-primary"
                      type="button"
                      onClick={handleBuscar}
                    >
                      Buscar Usuario
                    </button>
                    {formUser.id_usuarios && (
                      <button
                        className="btn btn-outline-secondary"
                        type="button"
                        onClick={() => setFormUser(formInicial)}
                      >
                        Limpiar
                      </button>
                    )}
                  </InputGroup>

                  <div className="row">
                    <div className="col-md-6">
                      <Form.Label className="text-dark">Nombre</Form.Label>
                      <InputGroup className="mb-3">
                        <Form.Control
                          name="nombre"
                          placeholder="e.g John"
                          value={formUser.nombre}
                          onChange={handleChange}
                        />
                      </InputGroup>
                    </div>
                    <div className="col-md-6">
                      <Form.Label className="text-dark">Apellidos</Form.Label>
                      <InputGroup className="mb-3">
                        <Form.Control
                          name="apellidos"
                          placeholder="e.g Doe"
                          value={formUser.apellidos}
                          onChange={handleChange}
                        />
                      </InputGroup>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6">
                      <Form.Label className="text-dark">Username</Form.Label>
                      <InputGroup className="mb-3">
                        <Form.Control
                          name="username"
                          placeholder="e.g jdoe_admin"
                          value={formUser.username}
                          onChange={handleChange}
                        />
                      </InputGroup>
                    </div>
                    <div className="col-md-6">
                      <Form.Label className="text-dark">
                        Contraseña {formUser.id_usuarios ? "(opcional al editar)" : ""}
                      </Form.Label>
                      <InputGroup className="mb-3">
                        <Form.Control
                          type="password"
                          name="password"
                          placeholder="********"
                          value={formUser.password}
                          onChange={handleChange}
                        />
                      </InputGroup>
                    </div>
                  </div>

                  <Form.Label className="text-dark">Correo electrónico</Form.Label>
                  <InputGroup className="mb-3">
                    <Form.Control
                      name="correo"
                      placeholder="estudiante@gmail.cl"
                      value={formUser.correo}
                      onChange={handleChange}
                    />
                  </InputGroup>

                  <SelectRegionComuna
                    region={formUser.region}
                    comuna={formUser.comuna}
                    onChange={handleChange}
                  />

                  <Form.Label className="text-dark">Categoría de Usuario</Form.Label>
                  <Form.Select
                    name="tipo"
                    className="mb-3"
                    value={formUser.tipo}
                    onChange={handleChange}
                  >
                    <option value="Administrador">Administrador</option>
                    <option value="Cliente">Cliente</option>
                    <option value="Vendedor">Vendedor</option>
                  </Form.Select>

                  <Form.Label className="text-dark">Dirección</Form.Label>
                  <InputGroup className="mb-3">
                    <Form.Control
                      name="direccion"
                      placeholder="e.g Av. Siempre Viva 123"
                      value={formUser.direccion}
                      onChange={handleChange}
                    />
                  </InputGroup>

                  <div className="mt-4 text-center">
                    <button type="submit" disabled={guardando} className="btn btn-primary w-100">
                      {guardando
                        ? "Guardando..."
                        : formUser.id_usuarios
                        ? "Actualizar Usuario"
                        : "Guardar Usuario"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>

        <section id="eliminarUser" className="mb-5">
          <div className="container-lg">
            <div className="text-center">
              <h2 className="text-dark">Eliminar Usuario</h2>
            </div>
            <div className="row justify-content-center my-4">
              <div className="col-lg-6">
                <form onSubmit={handleEliminar}>
                  <Form.Label className="text-dark">RUN del usuario a eliminar</Form.Label>
                  <InputGroup className="mb-3">
                    <Form.Control
                      placeholder="e.g 217897653"
                      value={runUserEli}
                      onChange={(e) => setRunUserEli(e.target.value)}
                    />
                  </InputGroup>

                  <div className="mt-3 text-center">
                    <button type="submit" disabled={eliminando} className="btn btn-danger w-100">
                      {eliminando ? "Eliminando..." : "Eliminar Usuario"}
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

export default GestionUsuarios;