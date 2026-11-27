import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import "../../../../../css/cashier/receipt.css";

const money = (value) =>
    Number(value || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

const formatDateTime = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-PH", {
        timeZone: "Asia/Manila",
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });
};

const formatPaymentMethod = (value) => {
    if (!value) return "—";

    return String(value)
        .replace(/_/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

function Icon({ name, size = 20 }) {
    const icons = {
        check: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="m8 12 3 3 5-6" />
            </>
        ),

        close: (
            <>
                <path d="m18 6-12 12" />
                <path d="m6 6 12 12" />
            </>
        ),

        printer: (
            <>
                <path d="M6 9V3h12v6" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect x="6" y="14" width="12" height="8" rx="1" />
                <path d="M18 12h.01" />
            </>
        ),

        receipt: (
            <>
                <path d="M4 3h16v18l-4-2-4 2-4-2-4 2V3Z" />
                <path d="M8 7h8" />
                <path d="M8 11h8" />
                <path d="M8 15h5" />
            </>
        ),

        store: (
            <>
                <path d="M3 9 5 3h14l2 6" />
                <path d="M3 9h18" />
                <path d="M5 13v8h14v-8" />
                <path d="M9 21v-6h6v6" />
                <path d="M3 9v2a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0V9" />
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
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {icons[name]}
        </svg>
    );
}

export default function ReceiptModal({
    isOpen = false,
    receipt = null,
    onClose,
}) {
    const modalRef = useRef(null);
    const cancelButtonRef = useRef(null);
    const previousFocusRef = useRef(null);

    const isVisible = Boolean(isOpen && receipt);

    useEffect(() => {
        if (!isVisible) return;

        previousFocusRef.current = document.activeElement;

        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";
        document.body.classList.add("cashier-receipt-open");

        cancelButtonRef.current?.focus();

        return () => {
            document.body.style.overflow = previousOverflow;

            document.body.classList.remove(
                "cashier-receipt-open"
            );

            if (previousFocusRef.current?.isConnected) {
                previousFocusRef.current.focus();
            }
        };
    }, [isVisible]);

    useEffect(() => {
        if (!isVisible) return;

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();
                onClose?.();
                return;
            }

            if (event.key !== "Tab") return;

            const focusableElements =
                modalRef.current?.querySelectorAll(
                    'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                );

            if (!focusableElements?.length) return;

            const firstElement = focusableElements[0];

            const lastElement =
                focusableElements[
                    focusableElements.length - 1
                ];

            if (
                event.shiftKey &&
                document.activeElement === firstElement
            ) {
                event.preventDefault();
                lastElement.focus();
            } else if (
                !event.shiftKey &&
                document.activeElement === lastElement
            ) {
                event.preventDefault();
                firstElement.focus();
            }
        };

        document.addEventListener(
            "keydown",
            handleKeyDown
        );

        return () => {
            document.removeEventListener(
                "keydown",
                handleKeyDown
            );
        };
    }, [isVisible, onClose]);

    if (!isVisible) return null;

    const items = Array.isArray(receipt.items)
        ? receipt.items
        : [];

    const itemsCount =
        receipt.items_count ??
        items.reduce(
            (sum, item) =>
                sum + Number(item.quantity || 0),
            0
        );

    const discountAmount = Number(
        receipt.discount_amount || 0
    );

    const handlePrint = () => {
        window.print();
    };

    return createPortal(
        <div className="cashier-receipt-overlay">
            <div
                ref={modalRef}
                className="cashier-receipt-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="cashier-receipt-title"
            >
                <div className="cashier-receipt-modal-header">
                    <div className="cashier-receipt-modal-heading">
                        <div className="cashier-receipt-header-icon">
                            <Icon
                                name="receipt"
                                size={22}
                            />
                        </div>

                        <div>
                            <h2 id="cashier-receipt-title">
                                Receipt Preview
                            </h2>

                            <p>
                                Review and print the transaction
                                receipt.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="cashier-receipt-close"
                        onClick={onClose}
                        aria-label="Close receipt"
                    >
                        <Icon name="close" size={21} />
                    </button>
                </div>

                <div className="cashier-receipt-modal-body">
                    <div className="cashier-receipt-success">
                        <Icon name="check" size={22} />

                        <div>
                            <strong>
                                Sale completed successfully!
                            </strong>

                            <span>
                                The transaction has been recorded.
                            </span>
                        </div>
                    </div>

                    <div
                        id="cashier-printable-receipt"
                        className="cashier-receipt-paper"
                    >
                        <div className="cashier-receipt-store">
                            <div className="cashier-receipt-store-icon">
                                <Icon
                                    name="store"
                                    size={28}
                                />
                            </div>

                            <h3>SCHOOL CANTEEN</h3>

                            <p>
                                Doña Carmen Denia National
                                High School
                            </p>

                            <span>
                                TRANSACTION RECEIPT
                            </span>
                        </div>

                        <div className="cashier-receipt-divider" />

                        <div className="cashier-receipt-information">
                            <div className="cashier-receipt-reference">
                                <span>Transaction No.</span>

                                <strong>
                                    {receipt.transaction_number ||
                                        "—"}
                                </strong>
                            </div>

                            <div className="cashier-receipt-info-row">
                                <span>Date & Time</span>

                                <strong>
                                    {formatDateTime(
                                        receipt.completed_at
                                    )}
                                </strong>
                            </div>

                            <div className="cashier-receipt-info-row">
                                <span>Cashier</span>

                                <strong>
                                    {receipt.cashier_name ||
                                        "—"}
                                </strong>
                            </div>

                            <div className="cashier-receipt-info-row">
                                <span>Payment Method</span>

                                <strong>
                                    {formatPaymentMethod(
                                        receipt.payment_method
                                    )}
                                </strong>
                            </div>
                        </div>

                        <div className="cashier-receipt-divider" />

                        <table className="cashier-receipt-table">
                            <thead>
                                <tr>
                                    <th>Item</th>

                                    <th className="cashier-receipt-align-center">
                                        Qty
                                    </th>

                                    <th className="cashier-receipt-align-right">
                                        Price
                                    </th>

                                    <th className="cashier-receipt-align-right">
                                        Amount
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {items.length > 0 ? (
                                    items.map((item, index) => (
                                        <tr
                                            key={
                                                item.id ??
                                                item.product_id ??
                                                index
                                            }
                                        >
                                            <td>
                                                <span className="cashier-receipt-item-name">
                                                    {
                                                        item.product_name
                                                    }
                                                </span>

                                                {item.product_sku && (
                                                    <small className="cashier-receipt-item-sku">
                                                        {
                                                            item.product_sku
                                                        }
                                                    </small>
                                                )}
                                            </td>

                                            <td className="cashier-receipt-align-center">
                                                {item.quantity}
                                            </td>

                                            <td className="cashier-receipt-align-right">
                                                {money(
                                                    item.unit_price
                                                )}
                                            </td>

                                            <td className="cashier-receipt-align-right">
                                                {money(
                                                    item.subtotal
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="cashier-receipt-empty"
                                        >
                                            No item details available.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>

                        <div className="cashier-receipt-divider" />

                        <div className="cashier-receipt-summary">
                            <div className="cashier-receipt-summary-row">
                                <span>Total Items</span>

                                <strong>{itemsCount}</strong>
                            </div>

                            <div className="cashier-receipt-summary-row">
                                <span>Subtotal</span>

                                <strong>
                                    {money(receipt.subtotal)}
                                </strong>
                            </div>

                            {discountAmount > 0 && (
                                <div className="cashier-receipt-summary-row">
                                    <span>Discount</span>

                                    <strong>
                                        -{money(discountAmount)}
                                    </strong>
                                </div>
                            )}

                            <div className="cashier-receipt-total">
                                <span>TOTAL</span>

                                <strong>
                                    {money(
                                        receipt.total_amount
                                    )}
                                </strong>
                            </div>

                            <div className="cashier-receipt-summary-row">
                                <span>Cash Received</span>

                                <strong>
                                    {money(
                                        receipt.amount_received
                                    )}
                                </strong>
                            </div>

                            <div className="cashier-receipt-change">
                                <span>CHANGE</span>

                                <strong>
                                    {money(
                                        receipt.change_amount
                                    )}
                                </strong>
                            </div>
                        </div>

                        <div className="cashier-receipt-divider" />

                        <div className="cashier-receipt-payment-status">
                            PAYMENT RECEIVED
                        </div>

                        <div className="cashier-receipt-footer">
                            <strong>
                                Thank you for your purchase!
                            </strong>

                            <p>
                                Please keep this receipt for
                                your reference.
                            </p>

                            <span>
                                School Canteen Management System
                            </span>
                        </div>
                    </div>
                </div>

                <div className="cashier-receipt-modal-footer">
                    <button
                        ref={cancelButtonRef}
                        type="button"
                        className="cashier-receipt-cancel"
                        onClick={onClose}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        className="cashier-receipt-print"
                        onClick={handlePrint}
                        disabled={items.length === 0}
                    >
                        <Icon
                            name="printer"
                            size={19}
                        />

                        Print Receipt
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}