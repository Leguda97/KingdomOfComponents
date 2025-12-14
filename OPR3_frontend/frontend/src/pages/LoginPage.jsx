import { useState } from "react";
import { login } from "../api/authApi";
import { Link, useNavigate } from "react-router-dom";
import { toCzMessage } from "../utils/errorsCZ";
import Layout from "../components/Layout";

export default function LoginPage() {
    const nav = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [err, setErr] = useState("");

    const onSubmit = async (e) => {
        e.preventDefault();
        setErr("");
        try {
            const res = await login(username, password);
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("role", res.data.role);
            nav("/products");
        } catch (e2) {
            setErr(toCzMessage(e?.response?.data?.message) || "Nastala chyba.");
        }
    };

    return (
        <div className="container py-5" style={{ maxWidth: 420 }}>
            <h3 className="mb-3">Login</h3>

            {err && <div className="alert alert-danger">{err}</div>}

            <form onSubmit={onSubmit}>
                <div className="mb-3">
                    <label className="form-label">Username</label>
                    <input className="form-control" value={username} onChange={(e) => setUsername(e.target.value)} />
                </div>

                <div className="mb-3">
                    <label className="form-label">Password</label>
                    <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>

                <button className="btn btn-primary w-100">Login</button>
            </form>

            <div className="mt-3">
                Nemáš účet? <Link to="/register">Register</Link>
            </div>
        </div>
    );
}
