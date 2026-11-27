
import React, { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import CashierLayout from "../../../Layouts/CashierLayout.jsx";
import ViewOrderModal from "./components/ViewOrderModal.jsx";
import "../../../../css/cashier/orders.css";

const money = (value) =>
    Number(value || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

const formatNumber = (value) =>
    Number(value || 0).toLocaleString("en-PH", {
        maximumFractionDigits: 3,
    });

const formatDate = (value) => {
    if (!value) return "—";

    return new Date(value).toLocaleDateString("en-PH", {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "Asia/Manila",
    });
};

const formatTime = (value) => {
    if (!value) return "—";

    return new Date(value).toLocaleTimeString("en-PH", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Manila",
    });
};

function Icon({ name, size = 22 }) {
    const icons = {
        clipboard: (
            <>
                <rect x="5" y="4" width="14" height="17" rx="2" />
                <rect x="9" y="2" width="6" height="4" rx="1" />
                <path d="M9 11h6" />
                <path d="M9 15h6" />
                <path d="M9 18h4" />
            </>
        ),

        check: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="m8 12 3 3 5-6" />
            </>
        ),

        clock: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
            </>
        ),

        cancelled: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="m9 9 6 6" />
                <path d="m15 9-6 6" />
            </>
        ),

        voided: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="m6 6 12 12" />
            </>
        ),

        wallet: (
            <>
                <path d="M20 8V6a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a3 3 0 0 1-3-3V7" />
                <path d="M22 13h-5a2 2 0 0 0 0 4h5" />
                <path d="M17 15h.01" />
            </>
        ),

        search: (
            <>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
            </>
        ),

        calendar: (
            <>
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4" />
                <path d="M8 3v4" />
                <path d="M3 10h18" />
            </>
        ),

        eye: (
            <>
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
            </>
        ),

        plus: (
            <>
                <path d="M12 5v14" />
                <path d="M5 12h14" />
            </>
        ),

        cart: (
            <>
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.5 13h12l2-9H6" />
            </>
        ),

        chevronLeft: (
            <path d="m15 18-6-6 6-6" />
        ),

        chevronRight: (
            <path d="m9 18 6-6-6-6" />
        ),

        filter: (
            <>
                <path d="M4 7h16" />
                <path d="M7 12h10" />
                <path d="M10 17h4" />
            </>
        ),

        reset: (
            <>
                <path d="M3 12a9 9 0 1 1 9 9" />
                <path d="M3 4v8h8" />
            </>
        ),

        info: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v5" />
                <path d="M12 8h.01" />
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
            {icons[name] || icons.info}
        </svg>
    );
}

function StatCard({
    title,
    value,
    description,
    icon,
    variant = "green",
}) {
    return (
        <div className="cashier-orders-stat-card">
            <div className="cashier-orders-stat-header">
                <span className="cashier-orders-stat-label">
                    {title}
                </span>

                <div
                    className={`cashier-orders-stat-icon ${variant}`}
                >
                    <Icon name={icon} size={21} />
                </div>
            </div>

            <strong className="cashier-orders-stat-value">
                {value}
            </strong>

            <p className="cashier-orders-stat-description">
                {description}
            </p>
        </div>
    );
}

function StatusBadge({ status }) {
    const normalizedStatus = String(
        status || "unknown"
    ).toLowerCase();

    const labels = {
        completed: "Completed",
        pending: "Pending",
        cancelled: "Cancelled",
        voided: "Voided",
    };

    const statusClass = Object.prototype.hasOwnProperty.call(
        labels,
        normalizedStatus
    )
        ? normalizedStatus
        : "unknown";

    return (
        <span
            className={`cashier-orders-status ${statusClass}`}
        >
            <span className="cashier-orders-status-dot" />

            {labels[normalizedStatus] || "Unknown"}
        </span>
    );
}

function PaymentMethod({ payments = [] }) {
    const methods = [
        ...new Set(
            payments
                .filter(
                    (payment) =>
                        payment.payment_method &&
                        !["failed", "cancelled", "voided", "refunded"].includes(
                            String(payment.status || "").toLowerCase()
                        )
                )
                .map((payment) =>
                    String(payment.payment_method).toLowerCase()
                )
        ),
    ];

    if (methods.length === 0) {
        return (
            <span className="cashier-orders-no-payment">
                —
            </span>
        );
    }

    if (methods.length > 1) {
        return (
            <span className="cashier-orders-payment-method">
                Multiple
            </span>
        );
    }

    const labels = {
        cash: "Cash",
        gcash: "GCash",
        maya: "Maya",
        card: "Card",
        bank_transfer: "Bank Transfer",
    };

    const method = methods[0];

    return (
        <span className="cashier-orders-payment-method">
            {labels[method] ||
                method
                    .replace(/_/g, " ")
                    .replace(/\b\w/g, (character) =>
                        character.toUpperCase()
                    )}
        </span>
    );
}

