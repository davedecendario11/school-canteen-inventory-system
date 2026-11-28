import { useEffect, useState } from "react";
import { router } from "@inertiajs/react";

export default function useOrderFilters(filters = {}) {
    const appliedSearch = filters.search ?? "";
    const appliedStatus = filters.status ?? "all";
    const appliedDateFrom = filters.date_from ?? "";
    const appliedDateTo = filters.date_to ?? "";

    const [search, setSearch] = useState(appliedSearch);
    const [dateFrom, setDateFrom] = useState(appliedDateFrom);
    const [dateTo, setDateTo] = useState(appliedDateTo);
    const [dateError, setDateError] = useState("");

    useEffect(() => {
        setSearch(appliedSearch);
    }, [appliedSearch]);

    useEffect(() => {
        setDateFrom(appliedDateFrom);
        setDateTo(appliedDateTo);
        setDateError("");
    }, [appliedDateFrom, appliedDateTo]);

    const applyFilters = (
        searchValue,
        statusValue,
        dateFromValue = appliedDateFrom,
        dateToValue = appliedDateTo
    ) => {
        const params = {};
        const query = searchValue.trim();

        if (
            dateFromValue &&
            dateToValue &&
            dateFromValue > dateToValue
        ) {
            setDateError(
                "The ending date must not be earlier than the starting date."
            );
            return;
        }

        setDateError("");

        if (query !== "") {
            params.search = query;
        }

        if (statusValue !== "all") {
            params.status = statusValue;
        }

        if (dateFromValue !== "") {
            params.date_from = dateFromValue;
        }

        if (dateToValue !== "") {
            params.date_to = dateToValue;
        }

        router.get("/orders", params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onError: (errors) => {
                if (errors.date_from || errors.date_to) {
                    setDateError(
                        errors.date_from || errors.date_to
                    );
                }
            },
        });
    };

    const handleSearch = (event) => {
        event.preventDefault();

        applyFilters(
            search,
            appliedStatus,
            dateFrom,
            dateTo
        );
    };

    const handleStatusChange = (event) => {
        applyFilters(
            search,
            event.target.value,
            dateFrom,
            dateTo
        );
    };

    const handleDateFromChange = (event) => {
        setDateFrom(event.target.value);
        setDateError("");
    };

    const handleDateToChange = (event) => {
        setDateTo(event.target.value);
        setDateError("");
    };

    const handleApplyDateFilters = (event) => {
        event?.preventDefault();

        applyFilters(
            search,
            appliedStatus,
            dateFrom,
            dateTo
        );
    };

    const clearSearch = () => {
        setSearch("");

        applyFilters(
            "",
            appliedStatus,
            appliedDateFrom,
            appliedDateTo
        );
    };

    const clearDateFilters = () => {
        setDateFrom("");
        setDateTo("");
        setDateError("");

        applyFilters(
            search,
            appliedStatus,
            "",
            ""
        );
    };

    const clearFilters = () => {
        setSearch("");
        setDateFrom("");
        setDateTo("");
        setDateError("");

        applyFilters("", "all", "", "");
    };

    const hasActiveFilters =
        appliedSearch !== "" ||
        appliedStatus !== "all" ||
        appliedDateFrom !== "" ||
        appliedDateTo !== "";

    const hasActiveDateFilters =
        appliedDateFrom !== "" ||
        appliedDateTo !== "";

    const hasPendingDateChanges =
        dateFrom !== appliedDateFrom ||
        dateTo !== appliedDateTo;

    return {
        search,
        setSearch,
        appliedSearch,
        appliedStatus,
        appliedDateFrom,
        appliedDateTo,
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
    };
}