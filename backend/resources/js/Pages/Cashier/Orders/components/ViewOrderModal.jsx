
import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";

const money = (value) =>
    Number(value || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

const formatNumber = (value) =>
    Number(value || 0).toLocaleString("en-PH", {
        maximumFractionDigits: 3,
    });

const formatDateTime = (value) => {
    if (!value) return "—";

    return new Date(value).toLocaleString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Manila",
    });
};

const formatLabel = (value) => {
    if (!value) return "—";

    const labels = {
        cash: "Cash",
        gcash: "GCash",
        maya: "Maya",
        bank_transfer: "Bank Transfer",
    };

    return (
        labels[value] ||
        String(value)
            .replace(/_/g, " ")
            .replace(/\b\w/g, (character) =>
                character.toUpperCase()
            )
    );
};

function Icon({ name, size = 22 }) {
    const icons = {
        close: (
            <>
                <path d="m6 6 12 12" />
                <path d="M18 6 6 18" />
            </>
        ),

        receipt: (
            <>
                <path d="M4 3v18l4-2 4 2 4-2 4 2V3l-4 2-4-2-4 2-4-2Z" />
                <path d="M8 10h8" />
                <path d="M8 14h8" />
            </>
        ),

        package: (
            <>
                <path d="m12 3 9 5-9 5-9-5 9-5Z" />
                <path d="M3 8v8l9 5 9-5V8" />
                <path d="M12 13v8" />
            </>
        ),

        wallet: (
            <>
                <rect x="3" y="5" width="18" height="15" rx="2" />
                <path d="M21 10h-6a3 3 0 0 0 0 6h6" />
                <path d="M15 13h.01" />
            </>
        ),

        alert: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v5" />
                <path d="M12 16h.01" />
            </>
        ),

        refresh: (
            <>
                <path d="M3 12a9 9 0 1 1 9 9" />
                <path d="M3 4v8h8" />
            </>
        ),
    };

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {icons[name] || icons.alert}
        </svg>
    );
}

function DetailField({ label, value }) {
    return (
        <div className="cashier-order-modal-field">
            <span>{label}</span>
            <strong>{value ?? "—"}</strong>
        </div>
    );
}

function StatusBadge({ status }) {
    const normalizedStatus = String(
        status || "unknown"
    ).toLowerCase();

    const validStatuses = [
        "completed",
        "pending",
        "cancelled",
        "voided",
    ];

    const statusClass = validStatuses.includes(
        normalizedStatus
    )
        ? normalizedStatus
        : "unknown";

    return (
        <span
            className={`cashier-orders-status ${statusClass}`}
        >
            <span className="cashier-orders-status-dot" />
            {formatLabel(normalizedStatus)}
        </span>
    );
}