function EmptyOrders({ hasFilters, onReset }) {
    return (
        <div className="cashier-orders-empty">
            <div className="cashier-orders-empty-icon">
                <Icon
                    name={hasFilters ? "search" : "clipboard"}
                    size={36}
                />
            </div>

            <strong>
                {hasFilters
                    ? "No matching orders"
                    : "No orders found"}
            </strong>

            <p>
                {hasFilters
                    ? "Try adjusting your search or filters to find the order you are looking for."
                    : "Your recorded customer orders will appear here once you complete a sale."}
            </p>

            {hasFilters ? (
                <button
                    type="button"
                    className="cashier-orders-empty-button"
                    onClick={onReset}
                >
                    <Icon name="reset" size={16} />
                    Reset Filters
                </button>
            ) : (
                <Link
                    href="/cashier/pos"
                    className="cashier-orders-empty-button"
                >
                    <Icon name="cart" size={17} />
                    Go to Point of Sale
                </Link>
            )}
        </div>
    );
}

function Pagination({ orders, processing }) {
    const currentPage = Number(orders.current_page || 1);
    const lastPage = Number(orders.last_page || 1);
    const total = Number(orders.total || 0);

    const pageNumbers = [
        ...new Set([
            1,
            currentPage - 1,
            currentPage,
            currentPage + 1,
            lastPage,
        ]),
    ]
        .filter((page) => page >= 1 && page <= lastPage)
        .sort((a, b) => a - b);

    const goToPage = (page) => {
        if (
            processing ||
            page < 1 ||
            page > lastPage ||
            page === currentPage
        ) {
            return;
        }

        const url = new URL(window.location.href);

        url.searchParams.set("page", String(page));

        router.get(
            url.pathname,
            Object.fromEntries(url.searchParams.entries()),
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        );
    };

    return (
        <div className="cashier-orders-pagination">
            <span className="cashier-orders-pagination-info">
                {total > 0
                    ? `Showing ${orders.from || 0}–${orders.to || 0} of ${formatNumber(total)} orders`
                    : "Showing 0 orders"}
            </span>

            <div className="cashier-orders-pagination-controls">
                <button
                    type="button"
                    className="cashier-orders-page-button"
                    disabled={
                        currentPage <= 1 || processing
                    }
                    onClick={() =>
                        goToPage(currentPage - 1)
                    }
                    aria-label="Previous page"
                >
                    <Icon name="chevronLeft" size={17} />
                </button>

                {pageNumbers.map((page, index) => (
                    <React.Fragment key={page}>
                        {index > 0 &&
                            page - pageNumbers[index - 1] > 1 && (
                                <span className="cashier-orders-page-ellipsis">
                                    …
                                </span>
                            )}

                        <button
                            type="button"
                            className={`cashier-orders-page-button ${
                                currentPage === page
                                    ? "is-active"
                                    : ""
                            }`}
                            onClick={() => goToPage(page)}
                            disabled={processing}
                            aria-current={
                                currentPage === page
                                    ? "page"
                                    : undefined
                            }
                        >
                            {page}
                        </button>
                    </React.Fragment>
                ))}

                <button
                    type="button"
                    className="cashier-orders-page-button"
                    disabled={
                        currentPage >= lastPage || processing
                    }
                    onClick={() =>
                        goToPage(currentPage + 1)
                    }
                    aria-label="Next page"
                >
                    <Icon name="chevronRight" size={17} />
                </button>
            </div>
        </div>
    );
}

