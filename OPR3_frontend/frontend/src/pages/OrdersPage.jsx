import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getOrders, getOrdersAdmin } from "../api/ordersApi";
import StatusBadge from "../components/StatusBadge";
import { money, dt } from "../utils/format";
import Layout from "../components/Layout";

function extractErr(e) {
    const status = e?.response?.status;
    const msg = e?.response?.data?.message;
    const fallback = e?.message || "Unknown error";
    if (status) return `HTTP ${status}: ${msg || fallback}`;
    return fallback; // např. "Network Error"
}

export default function OrdersPage() {
    const nav = useNavigate();
    const role = localStorage.getItem("role");

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState("");

    useEffect(() => {
        (async () => {
            try {
                setErr("");
                setLoading(true);

                const res = role === "ADMIN" ? await getOrdersAdmin() : await getOrders();
                setOrders(res.data || []);
            } catch (e) {
                setErr(extractErr(e));
            } finally {
                setLoading(false);
            }
        })();
    }, [role]);

    if (loading) return <div className="container py-4">Loading...</div>;

    return (
        <div className="container py-4">
            <h2 className="mb-3">My orders</h2>

            {err && <div className="alert alert-danger">{err}</div>}

            {orders.length === 0 ? (
                <div className="text-muted">No orders</div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-striped align-middle">
                        <thead>
                        <tr>
                            <th>ID</th>
                            <th>Status</th>
                            <th>Created</th>
                            <th className="text-end">Total</th>
                            <th className="text-end">Items</th>
                        </tr>
                        </thead>
                        <tbody>
                        {orders.map((o) => (
                            <tr key={o.id} role="button" onClick={() => nav(`/orders/${o.id}`)}>
                                <td>{o.id}</td>
                                <td><StatusBadge value={o.status} /></td>
                                <td>{dt(o.createdAt)}</td>
                                <td className="text-end">{money(o.totalPrice)}</td>
                                <td className="text-end">{o.items?.length || 0}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
