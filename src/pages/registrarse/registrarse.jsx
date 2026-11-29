import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./registrarse.module.css";
import Navbar_tienda from "../../components/navbar/navbar";
import App_alert from "../../components/alert/alert";
import { registrarse as registrarseApi } from "../../api/authApi";
import SelectRegionComuna from "../../components/selectRegionComuna/selectRegionComuna";

function Registrarse() {
    const navigate = useNavigate();

    const [rutUsuario, setRutUsuario] = useState("");
    const [nombreUsuario, setNombreUsuario] = useState("");
    const [apellidosUsuario, setApellidosUsuario] = useState("");
    const [correoUsuario, setCorreoUsuario] = useState("");
    const [regionUsuario, setRegionUsuario] = useState("");
    const [comunaUsuario, setComunaUsuario] = useState("");
    const [direccionUsuario, setDireccionUsuario] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [enviando, setEnviando] = useState(false);

    const [showAlert, setShowAlert] = useState(false);
    const [msgAlert, setMsgAlert] = useState("");
    const [disenoAlert, setDisenoAlert] = useState("primary");

    function mostrarAlerta(tipo, mensaje) {
        setDisenoAlert(tipo);
        setMsgAlert(mensaje);
        setShowAlert(true);
    }

    function validarCampo(valor, etiqueta) {
        if (!valor || valor.trim().length === 0) {
            mostrarAlerta("danger", `El campo ${etiqueta} no debe estar vacío.`);
            return false;
        }
        return true;
    }

    const handleRegionComunaChange = (e) => {
        const { name, value } = e.target;
        if (name === "region") {
            setRegionUsuario(value);
            setComunaUsuario("");
        } else if (name === "comuna") {
            setComunaUsuario(value);
        }
    };

    async function handleRegistro() {
        if (
            !validarCampo(rutUsuario, "RUT") ||
            !validarCampo(nombreUsuario, "nombre") ||
            !validarCampo(apellidosUsuario, "apellidos") ||
            !validarCampo(correoUsuario, "correo electrónico") ||
            !validarCampo(regionUsuario, "región") ||
            !validarCampo(comunaUsuario, "comuna") ||
            !validarCampo(direccionUsuario, "dirección") ||
            !validarCampo(username, "nombre de usuario") ||
            !validarCampo(password, "contraseña")
        ) {
            return;
        }

        const payload = {
            rut_usuario: rutUsuario.trim(),
            nombre_usuario: nombreUsuario.trim(),
            apellidos_usuario: apellidosUsuario.trim(),
            correo_usuario: correoUsuario.trim(),
            region_usuario: regionUsuario.trim(),
            comuna_usuario: comunaUsuario.trim(),
            direccion_usuario: direccionUsuario.trim(),
            username: username.trim(),
            password,
            id_tipoUsuario: 1,
            tipo_usuario: "Cliente"
        };

        try {
            setEnviando(true);
            await registrarseApi(payload);

            mostrarAlerta("success", "Se ha creado el usuario exitosamente.");
            setRutUsuario("");
            setNombreUsuario("");
            setApellidosUsuario("");
            setCorreoUsuario("");
            setRegionUsuario("");
            setComunaUsuario("");
            setDireccionUsuario("");
            setUsername("");
            setPassword("");

            setTimeout(() => navigate("/login"), 1200);
        } catch (error) {
            console.error("Error al registrar:", error);
            if (String(error.message).includes("409")) {
                mostrarAlerta("warning", "Ese nombre de usuario ya existe.");
            } else {
                mostrarAlerta("danger", "No se pudo registrar el usuario. Revisa los datos.");
            }
        } finally {
            setEnviando(false);
        }
    }

    return (
        <>
            <Navbar_tienda />
            <App_alert
                mostrarAlerta={showAlert}
                cerrarAlerta={() => setShowAlert(false)}
                variant={disenoAlert}
                msg={msgAlert}
            />

            <main className={styles.container}>
                <div className={styles.formCard}>
                    <div className="mb-2 text-center">
                        <i className="bi bi-person-plus display-4 text-success"></i>
                    </div>

                    <h1 className={styles.title}>Registrarse</h1>

                    <label htmlFor="txtRut" className={styles.label}>RUT</label>
                    <input
                        type="text"
                        placeholder="Ej: 20.980.670-4"
                        id="txtRut"
                        className={styles.inputField}
                        value={rutUsuario}
                        onChange={(e) => setRutUsuario(e.target.value)}
                    />

                    <label htmlFor="txtNombre" className={styles.label}>Nombre</label>
                    <input
                        type="text"
                        placeholder="Escriba su nombre"
                        id="txtNombre"
                        className={styles.inputField}
                        value={nombreUsuario}
                        onChange={(e) => setNombreUsuario(e.target.value)}
                    />

                    <label htmlFor="txtApellidos" className={styles.label}>Apellidos</label>
                    <input
                        type="text"
                        placeholder="Escriba sus apellidos"
                        id="txtApellidos"
                        className={styles.inputField}
                        value={apellidosUsuario}
                        onChange={(e) => setApellidosUsuario(e.target.value)}
                    />

                    <label htmlFor="txtCorreo" className={styles.label}>Correo electrónico</label>
                    <input
                        type="email"
                        placeholder="Escriba su correo electrónico"
                        id="txtCorreo"
                        className={styles.inputField}
                        value={correoUsuario}
                        onChange={(e) => setCorreoUsuario(e.target.value)}
                    />

                    <SelectRegionComuna
                        region={regionUsuario}
                        comuna={comunaUsuario}
                        onChange={handleRegionComunaChange}
                    />

                    <label htmlFor="txtDireccion" className={styles.label}>Dirección</label>
                    <input
                        type="text"
                        placeholder="Escriba su dirección"
                        id="txtDireccion"
                        className={styles.inputField}
                        value={direccionUsuario}
                        onChange={(e) => setDireccionUsuario(e.target.value)}
                    />

                    <label htmlFor="txtUsername" className={styles.label}>Nombre de usuario</label>
                    <input
                        type="text"
                        placeholder="Elija un nombre de usuario"
                        id="txtUsername"
                        className={styles.inputField}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />

                    <label htmlFor="txtContrasena" className={styles.label}>Contraseña</label>
                    <input
                        type="password"
                        placeholder="Ingrese una contraseña"
                        id="txtContrasena"
                        className={styles.inputField}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    <button
                        type="button"
                        onClick={handleRegistro}
                        disabled={enviando}
                        className={styles.btnRegistrar}
                    >
                        {enviando ? "Registrando..." : "Registrarse"}
                    </button>

                    <Link to="/login" className={styles.link}>
                        Volver al login
                    </Link>
                </div>
            </main>
        </>
    );
}

export default Registrarse;