import { useState } from "react";
import { register } from "../api/authApi";
import { Link, useNavigate } from "react-router-dom";
import { toCzMessage } from "../utils/errorsCZ";
import Layout from "../components/Layout";

export default function RegisterPage() {
    const nav = useNavigate();
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [err, setErr] = useState("");

    const onSubmit = async (e) => {
        e.preventDefault();
        setErr("");
        try {
            const res = await register(username, email, password);
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("role", res.data.role);
            nav("/products");
        } catch (e2) {
            setErr(toCzMessage(e?.response?.data?.message) || "Nastala chyba.");
        }
    };

    return (
        <div className="container py-5" style={{ maxWidth: 420 }}>
            <h3 className="mb-3">Register</h3>

            {err && <div className="alert alert-danger">{err}</div>}

            <form onSubmit={onSubmit}>
                <div className="mb-3">
                    <label className="form-label">Username</label>
                    <input className="form-control" value={username} onChange={(e) => setUsername(e.target.value)} />
                </div>

                <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>

                <div className="mb-3">
                    <label className="form-label">Password</label>
                    <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>

                <button className="btn btn-success w-100">Create account</button>
            </form>

            <div className="mt-3">
                Máš účet? <Link to="/login">Login</Link>
            </div>
        </div>
    );
}
