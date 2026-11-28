import React from "react";
import { ClipboardList } from "lucide-react";

import OrderSearch from "./OrderSearch.jsx";
import OrderFilters from "./OrderFilters.jsx";
import OrderPagination from "./OrderPagination.jsx";
import OrderActions from "./OrderActions.jsx";
import ViewOrderModal from "../Modals/ViewOrderModal.jsx";

import useOrderFilters from "../Hooks/useOrderFilters.js";
import useOrderDetails from "../Hooks/useOrderDetails.js";

import {
    formatCurrency,
    formatDateTime,
    formatNumber,
} from "../Utils/formatters.js";

import { ORDER_STATUS_LABELS } from "../Utils/constants.js";

const PAYMENT_METHOD_LABELS = {
    cash: "Cash",
    gcash: "GCash",
    maya: "Maya",
    card: "Card",
    bank_transfer: "Bank Transfer",
};

const PAYMENT_STATUS_LABELS = {
    pending: "Pending",
    paid: "Paid",
    refunded: "Refunded",
    voided: "Voided",
};

const formatPaymentMethod = (method) => {
    if (!method) return "—";

    return (
        PAYMENT_METHOD_LABELS[method] ??
        String(method)
            .replace(/_/g, " ")
            .replace(/\b\w/g, (character) =>
                character.toUpperCase()
            )
    );
};

export default function OrdersTable({
    orders = {},
    filters = {},
}) {
    const records = orders?.data ?? [];
    const total = orders?.total ?? 0;

    const {
        search,
        setSearch,
        appliedStatus,
        dateFrom,
        dateTo,
        dateError,
        hasActiveFilters,
        hasActiveDateFilters,
        hasPendingDateChanges,
        handleSearch,
        handleStatusChange,
        handleDateFromChange,
        handleDateToChange,
        handleApplyDateFilters,
        clearSearch,
        clearDateFilters,
        clearFilters,
    } = useOrderFilters(filters);

    const {
        order,
        isOpen,
        isLoading,
        error,
        viewOrder,
        closeModal,
    } = useOrderDetails();

    return (
        <>
            <section className="orders-records-section">
                <div className="orders-records-header">
                    <div>
                        <h2>Order Records</h2>
                        <p>
                            Review recorded orders and monitor their statuses.
                        </p>
                    </div>

                    <span className="orders-record-count">
                        {formatNumber(total)} Orders
                    </span>
                </div>

                <div className="orders-records-toolbar">
                    <OrderSearch
                        search={search}
                        setSearch={setSearch}
                        handleSearch={handleSearch}
                        clearSearch={clearSearch}
                    />

                    <OrderFilters
                        appliedStatus={appliedStatus}
                        dateFrom={dateFrom}
                        dateTo={dateTo}
                        dateError={dateError}
                        hasActiveFilters={hasActiveFilters}
                        hasActiveDateFilters={hasActiveDateFilters}
                        hasPendingDateChanges={hasPendingDateChanges}
                        handleStatusChange={handleStatusChange}
                        handleDateFromChange={handleDateFromChange}
                        handleDateToChange={handleDateToChange}
                        handleApplyDateFilters={handleApplyDateFilters}
                        clearDateFilters={clearDateFilters}
                        clearFilters={clearFilters}
                    />
                </div>

                {records.length === 0 ? (
                    <div className="orders-empty-state">
                        <div className="orders-empty-icon">
                            <ClipboardList
                                size={28}
                                strokeWidth={1.5}
                            />
                        </div>

                        <h3>
                            {hasActiveFilters
                                ? "No matching orders"
                                : "No orders found"}
                        </h3>

                        <p>
                            {hasActiveFilters
                                ? "No orders match your selected filters."
                                : "Orders recorded through the canteen system will appear here."}
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="orders-table-wrapper">
                            <table className="orders-table">
                                <thead>
                                    <tr>
                                        <th>Order Number</th>
                                        <th>Date &amp; Time</th>
                                        <th>Created By</th>
                                        <th>Items</th>
                                        <th>Total Amount</th>
                                        <th>Payment Method</th>
                                        <th>Payment Status</th>
                                        <th>Order Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {records.map((record) => (
                                        <tr key={record.id}>
                                            <td className="orders-number">
                                                {record.transaction_number}
                                            </td>

                                            <td>
                                                {formatDateTime(
                                                    record.created_at
                                                )}
                                            </td>

                                            <td>
                                                {record.created_by ??
                                                    "Unknown"}
                                            </td>

                                            <td>
                                                {formatNumber(
                                                    record.total_quantity ??
                                                        record.items_count ??
                                                        0
                                                )}
                                            </td>

                                            <td className="orders-amount">
                                                {formatCurrency(
                                                    record.total_amount
                                                )}
                                            </td>

                                            <td className="orders-payment-method">
                                                {formatPaymentMethod(
                                                    record.payment_method
                                                )}
                                            </td>

                                            <td>
                                                {record.payment_status ? (
                                                    <span
                                                        className={`orders-payment-badge orders-payment-${record.payment_status}`}
                                                    >
                                                        {PAYMENT_STATUS_LABELS[
                                                            record.payment_status
                                                        ] ??
                                                            record.payment_status}
                                                    </span>
                                                ) : (
                                                    <span className="orders-payment-badge orders-payment-none">
                                                        No Payment
                                                    </span>
                                                )}
                                            </td>

                                            <td>
                                                <span
                                                    className={`orders-status-badge orders-status-${record.status}`}
                                                >
                                                    {ORDER_STATUS_LABELS[
                                                        record.status
                                                    ] ?? record.status}
                                                </span>
                                            </td>

                                            <td className="orders-actions-cell">
                                                <OrderActions
                                                    order={record}
                                                    onView={viewOrder}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <OrderPagination orders={orders} />
                    </>
                )}
            </section>

            <ViewOrderModal
                isOpen={isOpen}
                onClose={closeModal}
                order={order}
                isLoading={isLoading}
                error={error}
            />
        </>
    );
}