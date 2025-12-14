import { Link, NavLink, useNavigate } from "react-router-dom";

export default function Navbar() {
    const nav = useNavigate();
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const username = localStorage.getItem("username");

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("username");
        nav("/login", { replace: true });
    };

    if (!token) return null;

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
            <div className="container">
                <Link className="navbar-brand fw-bold" to="/products">
                    Kingdom of Components
                </Link>

                <ul className="navbar-nav me-auto gap-1">
                    <li className="nav-item">
                        <NavLink className="nav-link" to="/products">
                            Komponenty
                        </NavLink>
                    </li>
                    <li className="nav-item">
                        <NavLink className="nav-link" to="/builds">
                            Sestavy
                        </NavLink>
                    </li>
                    <li className="nav-item">
                        <NavLink className="nav-link" to="/orders">
                            Objednávky
                        </NavLink>
                    </li>
                </ul>

                <div className="d-flex align-items-center gap-3">
                    <span className="badge text-bg-secondary">
                        {role}
                    </span>

                    {username && (
                        <span className="text-white-50 small">
                            {username}
                        </span>
                    )}

                    <button
                        className="btn btn-outline-light btn-sm"
                        onClick={logout}
                    >
                        Odhlásit
                    </button>
                </div>
            </div>
        </nav>
    );
}
