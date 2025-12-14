export default function StatusBadge({ value }) {
    const v = String(value || "").toUpperCase();

    const cls =
        v === "NEW"
            ? "bg-secondary"
            : v === "PAID"
                ? "bg-primary"
                : v === "SHIPPED"
                    ? "bg-success"
                    : v === "CANCELLED"
                        ? "bg-danger"
                        : "bg-dark";

    return <span className={`badge ${cls}`}>{v || "-"}</span>;
}
