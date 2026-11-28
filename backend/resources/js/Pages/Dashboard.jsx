import React from "react";
import { Head } from "@inertiajs/react";
import InventoryLayout from "../Layouts/InventoryLayout.jsx";
import "../../css/dashboard.css";

const COUNT_UNITS = ["pcs", "bottle", "pack", "box"];

const MOVEMENT_TYPES = {
    in: {
        label: "Stock In",
        className: "stock-in",
    },
    stock_in: {
        label: "Stock In",
        className: "stock-in",
    },
    stock_out: {
        label: "Stock Out",
        className: "stock-out",
    },
    sale: {
        label: "POS Sale",
        className: "pos-sale",
    },
};

const getMovementType = (type) => {
    return MOVEMENT_TYPES[type] ?? {
        label: String(type ?? "Unknown")
            .replace(/[_-]/g, " ")
            .replace(/\b\w/g, (letter) =>
                letter.toUpperCase()
            ),
        className: "other-movement",
    };
};

const formatNumber = (value) => {
    const number = Number(value ?? 0);

    if (!Number.isFinite(number)) return "—";

    return number.toLocaleString("en-PH", {
        maximumFractionDigits: 3,
    });
};

const formatQuantity = (value, unit = "pcs") => {
    const number = Number(value ?? 0);

    if (!Number.isFinite(number)) return "—";

    return number.toLocaleString("en-PH", {
        maximumFractionDigits: COUNT_UNITS.includes(unit)
            ? 0
            : 3,
    });
};

const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "—";

    return parsed.toLocaleString("en-PH", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
};

const getMovementClass = (quantity) => {
    const number = Number(quantity ?? 0);

    if (number > 0) return "positive";
    if (number < 0) return "negative";

    return "neutral";
};

export default function Dashboard({
    statistics = {},
    recentMovements = [],
}) {
    const summaryCards = [
        {
            label: "Total Products",
            value: statistics.total_products ?? 0,
            status: "total",
            description: "Registered products",
        },
        {
            label: "In Stock",
            value: statistics.in_stock ?? 0,
            status: "available",
            description: "More than 10 units",
        },
        {
            label: "Low Stock",
            value: statistics.low_stock ?? 0,
            status: "low",
            description: "Above 0 and up to 10 units",
        },
        {
            label: "Out of Stock",
            value: statistics.out_of_stock ?? 0,
            status: "out",
            description: "No remaining stock",
        },
    ];

    return (
        <InventoryLayout>
            <Head title="Inventory Dashboard" />

            <div className="inventory-dashboard">
                <div className="dashboard-page-header">
                    <div>
                        <h1>Inventory Dashboard</h1>

                        <p>
                            Monitor product availability and stock activity.
                        </p>
                    </div>

                    <span className="dashboard-page-label">
                        Inventory Overview
                    </span>
                </div>

                <div className="dashboard-summary-grid">
                    {summaryCards.map((card) => (
                        <div
                            key={card.label}
                            className={`dashboard-summary-card ${card.status}`}
                        >
                            <div className="summary-card-top">
                                <span className="summary-card-label">
                                    {card.label}
                                </span>

                                <span
                                    className={`summary-status-dot ${card.status}`}
                                />
                            </div>

                            <div className="summary-card-bottom">
                                <strong className="summary-card-value">
                                    {formatNumber(card.value)}
                                </strong>

                                <span className="summary-card-description">
                                    {card.description}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="dashboard-stock-overview">
                    <div className="stock-overview-info">
                        <span className="stock-overview-label">
                            Total Stock Units
                        </span>

                        <strong>
                            {formatNumber(
                                statistics.total_stock_units
                            )}
                        </strong>

                        <span className="stock-overview-description">
                            Combined quantity across all products
                        </span>
                    </div>

                    <div className="stock-overview-note">
                        <span className="stock-note-indicator" />

                        Inventory data is based on current product records.
                    </div>
                </div>

                <section className="dashboard-table-section">
                    <div className="dashboard-section-header">
                        <div>
                            <h2>Recent Stock Movements</h2>

                            <p>
                                Latest inventory transactions recorded
                                in the system.
                            </p>
                        </div>

                        <span className="dashboard-record-count">
                            {recentMovements.length} recent records
                        </span>
                    </div>

                    <div className="dashboard-table-container">
                        <table className="dashboard-data-table">
                            <thead>
                                <tr>
                                    <th>PRODUCT</th>
                                    <th>TYPE</th>
                                    <th>CHANGE</th>
                                    <th>BALANCE</th>
                                    <th>RECORDED BY</th>
                                    <th>DATE & TIME</th>
                                </tr>
                            </thead>

                            <tbody>
                                {recentMovements.length > 0 ? (
                                    recentMovements.map((movement) => {
                                        const movementType =
                                            getMovementType(
                                                movement.type
                                            );

                                        const unit =
                                            movement.product
                                                ?.unit_of_measure ??
                                            "pcs";

                                        const quantityChange = Number(
                                            movement.quantity_change ?? 0
                                        );

                                        const movementClass =
                                            getMovementClass(
                                                quantityChange
                                            );

                                        return (
                                            <tr key={movement.id}>
                                                <td>
                                                    <div className="table-product-info">
                                                        <span className="table-product-name">
                                                            {movement.product
                                                                ?.name ??
                                                                "Deleted Product"}
                                                        </span>

                                                        <span className="table-product-sku">
                                                            {movement.product
                                                                ?.sku ??
                                                                "No SKU"}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td>
                                                    <span
                                                        className={`table-type-badge ${movementType.className}`}
                                                    >
                                                        {movementType.label}
                                                    </span>
                                                </td>

                                                <td>
                                                    <span
                                                        className={`table-quantity ${movementClass}`}
                                                    >
                                                        {quantityChange > 0
                                                            ? "+"
                                                            : ""}

                                                        {formatQuantity(
                                                            quantityChange,
                                                            unit
                                                        )}{" "}
                                                        {unit}
                                                    </span>
                                                </td>

                                                <td className="table-balance">
                                                    {formatQuantity(
                                                        movement.quantity_after,
                                                        unit
                                                    )}{" "}
                                                    {unit}
                                                </td>

                                                <td>
                                                    {movement.user?.name ??
                                                        "Unknown"}
                                                </td>

                                                <td className="table-date">
                                                    {formatDate(
                                                        movement.created_at
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="dashboard-empty-state"
                                        >
                                            <div className="empty-state-content">
                                                <strong>
                                                    No stock movements yet
                                                </strong>

                                                <p>
                                                    Stock transactions will
                                                    appear here once recorded.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </InventoryLayout>
    );
}