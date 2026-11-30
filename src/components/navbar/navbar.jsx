import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import styles from "./navbar.module.css";
import { cerrarSesion, getToken } from "../../auth/auth";

function Navbar_tienda() {
    const navigate = useNavigate();

    const [estaLogueado, setEstaLogueado] = useState(() => Boolean(getToken()));
    const [rolUsuario, setRolUsuario] = useState(() => localStorage.getItem("rolUsuario") || "USUARIO");

    useEffect(() => {
        const sincronizarSesion = () => {
            setEstaLogueado(Boolean(getToken()));
            setRolUsuario(localStorage.getItem("rolUsuario") || "USUARIO");
        };

        window.addEventListener("auth-change", sincronizarSesion);
        window.addEventListener("storage", sincronizarSesion);

        return () => {
            window.removeEventListener("auth-change", sincronizarSesion);
            window.removeEventListener("storage", sincronizarSesion);
        };
    }, []);

    function irInicio() {
        navigate("/");
    }

    function handleCerrarSesion(e) {
        e.preventDefault();
        cerrarSesion();
        localStorage.removeItem("username");
        localStorage.removeItem("rolUsuario");
        window.dispatchEvent(new Event("auth-change"));
        navigate("/login");
    }

    const rutaPerfil = rolUsuario === "ADMIN" ? "/admin" : "/perfilusuario";

    return (
        <header>
            <nav className={`navbar navbar-expand-lg ${styles.miClase || ""}`}>
                <div className="container-fluid">
                    <Link className="navbar-brand" to="/" onClick={irInicio}>
                        <img src="/imagenes/Code_Generated_Image.png" alt="Huerto Hogar" />
                    </Link>
                    <button
                        className="navbar-toggler"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#navbarSupportedContent"
                        aria-controls="navbarSupportedContent"
                        aria-expanded="false"
                        aria-label="Toggle navigation"
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>
                    <div className="collapse navbar-collapse" id="navbarSupportedContent">
                        <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                            <li className="nav-item">
                                <button
                                    className="nav-link active btn btn-link p-0 border-0"
                                    onClick={irInicio}
                                    aria-current="page"
                                >
                                    <i className="bi bi-house-door-fill"></i>
                                </button>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link" to="/fidelizacion">
                                    Fidelización
                                </Link>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link" to="/blog">
                                    Blog
                                </Link>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link" to="/resenas">
                                    Reseñas
                                </Link>
                            </li>
                            <li className="nav-item dropdown">
                                <a
                                    className="nav-link dropdown-toggle"
                                    href="#"
                                    role="button"
                                    data-bs-toggle="dropdown"
                                    aria-expanded="false"
                                >
                                    Productos
                                </a>
                                <ul className="dropdown-menu">
                                    <li>
                                        <Link className="dropdown-item" to="/frutafresca">
                                            Frutas Frescas
                                        </Link>
                                    </li>
                                    <li>
                                        <Link className="dropdown-item" to="/verduraorganica">
                                            Verduras Orgánicas
                                        </Link>
                                    </li>
                                    <li>
                                        <Link className="dropdown-item" to="/productosorganicos">
                                            Productos Orgánicos
                                        </Link>
                                    </li>
                                    <li>
                                        <Link className="dropdown-item" to="/productoslacteos">
                                            Productos Lácteos
                                        </Link>
                                    </li>
                                    <li>
                                        <hr className="dropdown-divider" />
                                    </li>
                                </ul>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link" to="/tiendas">
                                    <i className="bi bi-shop"></i> Centros de Distribución
                                </Link>
                            </li>

                            <li className="nav-item dropdown">
                                <a
                                    className="nav-link dropdown-toggle"
                                    href="#"
                                    role="button"
                                    data-bs-toggle="dropdown"
                                    aria-expanded="false"
                                >
                                    <i className="bi bi-person-circle"></i>
                                </a>
                                <ul className="dropdown-menu dropdown-menu-end">
                                    {estaLogueado ? (
                                        <>
                                            <li>
                                                <Link className="dropdown-item" to={rutaPerfil}>
                                                    <i className="bi bi-person-badge me-2"></i>
                                                    Perfil de usuario
                                                </Link>
                                            </li>
                                            <li>
                                                <hr className="dropdown-divider" />
                                            </li>
                                            <li>
                                                <a
                                                    href="/login"
                                                    className="dropdown-item text-danger"
                                                    onClick={handleCerrarSesion}
                                                >
                                                    <i className="bi bi-box-arrow-right me-2"></i>
                                                    Cerrar sesión
                                                </a>
                                            </li>
                                        </>
                                    ) : (
                                        <li>
                                            <Link className="dropdown-item" to="/login">
                                                <i className="bi bi-box-arrow-in-right me-2"></i>
                                                Iniciar sesión
                                            </Link>
                                        </li>
                                    )}
                                </ul>
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>
        </header>
    );
}

export default Navbar_tienda;