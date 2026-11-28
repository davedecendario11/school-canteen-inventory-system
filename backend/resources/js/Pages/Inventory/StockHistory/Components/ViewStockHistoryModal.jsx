import React from "react";

import ViewModal from "../../../../components/modals/ViewModal.jsx";

const COUNT_UNITS = ["pcs", "bottle", "pack", "box"];

const MOVEMENT_TYPES = {
    in: {
        label: "Stock In",
        status: "Stock Received",
        badge: "sc-view-badge-success",
        quantityLabel: "Quantity Received",
    },
    stock_in: {
        label: "Stock In",
        status: "Stock Received",
        badge: "sc-view-badge-success",
        quantityLabel: "Quantity Received",
    },
    stock_out: {
        label: "Stock Out",
        status: "Stock Released",
        badge: "sc-view-badge-warning",
        quantityLabel: "Quantity Released",
    },
    sale: {
        label: "POS Sale",
        status: "Stock Sold",
        badge: "sc-view-badge-sale",
        quantityLabel: "Quantity Sold",
    },
};

const getMovementType = (type) => {
    return MOVEMENT_TYPES[type] ?? {
        label: "Other Movement",
        status: "Stock Updated",
        badge: "sc-view-badge-neutral",
        quantityLabel: "Quantity Change",
    };
};

const getMovementReference = (movement) => {
    const id = String(movement.id).padStart(6, "0");

    if (
        movement.type === "stock_in" ||
        movement.type === "in"
    ) {
        return (
            movement.stock_in_receipt?.reference_number ||
            `SI-${id}`
        );
    }

    if (movement.type === "stock_out") {
        return `SO-${id}`;
    }

    if (movement.type === "sale") {
        const reason = String(movement.reason ?? "");

        const match = reason.match(
            /^POS Sale\s*-\s*(.+)$/i
        );

        return (
            match?.[1]?.trim() ||
            `SALE-${movement.reference_id ?? id}`
        );
    }

    return `SM-${id}`;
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

const formatDate = (value) => {
    if (!value) return "—";

    const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);

    const date = new Date(
        isDateOnly
            ? `${value}T12:00:00`
            : value
    );

    if (Number.isNaN(date.getTime())) return "—";

    if (isDateOnly) {
        return date.toLocaleDateString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    }

    return date.toLocaleString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
};

