
import React, { useEffect, useState } from "react";
import ViewModal from "../../../../components/modals/ViewModal.jsx";

const UNIT_LABELS = {
    pcs: "Pieces (pcs)",
    bottle: "Bottle",
    pack: "Pack",
    box: "Box",
    kg: "Kilograms (kg)",
    g: "Grams (g)",
    L: "Liters (L)",
    mL: "Milliliters (mL)",
};

const COUNT_UNITS = ["pcs", "bottle", "pack", "box"];

const formatPrice = (price) => {
    return Number(price ?? 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
};

const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
};

const formatQuantity = (quantity, unit = "pcs") => {
    const value = Number(quantity ?? 0);

    if (!Number.isFinite(value)) return "—";

    return value.toLocaleString("en-PH", {
        minimumFractionDigits: 0,
        maximumFractionDigits: COUNT_UNITS.includes(unit) ? 0 : 3,
    });
};

const getStockStatus = (quantity, reorderLevel) => {
    const stockQuantity = Number(quantity ?? 0);
    const threshold = Number(reorderLevel ?? 0);

    if (stockQuantity <= 0) {
        return {
            label: "Out of Stock",
            className: "sc-view-badge-danger",
        };
    }

    if (threshold > 0 && stockQuantity <= threshold) {
        return {
            label: "Low Stock",
            className: "sc-view-badge-warning",
        };
    }

    return {
        label: "In Stock",
        className: "sc-view-badge-success",
    };
};

const getProductImageUrl = (product) => {
    const imageUrl = String(product?.image_url ?? "").trim();

    if (imageUrl) return imageUrl;

    const imagePath = String(product?.image_path ?? "").trim();

    if (!imagePath) return null;

    if (/^(https?:)?\/\//i.test(imagePath)) {
        return imagePath;
    }

    const normalizedPath = imagePath.replace(/^\/+/, "");

    return normalizedPath.startsWith("storage/")
        ? `/${normalizedPath}`
        : `/storage/${normalizedPath}`;
};

