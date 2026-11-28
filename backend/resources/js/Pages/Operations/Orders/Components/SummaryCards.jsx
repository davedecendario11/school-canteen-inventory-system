import React from "react";
import {
    ClipboardList,
    Clock3,
    CheckCircle2,
    XCircle,
    Ban,
} from "lucide-react";

import SummaryCard from "./SummaryCard.jsx";
import { formatNumber } from "../Utils/formatters.js";

export default function SummaryCards({
    statusCounts = {},
}) {
    const cards = [
        {
            label: "Total Orders",
            value: formatNumber(statusCounts.all ?? 0),
            icon: ClipboardList,
            iconClass: "orders-summary-icon-total",
        },
        {
            label: "Pending Orders",
            value: formatNumber(statusCounts.pending ?? 0),
            icon: Clock3,
            iconClass: "orders-summary-icon-pending",
        },
        {
            label: "Completed Orders",
            value: formatNumber(statusCounts.completed ?? 0),
            icon: CheckCircle2,
            iconClass: "orders-summary-icon-completed",
        },
        {
            label: "Cancelled Orders",
            value: formatNumber(statusCounts.cancelled ?? 0),
            icon: XCircle,
            iconClass: "orders-summary-icon-cancelled",
        },
        {
            label: "Voided Orders",
            value: formatNumber(statusCounts.voided ?? 0),
            icon: Ban,
            iconClass: "orders-summary-icon-voided",
        },
    ];

    return (
        <div className="orders-summary-grid">
            {cards.map((card) => (
                <SummaryCard
                    key={card.label}
                    {...card}
                />
            ))}
        </div>
    );
}