export default function ViewStockHistoryModal({
    isOpen,
    onClose,
    movement,
}) {
    if (!movement) {
        return (
            <ViewModal
                isOpen={isOpen}
                onClose={onClose}
                title="Stock Movement Details"
                description="View inventory transaction details."
                size="medium"
                closeLabel="Close"
            />
        );
    }

    const receipt = movement.stock_in_receipt;
    const product = movement.product;

    const unit = product?.unit_of_measure ?? "pcs";

    const isStockIn =
        movement.type === "stock_in" ||
        movement.type === "in";

    const isSale = movement.type === "sale";

    const movementType = getMovementType(
        movement.type
    );

    const quantityChange = Number(
        movement.quantity_change ?? 0
    );

    const quantity = Math.abs(quantityChange);

    const quantitySign =
        quantityChange > 0
            ? "+"
            : quantityChange < 0
                ? "-"
                : "";

    const reference = getMovementReference(
        movement
    );

    const transactionDate = isStockIn
        ? receipt?.received_at ?? movement.created_at
        : movement.created_at;

    const movementDetails = [
        [
            "Reference Number",
            reference,
        ],
        [
            "Movement Type",
            movementType.label,
        ],
        [
            "Transaction Date",
            formatDate(transactionDate),
        ],
        [
            "Product",
            product?.name ?? "Unknown Product",
        ],
        [
            "SKU",
            product?.sku ?? "—",
        ],
        [
            "Unit of Measure",
            unit,
        ],
    ];

    const quantityDetails = [
        [
            movementType.quantityLabel,
            `${quantitySign}${formatQuantity(
                quantity,
                unit
            )} ${unit}`,
        ],
        [
            "Previous Stock",
            `${formatQuantity(
                movement.quantity_before,
                unit
            )} ${unit}`,
        ],
        [
            "Remaining Stock",
            `${formatQuantity(
                movement.quantity_after,
                unit
            )} ${unit}`,
        ],
    ];

    return (
        <ViewModal
            isOpen={isOpen}
            onClose={onClose}
            title="Stock Movement Details"
            description="View the complete record of this inventory transaction."
            size="medium"
            closeLabel="Close"
        >
            <div className="sc-view-section">
                <h3 className="sc-view-section-title">
                    Transaction Information
                </h3>

                <div className="sc-view-grid">
                    {movementDetails.map(
                        ([label, value]) => (
                            <div
                                className="sc-view-item"
                                key={label}
                            >
                                <span className="sc-view-label">
                                    {label}
                                </span>

                                <span className="sc-view-value">
                                    {value}
                                </span>
                            </div>
                        )
                    )}

                    <div className="sc-view-item">
                        <span className="sc-view-label">
                            Movement Status
                        </span>

                        <span
                            className={movementType.badge}
                        >
                            {movementType.status}
                        </span>
                    </div>
                </div>
            </div>

            <div className="sc-view-section">
                <h3 className="sc-view-section-title">
                    Inventory Changes
                </h3>

                <div className="sc-view-grid">
                    {quantityDetails.map(
                        ([label, value]) => (
                            <div
                                className="sc-view-item"
                                key={label}
                            >
                                <span className="sc-view-label">
                                    {label}
                                </span>

                                <span className="sc-view-value">
                                    {value}
                                </span>
                            </div>
                        )
                    )}
                </div>
            </div>

            {isStockIn && (
                <div className="sc-view-section">
                    <h3 className="sc-view-section-title">
                        Supplier Information
                    </h3>

                    <div className="sc-view-grid">
                        <div className="sc-view-item">
                            <span className="sc-view-label">
                                Supplier
                            </span>

                            <span className="sc-view-value">
                                {receipt?.supplier?.name ??
                                    "—"}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {isSale && (
                <div className="sc-view-section">
                    <h3 className="sc-view-section-title">
                        Sale Information
                    </h3>

                    <div className="sc-view-grid">
                        <div className="sc-view-item">
                            <span className="sc-view-label">
                                Transaction Number
                            </span>

                            <span className="sc-view-value">
                                {reference}
                            </span>
                        </div>

                        <div className="sc-view-item">
                            <span className="sc-view-label">
                                Order ID
                            </span>

                            <span className="sc-view-value">
                                {movement.reference_id ?? "—"}
                            </span>
                        </div>

                        <div className="sc-view-item">
                            <span className="sc-view-label">
                                Cashier
                            </span>

                            <span className="sc-view-value">
                                {movement.user?.name ?? "—"}
                            </span>
                        </div>

                        <div className="sc-view-item">
                            <span className="sc-view-label">
                                Quantity Sold
                            </span>

                            <span className="sc-view-value">
                                {formatQuantity(
                                    quantity,
                                    unit
                                )}{" "}
                                {unit}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            <div className="sc-view-section">
                <h3 className="sc-view-section-title">
                    Reason & Remarks
                </h3>

                {movement.reason ? (
                    <p className="sc-view-description">
                        {movement.reason}
                    </p>
                ) : (
                    <span className="sc-view-empty">
                        No remarks provided.
                    </span>
                )}
            </div>

            <div className="sc-view-section">
                <h3 className="sc-view-section-title">
                    Record Details
                </h3>

                <div className="sc-view-grid">
                    <div className="sc-view-item">
                        <span className="sc-view-label">
                            Recorded By
                        </span>

                        <span className="sc-view-value">
                            {movement.user?.name ?? "—"}
                        </span>
                    </div>

                    <div className="sc-view-item">
                        <span className="sc-view-label">
                            Date Recorded
                        </span>

                        <span className="sc-view-value">
                            {formatDate(
                                movement.created_at
                            )}
                        </span>
                    </div>
                </div>
            </div>
        </ViewModal>
    );
}