import React from "react";
import { ChevronDown, X, Filter } from "lucide-react";

import { ORDER_STATUSES } from "../Utils/constants.js";

export default function OrderFilters({
    appliedStatus = "all",
    dateFrom = "",
    dateTo = "",
    dateError = "",
    hasActiveFilters = false,
    hasActiveDateFilters = false,
    hasPendingDateChanges = false,
    handleStatusChange,
    handleDateFromChange,
    handleDateToChange,
    handleApplyDateFilters,
    clearDateFilters,
    clearFilters,
}) {
    return (
        <div className="orders-filter-container">
            <div className="orders-filter-actions">
                <div className="orders-status-filter">
                    <select
                        id="orders-status-filter"
                        value={appliedStatus}
                        onChange={handleStatusChange}
                        aria-label="Filter orders by status"
                    >
                        {ORDER_STATUSES.map((status) => (
                            <option
                                key={status.value}
                                value={status.value}
                            >
                                {status.label}
                            </option>
                        ))}
                    </select>

                    <ChevronDown
                        size={15}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </div>

                <form
                    className="orders-date-filters"
                    onSubmit={handleApplyDateFilters}
                >
                    <div className="orders-date-field">
                        <label htmlFor="orders-date-from">
                            From Date
                        </label>

                        <input
                            id="orders-date-from"
                            type="date"
                            value={dateFrom}
                            max={dateTo || undefined}
                            onChange={handleDateFromChange}
                            aria-invalid={Boolean(dateError)}
                            aria-describedby={
                                dateError
                                    ? "orders-date-error"
                                    : undefined
                            }
                        />
                    </div>

                    <div className="orders-date-field">
                        <label htmlFor="orders-date-to">
                            To Date
                        </label>

                        <input
                            id="orders-date-to"
                            type="date"
                            value={dateTo}
                            min={dateFrom || undefined}
                            onChange={handleDateToChange}
                            aria-invalid={Boolean(dateError)}
                            aria-describedby={
                                dateError
                                    ? "orders-date-error"
                                    : undefined
                            }
                        />
                    </div>

                    <button
                        type="submit"
                        className="orders-apply-date-filters"
                        disabled={
                            !hasPendingDateChanges ||
                            Boolean(dateError)
                        }
                    >
                        <Filter
                            size={15}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                        <span>Apply</span>
                    </button>

                    {(hasActiveDateFilters ||
                        dateFrom !== "" ||
                        dateTo !== "") && (
                        <button
                            type="button"
                            className="orders-clear-date-filters"
                            onClick={clearDateFilters}
                            aria-label="Clear date filters"
                            title="Clear date filters"
                        >
                            <X
                                size={15}
                                strokeWidth={1.8}
                                aria-hidden="true"
                            />
                        </button>
                    )}
                </form>

                {(hasActiveFilters ||
                    hasPendingDateChanges) && (
                    <button
                        type="button"
                        className="orders-reset-filters"
                        onClick={clearFilters}
                    >
                        <X
                            size={15}
                            aria-hidden="true"
                        />
                        <span>Clear Filters</span>
                    </button>
                )}
            </div>

            {dateError && (
                <p
                    id="orders-date-error"
                    className="orders-date-error"
                    role="alert"
                >
                    {dateError}
                </p>
            )}
        </div>
    );
}