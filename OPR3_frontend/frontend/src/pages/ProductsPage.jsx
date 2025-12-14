import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts, createProduct } from "../api/productsApi";
import { toCzMessage } from "../utils/errorsCZ";
import Layout from "../components/Layout";

export default function ProductsPage() {
    const [items, setItems] = useState([]);
    const [err, setErr] = useState("");
    const [info, setInfo] = useState("");

    const role = localStorage.getItem("role");

    // form state (ADMIN)
    const [sku, setSku] = useState("");
    const [name, setName] = useState("");
    const [category, setCategory] = useState("CPU");
    const [price, setPrice] = useState(0);
    const [stock, setStock] = useState(0);
    const [spec, setSpec] = useState('{"socket":"AM5","tdp":105}');

    const load = async () => {
        const res = await getProducts();
        setItems(res.data || []);
    };

    useEffect(() => {
        (async () => {
            try {
                setErr("");
                await load();
            } catch (e) {
                setErr(toCzMessage(e?.response?.data?.message) || "Nastala chyba.");
            }
        })();
    }, []);

    const onCreate = async (e) => {
        e.preventDefault();
        setErr("");
        setInfo("");

        try {
            const payload = {
                sku,
                name,
                category,
                price: Number(price),
                stock: Number(stock),
                spec, // string (JSON)
            };

            await createProduct(payload);

            setInfo("Product created.");
            setSku("");
            setName("");
            setPrice(0);
            setStock(0);

            await load();
        } catch (e2) {
            setErr(toCzMessage(e?.response?.data?.message) || "Nastala chyba.");
        }
    };

    return (
        <div className="container py-4">
            <div className="d-flex align-items-center justify-content-between mb-3">
                <h3 className="m-0">Products</h3>
                <div className="d-flex gap-2">
                    <Link className="btn btn-outline-primary" to="/builds">My builds</Link>
                    <Link className="btn btn-outline-secondary" to="/orders">My orders</Link>
                </div>
            </div>

            {err && <div className="alert alert-danger">{err}</div>}
            {info && <div className="alert alert-success">{info}</div>}

            {/* ADMIN ONLY FORM */}
            {role === "ADMIN" && (
                <div className="card mb-4">
                    <div className="card-body">
                        <h5 className="card-title">Add product (ADMIN)</h5>

                        <form className="row g-2" onSubmit={onCreate}>
                            <div className="col-md-3">
                                <label className="form-label">SKU</label>
                                <input className="form-control" value={sku} onChange={(e) => setSku(e.target.value)} />
                            </div>

                            <div className="col-md-4">
                                <label className="form-label">Name</label>
                                <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} />
                            </div>

                            <div className="col-md-2">
                                <label className="form-label">Category</label>
                                <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                                    <option value="CPU">CPU</option>
                                    <option value="MB">MB</option>
                                    <option value="GPU">GPU</option>
                                    <option value="PSU">PSU</option>
                                    <option value="RAM">RAM</option>
                                    <option value="SSD">SSD</option>
                                    <option value="CASE">CASE</option>
                                    <option value="COOLER">COOLER</option>
                                </select>
                            </div>

                            <div className="col-md-1">
                                <label className="form-label">Price</label>
                                <input type="number" className="form-control" value={price} onChange={(e) => setPrice(e.target.value)} />
                            </div>

                            <div className="col-md-1">
                                <label className="form-label">Stock</label>
                                <input type="number" className="form-control" value={stock} onChange={(e) => setStock(e.target.value)} />
                            </div>

                            <div className="col-md-12">
                                <label className="form-label">Spec (JSON string)</label>
                                <textarea
                                    className="form-control"
                                    rows="2"
                                    value={spec}
                                    onChange={(e) => setSpec(e.target.value)}
                                />
                                <div className="form-text">
                                    Příklad CPU: {"{\"socket\":\"AM5\",\"tdp\":105}"} | PSU: {"{\"wattage\":650}"}
                                </div>
                            </div>

                            <div className="col-md-2">
                                <button className="btn btn-success w-100">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="table-responsive">
                <table className="table table-striped align-middle">
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>SKU</th>
                        <th>Name</th>
                        <th>Category</th>
                        <th className="text-end">Price</th>
                        <th className="text-end">Stock</th>
                    </tr>
                    </thead>
                    <tbody>
                    {items.map((p) => (
                        <tr key={p.id}>
                            <td>{p.id}</td>
                            <td>{p.sku}</td>
                            <td>{p.name}</td>
                            <td>{p.category}</td>
                            <td className="text-end">{p.price}</td>
                            <td className="text-end">{p.stock}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
