import { useEffect, useState } from "react";
import { createBuild, getBuilds } from "../api/buildsApi";
import { useNavigate } from "react-router-dom";
import { toCzMessage } from "../utils/errorsCZ";
import Layout from "../components/Layout";

export default function BuildsPage() {
    const [name, setName] = useState("");
    const [builds, setBuilds] = useState([]);
    const [err, setErr] = useState("");
    const nav = useNavigate();

    const load = async () => {
        const res = await getBuilds();
        setBuilds(res.data);
    };

    useEffect(() => {
        (async () => {
            try {
                await load();
            } catch (e) {
                setErr(toCzMessage(e?.response?.data?.message) || "Nastala chyba.");
            }
        })();
    }, []);

    const onCreate = async (e) => {
        e.preventDefault();
        setErr("");
        try {
            await createBuild(name);
            setName("");
            await load();
        } catch (e2) {
            setErr(toCzMessage(e?.response?.data?.message) || "Nastala chyba.");
        }
    };

    return (
        <div className="container py-4">
            <h3 className="mb-3">My builds</h3>

            {err && <div className="alert alert-danger">{err}</div>}

            <form onSubmit={onCreate} className="d-flex gap-2 mb-4">
                <input
                    className="form-control"
                    placeholder="Build name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <button className="btn btn-primary">Create</button>
            </form>

            <ul className="list-group">
                {builds.map((b) => (
                    <li
                        className="list-group-item d-flex justify-content-between"
                        key={b.id}
                        role="button"
                        onClick={() => nav(`/builds/${b.id}`)}
                    >
                        <span><b>#{b.id}</b> {b.name}</span>
                        <span className="text-muted">{b.createdAt}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
