
import React from "react";
import { Head, Link } from "@inertiajs/react";
import CashierLayout from "../../../Layouts/CashierLayout.jsx";
import "../../../../css/cashier/dashboard.css";

const money = (value) =>
    Number(value || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

const formatNumber = (value) =>
    Number(value || 0).toLocaleString("en-PH");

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

const formatCurrentDate = (value) => {
    const date = value
        ? new Date(`${value}T00:00:00+08:00`)
        : new Date();

    return date.toLocaleDateString("en-PH", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "Asia/Manila",
    });
};

function Icon({ name, size = 24 }) {
    const icons = {
        wallet: (
            <>
                <path d="M20 8V6a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a3 3 0 0 1-3-3V7" />
                <path d="M22 13h-5a2 2 0 0 0 0 4h5" />
                <path d="M17 15h.01" />
            </>
        ),

        receipt: (
            <>
                <path d="M4 3l2 2 2-2 2 2 2-2 2 2 2-2 2 2 2-2v18l-2-2-2 2-2-2-2 2-2-2-2 2-2-2-2 2Z" />
                <path d="M8 9h8" />
                <path d="M8 13h8" />
                <path d="M8 17h5" />
            </>
        ),

        clock: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
            </>
        ),

        package: (
            <>
                <path d="m3 7 9-4 9 4-9 4-9-4Z" />
                <path d="M3 7v10l9 4 9-4V7" />
                <path d="M12 11v10" />
                <path d="m7.5 5 9 4" />
            </>
        ),

        cart: (
            <>
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.5 13h12l2-9H6" />
            </>
        ),

        clipboard: (
            <>
                <rect
                    x="5"
                    y="4"
                    width="14"
                    height="17"
                    rx="2"
                />
                <rect
                    x="9"
                    y="2"
                    width="6"
                    height="4"
                    rx="1"
                />
                <path d="M9 11h6" />
                <path d="M9 15h6" />
                <path d="M9 18h4" />
            </>
        ),

        calendar: (
            <>
                <rect
                    x="3"
                    y="5"
                    width="18"
                    height="16"
                    rx="2"
                />
                <path d="M16 3v4" />
                <path d="M8 3v4" />
                <path d="M3 10h18" />
            </>
        ),

        arrowRight: (
            <>
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
            </>
        ),

        chevronRight: (
            <path d="m9 18 6-6-6-6" />
        ),

        check: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="m8 12 3 3 5-6" />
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
        <div className="cashier-dashboard-stat-card">
            <div className="cashier-dashboard-stat-header">
                <span className="cashier-dashboard-stat-label">
                    {title}
                </span>

                <div
                    className={`cashier-dashboard-stat-icon ${variant}`}
                >
                    <Icon name={icon} size={22} />
                </div>
            </div>

            <strong className="cashier-dashboard-stat-value">
                {value}
            </strong>

            <p className="cashier-dashboard-stat-description">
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
            className={`cashier-dashboard-status ${statusClass}`}
        >
            <span className="cashier-dashboard-status-dot" />

            {labels[normalizedStatus] || "Unknown"}
        </span>
    );
}

function EmptyTransactions() {
    return (
        <div className="cashier-dashboard-empty">
            <div className="cashier-dashboard-empty-icon">
                <Icon name="receipt" size={34} />
            </div>

            <strong>No transactions yet</strong>

            <p>
                Your recent transactions will appear here
                once you complete a sale.
            </p>

            <Link
                href="/cashier/pos"
                className="cashier-dashboard-empty-button"
            >
                <Icon name="cart" size={16} />
                Go to Point of Sale
            </Link>
        </div>
    );
}

