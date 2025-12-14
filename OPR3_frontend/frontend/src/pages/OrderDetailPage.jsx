import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getOrder, getOrderAdmin, updateOrderStatusAdmin } from "../api/ordersApi";
import StatusBadge from "../components/StatusBadge";
import { money, dt } from "../utils/format";
import { toCzMessage } from "../utils/errorsCZ";
import Layout from "../components/Layout";

export default function OrderDetailPage() {
    const { id } = useParams();
    const orderId = Number(id);

    const [order, setOrder] = useState(null);
    const [err, setErr] = useState("");
    const [info, setInfo] = useState("");

    const role = localStorage.getItem("role");

    const load = async () => {
        const res = role === "ADMIN" ? await getOrderAdmin(orderId) : await getOrder(orderId);
        setOrder(res.data);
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [orderId, role]);

    const changeStatus = async (status) => {
        setErr("");
        setInfo("");
        try {
            await updateOrderStatusAdmin(orderId, status);
            await load();
            setInfo(`Status changed to ${status}`);
        } catch (e) {
            setErr(toCzMessage(e?.response?.data?.message) || "Nastala chyba.");
        }
    };

    if (!order) return <div className="container py-4">Loading...</div>;

    const itemsCount = order.items?.length || 0;

    return (
        <div className="container py-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                    <h3 className="m-0">Order #{order.id}</h3>
                    <div className="text-muted small">Created: {dt(order.createdAt)}</div>
                </div>

                <Link className="btn btn-outline-secondary" to="/orders">
                    <i className="bi bi-arrow-left" /> Back
                </Link>
            </div>

            {err && <div className="alert alert-danger">{err}</div>}
            {info && <div className="alert alert-success">{info}</div>}

            <div className="card mb-3 shadow-sm">
                <div className="card-body d-flex justify-content-between align-items-start flex-wrap gap-3">
                    <div>
                        <div className="mb-1">
                            <b>Status:</b> <StatusBadge value={order.status} />
                        </div>
                        <div className="mb-1">
                            <b>Items:</b> {itemsCount}
                        </div>
                    </div>

                    <div className="text-end">
                        <div className="text-muted small">Total</div>
                        <div className="fs-4 fw-bold">{money(order.totalPrice)}</div>
                    </div>
                </div>
            </div>

            {role === "ADMIN" && (
                <div className="d-flex gap-2 flex-wrap mb-3">
                    <button className="btn btn-outline-primary" onClick={() => changeStatus("PAID")}>
                        PAID
                    </button>
                    <button className="btn btn-outline-primary" onClick={() => changeStatus("SHIPPED")}>
                        SHIPPED
                    </button>
                    <button className="btn btn-outline-danger" onClick={() => changeStatus("CANCELLED")}>
                        CANCELLED
                    </button>
                </div>
            )}

            <h5 className="mb-2">Items</h5>

            {order.items?.length ? (
                <div className="table-responsive">
                    <table className="table table-striped align-middle">
                        <thead>
                        <tr>
                            <th>SKU</th>
                            <th>Name</th>
                            <th className="text-end">Qty</th>
                            <th className="text-end">Unit price</th>
                            <th className="text-end">Line total</th>
                        </tr>
                        </thead>
                        <tbody>
                        {order.items.map((it) => {
                            const qty = Number(it.quantity || 0);
                            const unit = Number(it.unitPrice || 0);
                            const line = qty * unit;

                            return (
                                <tr key={it.id}>
                                    <td>{it.product?.sku}</td>
                                    <td>{it.product?.name}</td>
                                    <td className="text-end">{qty}</td>
                                    <td className="text-end">{money(unit)}</td>
                                    <td className="text-end">{money(line)}</td>
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="text-muted">No items</div>
            )}
        </div>
    );
}