function ProductImagePreview({ product }) {
    const imageUrl = getProductImageUrl(product);
    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        setImageFailed(false);
    }, [imageUrl]);

    return (
        <div
            style={{
                display: "flex",
                justifyContent: "center",
                marginBottom: "24px",
            }}
        >
            <div
                style={{
                    width: "180px",
                    height: "180px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    background: "#f5f8f4",
                    border: "1px solid #e4e9dd",
                    borderRadius: "12px",
                }}
            >
                {imageUrl && !imageFailed ? (
                    <img
                        src={imageUrl}
                        alt={`${product.name} product`}
                        onError={() => setImageFailed(true)}
                        style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "contain",
                            padding: "12px",
                            boxSizing: "border-box",
                        }}
                    />
                ) : (
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: "9px",
                            color: "#9ca99b",
                        }}
                    >
                        <svg
                            width="42"
                            height="42"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <rect x="3" y="3" width="18" height="18" rx="3" />
                            <circle cx="8.5" cy="8.5" r="1.5" />
                            <path d="m21 15-5-5L5 21" />
                        </svg>
                        <span style={{ fontSize: "11px" }}>
                            No product image
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function ViewProductModal({
    isOpen,
    onClose,
    product,
}) {
    const quantity = Number(product?.quantity ?? 0);
    const reorderLevel = Number(product?.reorder_level ?? 0);

    const unit = product?.unit_of_measure ?? "pcs";
    const unitLabel = UNIT_LABELS[unit] ?? unit;

    const stockStatus = getStockStatus(quantity, reorderLevel);

    const isArchived = Boolean(product?.archived_at);
    const isActive = Boolean(product?.is_active);

    const productStatus = isArchived
        ? {
              label: "Archived",
              className: "sc-view-badge-neutral",
          }
        : isActive
          ? {
                label: "Active",
                className: "sc-view-badge-success",
            }
          : {
                label: "Inactive",
                className: "sc-view-badge-neutral",
            };

    const isAvailable =
        !isArchived && isActive && quantity > 0;

    return (
        <ViewModal
            isOpen={isOpen}
            onClose={onClose}
            title="Product Details"
            description="View product information and current inventory status."
            size="medium"
            closeLabel="Close"
        >
            {product && (
                <>
                    <ProductImagePreview product={product} />

                    <div className="sc-view-section">
                        <h3 className="sc-view-section-title">
                            Product Information
                        </h3>

                        <div className="sc-view-grid">
                            <div className="sc-view-item sc-view-item-full">
                                <span className="sc-view-label">
                                    Product Name
                                </span>
                                <span className="sc-view-value">
                                    {product.name}
                                </span>
                            </div>

                            <div className="sc-view-item">
                                <span className="sc-view-label">
                                    SKU
                                </span>
                                <span className="sc-view-value">
                                    {product.sku}
                                </span>
                            </div>

                            <div className="sc-view-item">
                                <span className="sc-view-label">
                                    Category
                                </span>
                                <span className="sc-view-value">
                                    {product.category?.name ?? "Uncategorized"}
                                </span>
                            </div>

                            <div className="sc-view-item sc-view-item-full">
                                <span className="sc-view-label">
                                    Description
                                </span>

                                {product.description ? (
                                    <p className="sc-view-description">
                                        {product.description}
                                    </p>
                                ) : (
                                    <span className="sc-view-empty">
                                        No description provided.
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="sc-view-section">
                        <h3 className="sc-view-section-title">
                            Pricing
                        </h3>

                        <div className="sc-view-grid">
                            <div className="sc-view-item">
                                <span className="sc-view-label">
                                    Selling Price
                                </span>
                                <span className="sc-view-value">
                                    {formatPrice(product.price)}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="sc-view-section">
                        <h3 className="sc-view-section-title">
                            Inventory Information
                        </h3>

                        <div className="sc-view-grid">
                            <div className="sc-view-item">
                                <span className="sc-view-label">
                                    Current Stock
                                </span>
                                <span className="sc-view-value">
                                    {formatQuantity(quantity, unit)} {unit}
                                </span>
                            </div>

                            <div className="sc-view-item">
                                <span className="sc-view-label">
                                    Unit of Measurement
                                </span>
                                <span className="sc-view-value">
                                    {unitLabel}
                                </span>
                            </div>

                            <div className="sc-view-item">
                                <span className="sc-view-label">
                                    Reorder Level
                                </span>
                                <span className="sc-view-value">
                                    {formatQuantity(reorderLevel, unit)} {unit}
                                </span>
                            </div>

                            <div className="sc-view-item">
                                <span className="sc-view-label">
                                    Stock Status
                                </span>
                                <span className={stockStatus.className}>
                                    {stockStatus.label}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="sc-view-section">
                        <h3 className="sc-view-section-title">
                            Availability
                        </h3>

                        <div className="sc-view-grid">
                            <div className="sc-view-item">
                                <span className="sc-view-label">
                                    Product Status
                                </span>
                                <span className={productStatus.className}>
                                    {productStatus.label}
                                </span>
                            </div>

                            <div className="sc-view-item">
                                <span className="sc-view-label">
                                    Available for Sale
                                </span>
                                <span
                                    className={
                                        isAvailable
                                            ? "sc-view-badge-success"
                                            : "sc-view-badge-neutral"
                                    }
                                >
                                    {isAvailable ? "Yes" : "No"}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="sc-view-section">
                        <h3 className="sc-view-section-title">
                            Record Details
                        </h3>

                        <div className="sc-view-grid">
                            <div className="sc-view-item">
                                <span className="sc-view-label">
                                    Date Created
                                </span>
                                <span className="sc-view-value">
                                    {formatDate(product.created_at)}
                                </span>
                            </div>

                            <div className="sc-view-item">
                                <span className="sc-view-label">
                                    Last Updated
                                </span>
                                <span className="sc-view-value">
                                    {formatDate(product.updated_at)}
                                </span>
                            </div>

                            {isArchived && (
                                <div className="sc-view-item sc-view-item-full">
                                    <span className="sc-view-label">
                                        Date Archived
                                    </span>
                                    <span className="sc-view-value">
                                        {formatDate(product.archived_at)}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </ViewModal>
    );
}
