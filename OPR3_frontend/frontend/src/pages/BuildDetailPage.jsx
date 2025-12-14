import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
    getBuild,
    addBuildItem,
    removeBuildItem,
    getCompatibility,
    validateBuild,
    checkoutBuild,
} from "../api/buildsApi";
import { getProducts } from "../api/productsApi";
import { money } from "../utils/format";
import { toCzMessage } from "../utils/errorsCZ";
import Layout from "../components/Layout";

function Alert({ type = "danger", children }) {
    if (!children) return null;
    return <div className={`alert alert-${type} mb-3`}>{children}</div>;
}

export default function BuildDetailPage() {
    const { id } = useParams();
    const buildId = Number(id);
    const nav = useNavigate();

    const [build, setBuild] = useState(null);
    const [products, setProducts] = useState([]);

    const [compat, setCompat] = useState(null);
    const [validation, setValidation] = useState(null);

    const [pickProductId, setPickProductId] = useState("");
    const [qty, setQty] = useState(1);

    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState("");
    const [info, setInfo] = useState("");

    const [checkoutErr, setCheckoutErr] = useState("");
    const [checkoutInfo, setCheckoutInfo] = useState("");

    const load = async () => {
        setErr("");
        setInfo("");
        setLoading(true);
        try {
            const [bRes, pRes, cRes, vRes] = await Promise.all([
                getBuild(buildId),
                getProducts(),
                getCompatibility(buildId),
                validateBuild(buildId),
            ]);
            setBuild(bRes.data);
            setProducts(pRes.data || []);
            setCompat(cRes.data);
            setValidation(vRes.data);
        } catch (e) {
            setErr(toCzMessage(e?.response?.data?.message) || "Nastala chyba.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [buildId]);

    const totalPrice = useMemo(() => {
        if (!build?.items?.length) return 0;
        return build.items.reduce((sum, it) => {
            const price = Number(it.product?.price || 0);
            const q = Number(it.quantity || 0);
            return sum + price * q;
        }, 0);
    }, [build]);

    const doAddItem = async () => {
        setErr("");
        setInfo("");

        const pid = Number(pickProductId);
        const q = Number(qty);

        if (!pid) {
            setErr("Select product first.");
            return;
        }
        if (!Number.isInteger(q) || q <= 0) {
            setErr("Quantity must be >= 1.");
            return;
        }

        try {
            await addBuildItem(buildId, pid, q);
            setInfo("Item added.");
            setPickProductId("");
            setQty(1);
            await load();
        } catch (e) {
            setErr(toCzMessage(e?.response?.data?.message) || "Nastala chyba.");
        }
    };

    const doRemoveItem = async (itemId) => {
        setErr("");
        setInfo("");
        try {
            await removeBuildItem(buildId, itemId);
            setInfo("Item removed.");
            await load();
        } catch (e) {
            setErr(toCzMessage(e?.response?.data?.message) || "Nastala chyba.");
        }
    };

    const refreshValidation = async () => {
        setErr("");
        setInfo("");
        try {
            const [cRes, vRes] = await Promise.all([
                getCompatibility(buildId),
                validateBuild(buildId),
            ]);
            setCompat(cRes.data);
            setValidation(vRes.data);
            setInfo("Validation refreshed.");
        } catch (e) {
            setErr(toCzMessage(e?.response?.data?.message) || "Nastala chyba.");
        }
    };

    const doCheckout = async () => {
        setCheckoutErr("");
        setCheckoutInfo("");
        try {
            const res = await checkoutBuild(buildId);
            const order = res.data;
            setCheckoutInfo(`Order #${order?.id} created.`);
            // můžeš rovnou přesměrovat:
            nav(`/orders/${order.id}`);
        } catch (e) {
            setErr(toCzMessage(e?.response?.data?.message) || "Nastala chyba.");
        }
    };

    if (loading) return <div className="container py-4">Loading...</div>;
    if (!build) return <div className="container py-4">Build not found</div>;

    return (
        <div className="container py-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                    <h3 className="m-0">Build #{build.id}</h3>
                    <div className="text-muted">{build.name}</div>
                </div>
                <Link className="btn btn-outline-secondary" to="/builds">
                    <i className="bi bi-arrow-left"></i> Back
                </Link>
            </div>

            <Alert type="danger">{err}</Alert>
            <Alert type="success">{info}</Alert>

            <div className="row g-3">
                {/* LEFT: items */}
                <div className="col-12 col-lg-7">
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                                <h5 className="m-0">Items</h5>
                                <div className="text-muted">
                                    Total: <b>{money(totalPrice)}</b>
                                </div>
                            </div>

                            {build.items?.length ? (
                                <div className="table-responsive">
                                    <table className="table table-striped align-middle">
                                        <thead>
                                        <tr>
                                            <th>SKU</th>
                                            <th>Name</th>
                                            <th className="text-end">Qty</th>
                                            <th className="text-end">Price</th>
                                            <th className="text-end">Actions</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {build.items.map((it) => (
                                            <tr key={it.id}>
                                                <td>{it.product?.sku}</td>
                                                <td>{it.product?.name}</td>
                                                <td className="text-end">{it.quantity}</td>
                                                <td className="text-end">{money(it.product?.price)}</td>
                                                <td className="text-end">
                                                    <button
                                                        className="btn btn-sm btn-outline-danger"
                                                        data-bs-toggle="modal"
                                                        data-bs-target={`#rm_${it.id}`}
                                                    >
                                                        <i className="bi bi-trash"></i>
                                                    </button>

                                                    {/* Confirm modal */}
                                                    <div className="modal fade" id={`rm_${it.id}`} tabIndex="-1">
                                                        <div className="modal-dialog modal-dialog-centered">
                                                            <div className="modal-content">
                                                                <div className="modal-header">
                                                                    <h5 className="modal-title">Remove item</h5>
                                                                    <button className="btn-close" data-bs-dismiss="modal"></button>
                                                                </div>
                                                                <div className="modal-body">
                                                                    Remove <b>{it.product?.name}</b> from build?
                                                                </div>
                                                                <div className="modal-footer">
                                                                    <button className="btn btn-outline-secondary" data-bs-dismiss="modal">
                                                                        Cancel
                                                                    </button>
                                                                    <button
                                                                        className="btn btn-danger"
                                                                        data-bs-dismiss="modal"
                                                                        onClick={() => doRemoveItem(it.id)}
                                                                    >
                                                                        Remove
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-muted">No items yet</div>
                            )}

                            <hr />

                            <div className="row g-2 align-items-end">
                                <div className="col-12 col-md-7">
                                    <label className="form-label">Add product</label>
                                    <select
                                        className="form-select"
                                        value={pickProductId}
                                        onChange={(e) => setPickProductId(e.target.value)}
                                    >
                                        <option value="">-- select --</option>
                                        {products.map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {p.category} | {p.sku} | {p.name} | {money(p.price)} | stock {p.stock}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-6 col-md-2">
                                    <label className="form-label">Qty</label>
                                    <input
                                        className="form-control"
                                        type="number"
                                        min="1"
                                        value={qty}
                                        onChange={(e) => setQty(e.target.value)}
                                    />
                                </div>
                                <div className="col-6 col-md-3">
                                    <button className="btn btn-primary w-100" onClick={doAddItem}>
                                        <i className="bi bi-plus-lg"></i> Add
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT: validation */}
                <div className="col-12 col-lg-5">
                    <div className="card shadow-sm mb-3">
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center">
                                <h5 className="m-0">Compatibility</h5>
                                {compat?.compatible ? (
                                    <span className="badge bg-success">OK</span>
                                ) : (
                                    <span className="badge bg-danger">NOT OK</span>
                                )}
                            </div>

                            <div className="mt-2 small text-muted">
                                CPU socket: <b>{compat?.cpuSocket || "-"}</b> <br />
                                MB socket: <b>{compat?.mbSocket || "-"}</b> <br />
                                Estimated load: <b>{compat?.estimatedLoadW ?? "-"}</b> W <br />
                                PSU wattage: <b>{compat?.psuWattageW ?? "-"}</b> W
                            </div>

                            {compat?.errors?.length ? (
                                <div className="mt-3">
                                    <div className="fw-bold text-danger mb-1">Errors</div>
                                    <ul className="mb-0">
                                        {compat.errors.map((x, i) => (
                                            <li key={i}>{x}</li>
                                        ))}
                                    </ul>
                                </div>
                            ) : null}

                            {compat?.warnings?.length ? (
                                <div className="mt-3">
                                    <div className="fw-bold text-warning mb-1">Warnings</div>
                                    <ul className="mb-0">
                                        {compat.warnings.map((x, i) => (
                                            <li key={i}>{x}</li>
                                        ))}
                                    </ul>
                                </div>
                            ) : null}
                        </div>
                    </div>

                    <div className="card shadow-sm mb-3">
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center">
                                <h5 className="m-0">Validation</h5>
                                {validation?.ok ? (
                                    <span className="badge bg-success">READY</span>
                                ) : (
                                    <span className="badge bg-danger">BLOCKED</span>
                                )}
                            </div>

                            {validation?.reasons?.length ? (
                                <div className="mt-3">
                                    <div className="fw-bold mb-1">Reasons</div>
                                    <ul className="mb-0">
                                        {validation.reasons.map((x, i) => (
                                            <li key={i}>{x}</li>
                                        ))}
                                    </ul>
                                </div>
                            ) : (
                                <div className="mt-3 text-muted">No issues.</div>
                            )}

                            <div className="d-flex gap-2 mt-3">
                                <button className="btn btn-outline-primary" onClick={refreshValidation}>
                                    <i className="bi bi-arrow-repeat"></i> Refresh
                                </button>

                                <button
                                    className="btn btn-success"
                                    data-bs-toggle="modal"
                                    data-bs-target="#checkoutModal"
                                >
                                    <i className="bi bi-bag-check"></i> Checkout
                                </button>
                            </div>

                            <Alert type="danger">{checkoutErr}</Alert>
                            <Alert type="success">{checkoutInfo}</Alert>
                        </div>
                    </div>

                    {/* Checkout modal */}
                    <div className="modal fade" id="checkoutModal" tabIndex="-1">
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">Checkout</h5>
                                    <button className="btn-close" data-bs-dismiss="modal"></button>
                                </div>
                                <div className="modal-body">
                                    Create order from this build? <br />
                                    Total: <b>{money(totalPrice)}</b>
                                </div>
                                <div className="modal-footer">
                                    <button className="btn btn-outline-secondary" data-bs-dismiss="modal">
                                        Cancel
                                    </button>
                                    <button className="btn btn-success" data-bs-dismiss="modal" onClick={doCheckout}>
                                        Confirm
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