export default function Index({
    cashier = {},
    stats = {},
    recentTransactions = [],
    currentDate = null,
}) {
    const cashierName = cashier.name || "Cashier";

    const todaySales =
        Number(stats.today_sales || 0);

    const todayTransactions =
        Number(stats.today_transactions || 0);

    const pendingOrders =
        Number(stats.pending_orders || 0);

    const itemsSoldToday =
        Number(stats.items_sold_today || 0);

    const statCards = [
        {
            title: "Today's Sales",
            value: money(todaySales),
            description: "Total completed sales today",
            icon: "wallet",
            variant: "green",
        },
        {
            title: "Today's Transactions",
            value: formatNumber(todayTransactions),
            description: "Completed transactions today",
            icon: "receipt",
            variant: "blue",
        },
        {
            title: "Pending Orders",
            value: formatNumber(pendingOrders),
            description: "Orders awaiting completion",
            icon: "clock",
            variant: "amber",
        },
        {
            title: "Items Sold Today",
            value: formatNumber(itemsSoldToday),
            description: "Total product quantities sold",
            icon: "package",
            variant: "purple",
        },
    ];

    return (
        <CashierLayout>
            <Head title="Cashier - Dashboard" />

            <div className="cashier-dashboard-page">
                <section className="cashier-dashboard-welcome">
                    <div className="cashier-dashboard-welcome-top">
                        <span className="cashier-dashboard-welcome-label">
                            CASHIER OVERVIEW
                        </span>

                        <div className="cashier-dashboard-welcome-date">
                            <Icon name="calendar" size={17} />

                            <span>
                                {formatCurrentDate(currentDate)}
                            </span>
                        </div>
                    </div>

                    <div className="cashier-dashboard-welcome-body">
                        <div className="cashier-dashboard-welcome-content">
                            <h2>
                                Welcome back, {cashierName}!
                            </h2>

                            <p>
                                Manage your daily transactions,
                                monitor customer orders, and
                                process sales efficiently.
                            </p>

                            <Link
                                href="/cashier/pos"
                                className="cashier-dashboard-welcome-button"
                            >
                                <Icon name="cart" size={18} />

                                Start New Sale

                                <Icon
                                    name="arrowRight"
                                    size={17}
                                />
                            </Link>
                        </div>

                        <div
                            className="cashier-dashboard-welcome-decoration"
                            aria-hidden="true"
                        >
                            <div className="cashier-dashboard-decoration-circle">
                                <Icon name="cart" size={82} />
                            </div>
                        </div>
                    </div>
                </section>

                <section
                    className="cashier-dashboard-stats"
                    aria-label="Cashier statistics"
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

                <div className="cashier-dashboard-content">
                    <section className="cashier-dashboard-panel cashier-dashboard-transactions">
                        <div className="cashier-dashboard-panel-header">
                            <div>
                                <h2>Recent Transactions</h2>

                                <p>
                                    Your latest sales and
                                    customer orders.
                                </p>
                            </div>

                            <Link
                                href="/cashier/orders"
                                className="cashier-dashboard-view-all"
                            >
                                View All

                                <Icon
                                    name="chevronRight"
                                    size={16}
                                />
                            </Link>
                        </div>

                        {recentTransactions.length > 0 ? (
                            <div className="cashier-dashboard-table-wrapper">
                                <table className="cashier-dashboard-table">
                                    <thead>
                                        <tr>
                                            <th>Transaction No.</th>
                                            <th>Date & Time</th>
                                            <th>Items</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {recentTransactions.map(
                                            (transaction) => {
                                                const transactionDate =
                                                    transaction.completed_at ||
                                                    transaction.created_at;

                                                return (
                                                    <tr
                                                        key={
                                                            transaction.id
                                                        }
                                                    >
                                                        <td>
                                                            <strong className="cashier-dashboard-transaction-number">
                                                                {transaction.transaction_number ||
                                                                    "—"}
                                                            </strong>
                                                        </td>

                                                        <td>
                                                            <div className="cashier-dashboard-transaction-date">
                                                                <span>
                                                                    {formatDate(
                                                                        transactionDate
                                                                    )}
                                                                </span>

                                                                <small>
                                                                    {formatTime(
                                                                        transactionDate
                                                                    )}
                                                                </small>
                                                            </div>
                                                        </td>

                                                        <td>
                                                            {formatNumber(
                                                                transaction.items_count
                                                            )}
                                                        </td>

                                                        <td>
                                                            <strong className="cashier-dashboard-transaction-amount">
                                                                {money(
                                                                    transaction.total_amount
                                                                )}
                                                            </strong>
                                                        </td>

                                                        <td>
                                                            <StatusBadge
                                                                status={
                                                                    transaction.status
                                                                }
                                                            />
                                                        </td>
                                                    </tr>
                                                );
                                            }
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <EmptyTransactions />
                        )}
                    </section>

                    <aside className="cashier-dashboard-side">
                        <section className="cashier-dashboard-panel">
                            <div className="cashier-dashboard-panel-header">
                                <div>
                                    <h2>Quick Actions</h2>

                                    <p>
                                        Access your daily tasks.
                                    </p>
                                </div>
                            </div>

                            <div className="cashier-dashboard-actions">
                                <Link
                                    href="/cashier/pos"
                                    className="cashier-dashboard-action"
                                >
                                    <div className="cashier-dashboard-action-icon green">
                                        <Icon
                                            name="cart"
                                            size={23}
                                        />
                                    </div>

                                    <div className="cashier-dashboard-action-content">
                                        <strong>New Sale</strong>

                                        <span>
                                            Process a customer
                                            purchase
                                        </span>
                                    </div>

                                    <Icon
                                        name="chevronRight"
                                        size={18}
                                    />
                                </Link>

                                <Link
                                    href="/cashier/orders"
                                    className="cashier-dashboard-action"
                                >
                                    <div className="cashier-dashboard-action-icon blue">
                                        <Icon
                                            name="clipboard"
                                            size={23}
                                        />
                                    </div>

                                    <div className="cashier-dashboard-action-content">
                                        <strong>
                                            View Orders
                                        </strong>

                                        <span>
                                            Manage customer
                                            transactions
                                        </span>
                                    </div>

                                    <Icon
                                        name="chevronRight"
                                        size={18}
                                    />
                                </Link>
                            </div>
                        </section>

                        <section className="cashier-dashboard-panel">
                            <div className="cashier-dashboard-panel-header">
                                <div>
                                    <h2>Today's Summary</h2>

                                    <p>
                                        Your daily cashier
                                        performance.
                                    </p>
                                </div>
                            </div>

                            <div className="cashier-dashboard-summary">
                                <div className="cashier-dashboard-summary-row">
                                    <span>Completed Sales</span>

                                    <strong>
                                        {formatNumber(
                                            todayTransactions
                                        )}
                                    </strong>
                                </div>

                                <div className="cashier-dashboard-summary-row">
                                    <span>Items Sold</span>

                                    <strong>
                                        {formatNumber(
                                            itemsSoldToday
                                        )}
                                    </strong>
                                </div>

                                <div className="cashier-dashboard-summary-row">
                                    <span>Pending Orders</span>

                                    <strong className="cashier-dashboard-pending-value">
                                        {formatNumber(
                                            pendingOrders
                                        )}
                                    </strong>
                                </div>

                                <div className="cashier-dashboard-summary-divider" />

                                <div className="cashier-dashboard-summary-total">
                                    <span>Total Sales</span>

                                    <strong>
                                        {money(todaySales)}
                                    </strong>
                                </div>
                            </div>
                        </section>
                    </aside>
                </div>

                <div className="cashier-dashboard-footer-note">
                    <Icon name="info" size={16} />

                    <span>
                        Dashboard statistics reflect your own
                        recorded transactions. Daily sales
                        exclude cancelled and voided orders.
                    </span>
                </div>
            </div>
        </CashierLayout>
    );
}