export default function ViewOrderModal({
    orderId,
    onClose,
}) {
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    const modalRef = useRef(null);
    const closeButtonRef = useRef(null);

    useEffect(() => {
        const controller = new AbortController();

        const fetchOrder = async () => {
            setLoading(true);
            setError("");
            setOrder(null);

            try {
                const response = await fetch(
                    `/cashier/orders/${orderId}`,
                    {
                        method: "GET",
                        credentials: "same-origin",
                        headers: {
                            Accept: "application/json",
                            "X-Requested-With":
                                "XMLHttpRequest",
                        },
                        signal: controller.signal,
                    }
                );

                if (!response.ok) {
                    if (response.status === 403) {
                        throw new Error(
                            "You are not authorized to view this order."
                        );
                    }

                    if (response.status === 404) {
                        throw new Error(
                            "The requested order could not be found."
                        );
                    }

                    if (response.status === 401) {
                        throw new Error(
                            "Your session has expired. Please log in again."
                        );
                    }

                    throw new Error(
                        "Unable to retrieve order details."
                    );
                }

                const data = await response.json();

                if (!data.order) {
                    throw new Error(
                        "Order information is unavailable."
                    );
                }

                if (!controller.signal.aborted) {
                    setOrder(data.order);
                }
            } catch (requestError) {
                if (
                    requestError.name !== "AbortError" &&
                    !controller.signal.aborted
                ) {
                    setError(
                        requestError.message ||
                            "Something went wrong."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchOrder();

        return () => controller.abort();
    }, [orderId, retryCount]);

    useEffect(() => {
        const previousOverflow =
            document.body.style.overflow;

        const previousFocus = document.activeElement;

        document.body.style.overflow = "hidden";

        closeButtonRef.current?.focus();

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                onClose();
                return;
            }

            if (event.key === "Tab") {
                const focusableElements =
                    modalRef.current?.querySelectorAll(
                        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex="0"]'
                    );

                if (!focusableElements?.length) return;

                const first = focusableElements[0];

                const last =
                    focusableElements[
                        focusableElements.length - 1
                    ];

                if (
                    event.shiftKey &&
                    document.activeElement === first
                ) {
                    event.preventDefault();
                    last.focus();
                } else if (
                    !event.shiftKey &&
                    document.activeElement === last
                ) {
                    event.preventDefault();
                    first.focus();
                }
            }
        };

        document.addEventListener(
            "keydown",
            handleKeyDown
        );

        return () => {
            document.body.style.overflow =
                previousOverflow;

            document.removeEventListener(
                "keydown",
                handleKeyDown
            );

            previousFocus?.focus();
        };
    }, [onClose]);

    const items = Array.isArray(order?.items)
        ? order.items
        : [];

    const payments = Array.isArray(order?.payments)
        ? order.payments
        : [];

    const totalQuantity = items.reduce(
        (total, item) =>
            total + Number(item.quantity || 0),
        0
    );

    const handleBackdropClick = (event) => {
        if (event.target === event.currentTarget) {
            onClose();
        }
    };

    return createPortal(
        <div
            className="cashier-order-modal-overlay"
            onClick={handleBackdropClick}
        >
            <div
                ref={modalRef}
                className="cashier-order-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="cashier-order-modal-title"
            >
                <div className="cashier-order-modal-header">
                    <div className="cashier-order-modal-heading">
                        <div className="cashier-order-modal-header-icon">
                            <Icon name="receipt" size={25} />
                        </div>

                        <div>
                            <h2 id="cashier-order-modal-title">
                                Order Details
                            </h2>

                            <p>
                                View transaction and payment
                                information.
                            </p>
                        </div>
                    </div>

                    <button
                        ref={closeButtonRef}
                        type="button"
                        className="cashier-order-modal-close"
                        onClick={onClose}
                        aria-label="Close order details"
                    >
                        <Icon name="close" size={22} />
                    </button>
                </div>

                <div className="cashier-order-modal-body">
                    {loading && (
                        <div
                            className="cashier-order-modal-loading"
                            role="status"
                        >
                            <div className="cashier-order-modal-spinner" />

                            <strong>
                                Loading order details...
                            </strong>

                            <p>
                                Please wait while we retrieve
                                the transaction.
                            </p>
                        </div>
                    )}

                    {!loading && error && (
                        <div
                            className="cashier-order-modal-error"
                            role="alert"
                        >
                            <div className="cashier-order-modal-error-icon">
                                <Icon
                                    name="alert"
                                    size={32}
                                />
                            </div>

                            <strong>
                                Unable to load order
                            </strong>

                            <p>{error}</p>

                            <button
                                type="button"
                                className="cashier-order-modal-retry"
                                onClick={() =>
                                    setRetryCount(
                                        (count) => count + 1
                                    )
                                }
                            >
                                <Icon
                                    name="refresh"
                                    size={16}
                                />

                                Try Again
                            </button>
                        </div>
                    )}

                    {!loading && !error && order && (
                        <>
                            <div className="cashier-order-modal-banner">
                                <div>
                                    <span>
                                        Transaction Number
                                    </span>

                                    <h3>
                                        {order.transaction_number}
                                    </h3>
                                </div>

                                <StatusBadge
                                    status={order.status}
                                />
                            </div>

                            <div className="cashier-order-modal-details">
                                <DetailField
                                    label="Cashier"
                                    value={
                                        order.user?.name || "—"
                                    }
                                />

                                <DetailField
                                    label="Transaction Date"
                                    value={formatDateTime(
                                        order.created_at
                                    )}
                                />

                                <DetailField
                                    label="Completed At"
                                    value={formatDateTime(
                                        order.completed_at
                                    )}
                                />

                                <DetailField
                                    label="Total Items"
                                    value={formatNumber(
                                        totalQuantity
                                    )}
                                />
                            </div>

                            <section className="cashier-order-modal-section">
                                <div className="cashier-order-modal-section-heading">
                                    <Icon
                                        name="package"
                                        size={20}
                                    />

                                    <h3>Order Items</h3>

                                    <span>
                                        {items.length} products
                                    </span>
                                </div>

                                <div className="cashier-order-modal-table-wrapper">
                                    <table className="cashier-order-modal-table">
                                        <thead>
                                            <tr>
                                                <th>Product</th>
                                                <th>Qty</th>
                                                <th>
                                                    Unit Price
                                                </th>
                                                <th>
                                                    Subtotal
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {items.map(
                                                (item) => (
                                                    <tr
                                                        key={
                                                            item.id
                                                        }
                                                    >
                                                        <td>
                                                            <div className="cashier-order-modal-product">
                                                                <strong>
                                                                    {item.product_name ||
                                                                        "Unknown Product"}
                                                                </strong>

                                                                <small>
                                                                    {item.product_sku ||
                                                                        "—"}
                                                                </small>
                                                            </div>
                                                        </td>

                                                        <td>
                                                            {formatNumber(
                                                                item.quantity
                                                            )}
                                                        </td>

                                                        <td>
                                                            {money(
                                                                item.unit_price
                                                            )}
                                                        </td>

                                                        <td>
                                                            <strong>
                                                                {money(
                                                                    item.subtotal
                                                                )}
                                                            </strong>
                                                        </td>
                                                    </tr>
                                                )
                                            )}

                                            {items.length ===
                                                0 && (
                                                <tr>
                                                    <td
                                                        colSpan={
                                                            4
                                                        }
                                                        className="cashier-order-modal-empty-row"
                                                    >
                                                        No items
                                                        recorded.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="cashier-order-modal-summary">
                                    <div className="cashier-order-modal-summary-row">
                                        <span>Subtotal</span>

                                        <strong>
                                            {money(
                                                order.subtotal
                                            )}
                                        </strong>
                                    </div>

                                    <div className="cashier-order-modal-summary-row">
                                        <span>Discount</span>

                                        <strong>
                                            {money(
                                                order.discount_amount
                                            )}
                                        </strong>
                                    </div>

                                    <div className="cashier-order-modal-total">
                                        <span>
                                            Total Amount
                                        </span>

                                        <strong>
                                            {money(
                                                order.total_amount
                                            )}
                                        </strong>
                                    </div>
                                </div>
                            </section>

                            <section className="cashier-order-modal-section">
                                <div className="cashier-order-modal-section-heading">
                                    <Icon
                                        name="wallet"
                                        size={20}
                                    />

                                    <h3>
                                        Payment Information
                                    </h3>
                                </div>

                                {payments.length === 0 ? (
                                    <div className="cashier-order-modal-no-payment">
                                        No payment information
                                        has been recorded for
                                        this order.
                                    </div>
                                ) : (
                                    <div className="cashier-order-modal-payments">
                                        {payments.map(
                                            (
                                                payment,
                                                index
                                            ) => (
                                                <div
                                                    key={
                                                        payment.id
                                                    }
                                                    className="cashier-order-modal-payment-card"
                                                >
                                                    <div className="cashier-order-modal-payment-header">
                                                        <strong>
                                                            {formatLabel(
                                                                payment.payment_method
                                                            )}
                                                        </strong>

                                                        <span className="cashier-order-modal-payment-status">
                                                            {formatLabel(
                                                                payment.status
                                                            )}
                                                        </span>
                                                    </div>

                                                    {payments.length >
                                                        1 && (
                                                        <p className="cashier-order-modal-payment-number">
                                                            Payment{" "}
                                                            {index +
                                                                1}
                                                        </p>
                                                    )}

                                                    <div className="cashier-order-modal-payment-grid">
                                                        <DetailField
                                                            label="Payment Amount"
                                                            value={money(
                                                                payment.amount
                                                            )}
                                                        />

                                                        <DetailField
                                                            label="Amount Received"
                                                            value={
                                                                payment.amount_received !=
                                                                null
                                                                    ? money(
                                                                          payment.amount_received
                                                                      )
                                                                    : "—"
                                                            }
                                                        />

                                                        <DetailField
                                                            label="Change"
                                                            value={
                                                                payment.change_amount !=
                                                                null
                                                                    ? money(
                                                                          payment.change_amount
                                                                      )
                                                                    : "—"
                                                            }
                                                        />

                                                        <DetailField
                                                            label="Reference Number"
                                                            value={
                                                                payment.reference_number ||
                                                                "—"
                                                            }
                                                        />

                                                        <DetailField
                                                            label="Payment Date"
                                                            value={formatDateTime(
                                                                payment.paid_at
                                                            )}
                                                        />
                                                    </div>
                                                </div>
                                            )
                                        )}
                                    </div>
                                )}
                            </section>

                            {order.notes && (
                                <section className="cashier-order-modal-notes">
                                    <h3>Order Notes</h3>

                                    <p>{order.notes}</p>
                                </section>
                            )}

                            {order.status === "voided" && (
                                <section className="cashier-order-modal-void-info">
                                    <h3>
                                        Void Information
                                    </h3>

                                    <DetailField
                                        label="Voided At"
                                        value={formatDateTime(
                                            order.voided_at
                                        )}
                                    />

                                    <DetailField
                                        label="Reason"
                                        value={
                                            order.void_reason ||
                                            "No reason recorded."
                                        }
                                    />
                                </section>
                            )}
                        </>
                    )}
                </div>

                <div className="cashier-order-modal-footer">
                    <span>
                        Transaction details are read-only.
                    </span>

                    <button
                        type="button"
                        className="cashier-order-modal-close-button"
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}
