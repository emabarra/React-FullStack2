import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import styles from "./login.module.css";
import Navbar_tienda from "../../components/navbar/navbar";
import App_alert from "../../components/alert/alert";
import { guardarToken } from "../../auth/auth";
import { login } from "../../api/authApi";
import { obtenerUsuarios } from "../../api/usuariosApi";

export default function Login() {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [cargando, setCargando] = useState(false);

    const [showAlert, setShowAlert] = useState(false);
    const [msgAlert, setMsgAlert] = useState("");
    const [disenoAlert, setDisenoAlert] = useState("danger");

    async function loguear() {
        if (username.trim() === "" || password.trim() === "") {
            setDisenoAlert("warning");
            setMsgAlert("Debes ingresar tanto el usuario como la contraseña.");
            setShowAlert(true);
            return;
        }

        try {
            setCargando(true);
            const usernameLimpio = username.trim();
            const req = await login(usernameLimpio, password);

            guardarToken(req.token);
            localStorage.setItem("username", usernameLimpio);

            let esAdmin = false;
            try {
                const listaUsuarios = await obtenerUsuarios();
                const usuariosArray = Array.isArray(listaUsuarios) ? listaUsuarios : [];
                const usuarioActual = usuariosArray.find(
                    (u) => String(u.username || "").trim().toLowerCase() === usernameLimpio.toLowerCase()
                );

                const categoria = String(
                    usuarioActual?.tiposUsuario?.categoria_usuario ??
                    usuarioActual?.categoria_usuario ??
                    usuarioActual?.tipo ??
                    ""
                )
                    .trim()
                    .toLowerCase();

                esAdmin = categoria === "administrador" || categoria === "admin";
            } catch (rolError) {
                console.warn("No se pudo determinar el rol desde /api/usuarios:", rolError);
            }

            localStorage.setItem("rolUsuario", esAdmin ? "ADMIN" : "USUARIO");
            window.dispatchEvent(new Event("auth-change"));

            navigate(esAdmin ? "/admin" : "/perfilusuario");
        } catch (error) {
            console.error("Error al iniciar sesión:", error);
            setDisenoAlert("danger");
            setMsgAlert("Contraseña o Usuario Incorrecto.");
            setShowAlert(true);
        } finally {
            setCargando(false);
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

            <main className={styles.loginContainer}>
                <div className={styles.formCard}>
                    <div className="mb-3">
                        <i className="bi bi-person-circle display-3 text-success"></i>
                    </div>

                    <label htmlFor="usuario" className={styles.label}>
                        Usuario
                    </label>
                    <input
                        type="text"
                        placeholder="Ingrese Nombre de Usuario"
                        id="usuario"
                        className={styles.inputField}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />

                    <label htmlFor="contrasena" className={styles.label}>
                        Contraseña
                    </label>
                    <input
                        type="password"
                        placeholder="Ingrese Contraseña"
                        id="contrasena"
                        className={styles.inputField}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    <button
                        type="button"
                        onClick={loguear}
                        disabled={cargando}
                        className={styles.btnLogin}
                    >
                        {cargando ? "Ingresando..." : "Iniciar Sesión"}
                    </button>

                    <Link to="/" className={styles.link}>
                        Volver
                    </Link>
                    <Link to="/olvidoContra" className={styles.link}>
                        ¿Olvidaste tu contraseña?
                    </Link>
                    <Link to="/registrarse" className={styles.link}>
                        ¿No tienes cuenta?
                    </Link>
                </div>
            </main>
        </>
    );

}