export default function Orders({
    orders = {},
    stats = {},
    filters = {},
}) {
    const [search, setSearch] = useState(
        filters.search || ""
    );

    const [status, setStatus] = useState(
        filters.status || "all"
    );

    const [dateFrom, setDateFrom] = useState(
        filters.date_from || ""
    );

    const [dateTo, setDateTo] = useState(
        filters.date_to || ""
    );

    const [processing, setProcessing] = useState(false);
    const [filterError, setFilterError] = useState("");

    const [selectedOrderId, setSelectedOrderId] =
        useState(null);

    const orderList = Array.isArray(orders.data)
        ? orders.data
        : [];

    const hasFilters = Boolean(
        filters.search ||
        (filters.status && filters.status !== "all") ||
        filters.date_from ||
        filters.date_to
    );

    const statCards = [
        {
            title: "Total Orders",
            value: formatNumber(stats.total_orders),
            description: "All recorded orders",
            icon: "clipboard",
            variant: "blue",
        },
        {
            title: "Completed",
            value: formatNumber(stats.completed_orders),
            description: "Successfully completed orders",
            icon: "check",
            variant: "green",
        },
        {
            title: "Pending",
            value: formatNumber(stats.pending_orders),
            description: "Orders awaiting completion",
            icon: "clock",
            variant: "amber",
        },
        {
            title: "Cancelled",
            value: formatNumber(stats.cancelled_orders),
            description: "Cancelled customer orders",
            icon: "cancelled",
            variant: "red",
        },
        {
            title: "Voided",
            value: formatNumber(stats.voided_orders),
            description: "Voided transactions",
            icon: "voided",
            variant: "purple",
        },
        {
            title: "Total Sales",
            value: money(stats.total_sales),
            description: "All completed sales",
            icon: "wallet",
            variant: "green",
        },
    ];

    const applyFilters = (event) => {
        event.preventDefault();

        if (processing) return;

        setFilterError("");

        if (dateFrom && dateTo && dateTo < dateFrom) {
            setFilterError(
                "The end date must be on or after the start date."
            );
            return;
        }

        const query = {};

        if (search.trim()) {
            query.search = search.trim();
        }

        if (status !== "all") {
            query.status = status;
        }

        if (dateFrom) {
            query.date_from = dateFrom;
        }

        if (dateTo) {
            query.date_to = dateTo;
        }

        router.get("/cashier/orders", query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,

            onStart: () => setProcessing(true),

            onError: (errors) => {
                setFilterError(
                    Object.values(errors)[0] ||
                    "Unable to apply the selected filters."
                );
            },

            onFinish: () => setProcessing(false),
        });
    };

    const resetFilters = () => {
        if (processing) return;

        setSearch("");
        setStatus("all");
        setDateFrom("");
        setDateTo("");
        setFilterError("");

        router.get("/cashier/orders", {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,

            onStart: () => setProcessing(true),

            onFinish: () => setProcessing(false),
        });
    };

    const openOrder = (orderId) => {
        setSelectedOrderId(orderId);
    };

    const closeOrder = () => {
        setSelectedOrderId(null);
    };

    return (
        <CashierLayout>
            <Head title="Cashier - Orders" />

            <div className="cashier-orders-page">
                <div className="cashier-orders-heading">
                    <div>
                        <h1>Orders</h1>

                        <p>
                            View and manage your recorded
                            customer transactions.
                        </p>
                    </div>

                    <Link
                        href="/cashier/pos"
                        className="cashier-orders-new-sale"
                    >
                        <Icon name="plus" size={19} />
                        New Sale
                    </Link>
                </div>

                <section
                    className="cashier-orders-stats"
                    aria-label="Order statistics"
                >
                    {statCards.map((stat) => (
                        <StatCard
                            key={stat.title}
                            title={stat.title}
                            value={stat.value}
                            description={stat.description}
                            icon={stat.icon}
                            variant={stat.variant}
                        />
                    ))}
                </section>

                <section className="cashier-orders-panel">
                    <div className="cashier-orders-panel-header">
                        <div>
                            <h2>Order History</h2>

                            <p>
                                Browse and review your customer
                                orders and payment transactions.
                            </p>
                        </div>

                        <span className="cashier-orders-record-count">
                            {formatNumber(orders.total)} records
                        </span>
                    </div>

                    <form
                        className="cashier-orders-filters"
                        onSubmit={applyFilters}
                    >
                        <div className="cashier-orders-filter-fields">
                            <div className="cashier-orders-filter-group cashier-orders-search-group">
                                <label htmlFor="orders-search">
                                    Search Orders
                                </label>

                                <div className="cashier-orders-search">
                                    <Icon name="search" size={19} />

                                    <input
                                        id="orders-search"
                                        type="search"
                                        value={search}
                                        maxLength={255}
                                        placeholder="Search transaction number..."
                                        onChange={(event) =>
                                            setSearch(
                                                event.target.value
                                            )
                                        }
                                    />
                                </div>
                            </div>

                            <div className="cashier-orders-filter-group">
                                <label htmlFor="orders-status">
                                    Status
                                </label>

                                <select
                                    id="orders-status"
                                    value={status}
                                    onChange={(event) =>
                                        setStatus(
                                            event.target.value
                                        )
                                    }
                                >
                                    <option value="all">
                                        All Status
                                    </option>

                                    <option value="completed">
                                        Completed
                                    </option>

                                    <option value="pending">
                                        Pending
                                    </option>

                                    <option value="cancelled">
                                        Cancelled
                                    </option>

                                    <option value="voided">
                                        Voided
                                    </option>
                                </select>
                            </div>

                            <div className="cashier-orders-filter-group">
                                <label htmlFor="orders-date-from">
                                    Date From
                                </label>

                                <input
                                    id="orders-date-from"
                                    type="date"
                                    value={dateFrom}
                                    max={dateTo || undefined}
                                    onChange={(event) =>
                                        setDateFrom(
                                            event.target.value
                                        )
                                    }
                                />
                            </div>

                            <div className="cashier-orders-filter-group">
                                <label htmlFor="orders-date-to">
                                    Date To
                                </label>

                                <input
                                    id="orders-date-to"
                                    type="date"
                                    value={dateTo}
                                    min={dateFrom || undefined}
                                    onChange={(event) =>
                                        setDateTo(
                                            event.target.value
                                        )
                                    }
                                />
                            </div>

                            <div className="cashier-orders-filter-actions">
                                <button
                                    type="submit"
                                    className="cashier-orders-apply-button"
                                    disabled={processing}
                                >
                                    <Icon name="filter" size={17} />

                                    {processing
                                        ? "Loading..."
                                        : "Apply Filters"}
                                </button>

                                <button
                                    type="button"
                                    className="cashier-orders-reset-button"
                                    onClick={resetFilters}
                                    disabled={processing}
                                    title="Reset filters"
                                    aria-label="Reset filters"
                                >
                                    <Icon name="reset" size={18} />
                                </button>
                            </div>
                        </div>

                        {filterError && (
                            <div
                                className="cashier-orders-filter-error"
                                role="alert"
                            >
                                <Icon name="info" size={17} />

                                <span>{filterError}</span>
                            </div>
                        )}
                    </form>

                    <div
                        className={`cashier-orders-table-container ${
                            processing ? "is-loading" : ""
                        }`}
                        aria-busy={processing}
                    >
                        <div className="cashier-orders-table-wrapper">
                            <table className="cashier-orders-table">
                                <thead>
                                    <tr>
                                        <th>Transaction No.</th>
                                        <th>Date & Time</th>
                                        <th>Items</th>
                                        <th>Total Amount</th>
                                        <th>Payment Method</th>
                                        <th>Status</th>
                                        <th className="cashier-orders-action-column">
                                            Action
                                        </th>
                                    </tr>
                                </thead>

                                {orderList.length > 0 && (
                                    <tbody>
                                        {orderList.map((order) => (
                                            <tr key={order.id}>
                                                <td>
                                                    <strong className="cashier-orders-transaction-number">
                                                        {order.transaction_number ||
                                                            "—"}
                                                    </strong>
                                                </td>

                                                <td>
                                                    <div className="cashier-orders-transaction-date">
                                                        <span>
                                                            {formatDate(
                                                                order.created_at
                                                            )}
                                                        </span>

                                                        <small>
                                                            {formatTime(
                                                                order.created_at
                                                            )}
                                                        </small>
                                                    </div>
                                                </td>

                                                <td>
                                                    <span className="cashier-orders-item-count">
                                                        {formatNumber(
                                                            order.total_quantity ??
                                                            order.items_count
                                                        )}
                                                    </span>
                                                </td>

                                                <td>
                                                    <strong className="cashier-orders-amount">
                                                        {money(
                                                            order.total_amount
                                                        )}
                                                    </strong>
                                                </td>

                                                <td>
                                                    <PaymentMethod
                                                        payments={
                                                            order.payments || []
                                                        }
                                                    />
                                                </td>

                                                <td>
                                                    <StatusBadge
                                                        status={
                                                            order.status
                                                        }
                                                    />
                                                </td>

                                                <td className="cashier-orders-action-column">
                                                    <button
                                                        type="button"
                                                        className="cashier-orders-view-button"
                                                        onClick={() =>
                                                            openOrder(
                                                                order.id
                                                            )
                                                        }
                                                        title="View order details"
                                                        aria-label={`View order ${order.transaction_number}`}
                                                    >
                                                        <Icon
                                                            name="eye"
                                                            size={17}
                                                        />

                                                        <span>
                                                            View
                                                        </span>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                )}
                            </table>
                        </div>

                        {orderList.length === 0 && (
                            <EmptyOrders
                                hasFilters={hasFilters}
                                onReset={resetFilters}
                            />
                        )}
                    </div>

                    <Pagination
                        orders={orders}
                        processing={processing}
                    />
                </section>

                <div className="cashier-orders-footer-note">
                    <Icon name="info" size={17} />

                    <span>
                        You can only view orders recorded under
                        your cashier account. Order statistics
                        represent your all-time transactions.
                        Total sales exclude pending, cancelled,
                        and voided orders.
                    </span>
                </div>
            </div>

            {selectedOrderId !== null && (
                <ViewOrderModal
                    key={selectedOrderId}
                    orderId={selectedOrderId}
                    onClose={closeOrder}
                />
            )}
        </CashierLayout>
    );
}
