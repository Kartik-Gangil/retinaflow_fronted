import { Fragment, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../admin/homepage/Header";
import MainContext from "../../../context/MainContext";

const EXPIRY_WINDOW_DAYS = 60;
const LOW_STOCK_THRESHOLD = 10;

function getStockStats(item) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const stocks = (item.stocks || []).filter((s) => Number(s.quantity || 0) > 0);
  let validQty = 0;
  let expiredQty = 0;
  let expiringSoonQty = 0;
  let nearestExpiry = null;
  let nearestDays = null;

  const batches = stocks
    .map((s) => {
      const exp = new Date(s.expiryDate);
      const diffDays = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      const qty = Number(s.quantity || 0);
      const isExpired = exp < today;
      const isExpiringSoon = !isExpired && diffDays <= EXPIRY_WINDOW_DAYS;

      if (isExpired) {
        expiredQty += qty;
      } else {
        validQty += qty;
        if (isExpiringSoon) expiringSoonQty += qty;
      }

      if (nearestExpiry === null || exp < nearestExpiry) {
        nearestExpiry = exp;
        nearestDays = diffDays;
      }

      return { ...s, qty, diffDays, isExpired, isExpiringSoon };
    })
    .sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));

  const hasExpired = expiredQty > 0;
  const hasExpiringSoon = expiringSoonQty > 0;
  const isOutOfStock = validQty === 0;
  const isLowStock = validQty > 0 && validQty <= LOW_STOCK_THRESHOLD;

  return {
    batches,
    validQty,
    expiredQty,
    expiringSoonQty,
    totalQty: validQty + expiredQty,
    nearestExpiry,
    nearestDays,
    hasExpired,
    hasExpiringSoon,
    isOutOfStock,
    isLowStock,
  };
}

export default function ShowProduct() {
  const navigate = useNavigate();
  const { product, getAllProduct } = useContext(MainContext);

  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    getAllProduct();
  }, []);

  const enriched = useMemo(() => {
    return (product || []).map((item) => ({
      ...item,
      stats: getStockStats(item),
    }));
  }, [product]);

  const counts = useMemo(() => {
    return {
      all: enriched.length,
      expired: enriched.filter((p) => p.stats.hasExpired).length,
      expiring: enriched.filter((p) => p.stats.hasExpiringSoon).length,
      low: enriched.filter((p) => p.stats.isOutOfStock || p.stats.isLowStock).length,
      totalValidUnits: enriched.reduce((sum, p) => sum + p.stats.validQty, 0),
      totalExpiredUnits: enriched.reduce((sum, p) => sum + p.stats.expiredQty, 0),
    };
  }, [enriched]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enriched.filter((item) => {
      if (filter === "expired" && !item.stats.hasExpired) return false;
      if (filter === "expiring" && !item.stats.hasExpiringSoon) return false;
      if (filter === "low" && !item.stats.isOutOfStock && !item.stats.isLowStock) return false;
      if (q) {
        const hay = `${item.name || ""} ${item.company || ""} ${item.id || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [enriched, filter, query]);

  const handleNavigateData = (item) => {
    navigate("/addproduct", { state: { product: [item], show: "edit" } });
  };

  return (
    <div>
      <div>
        <Header />
      </div>

      <div className="rf-page-header">
        <div>
          <h1 className="rf-page-title">Medicines, Stock &amp; Expiry</h1>
          <p className="rf-page-sub">
            Remaining valid stock by batch · Expiry alert window: {EXPIRY_WINDOW_DAYS} days
          </p>
        </div>
        <div className="rf-toolbar">
          <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate("/addproduct")}>
            <i className="bi bi-plus-lg me-1"></i> Add Medicine
          </button>
        </div>
      </div>

      <div className="rf-stat-grid mb-3">
        <div className="rf-stat">
          <span className="rf-stat-icon rf-tone-indigo"><i className="bi bi-capsule"></i></span>
          <div>
            <div className="rf-stat-label">Total Medicines</div>
            <div className="rf-stat-value">{counts.all}</div>
          </div>
        </div>
        <div className="rf-stat">
          <span className="rf-stat-icon rf-tone-green"><i className="bi bi-box-seam"></i></span>
          <div>
            <div className="rf-stat-label">Valid Units Left</div>
            <div className="rf-stat-value">{counts.totalValidUnits}</div>
          </div>
        </div>
        <div className="rf-stat">
          <span className="rf-stat-icon rf-tone-amber"><i className="bi bi-exclamation-triangle"></i></span>
          <div>
            <div className="rf-stat-label">Expiring ≤ {EXPIRY_WINDOW_DAYS}d</div>
            <div className="rf-stat-value">{counts.expiring}</div>
          </div>
        </div>
        <div className="rf-stat">
          <span className="rf-stat-icon" style={{ background: "#fee2e2", color: "#dc2626" }}>
            <i className="bi bi-x-octagon"></i>
          </span>
          <div>
            <div className="rf-stat-label">Expired Batches</div>
            <div className="rf-stat-value text-danger">{counts.expired} ({counts.totalExpiredUnits} u)</div>
          </div>
        </div>
      </div>

      <div className="rf-panel">
        <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center p-2 border-bottom">
          <div className="btn-group btn-group-sm" role="group">
            <button
              type="button"
              className={`btn ${filter === "all" ? "btn-primary" : "btn-outline-secondary"}`}
              onClick={() => setFilter("all")}
            >
              All ({counts.all})
            </button>
            <button
              type="button"
              className={`btn ${filter === "expired" ? "btn-danger" : "btn-outline-danger"}`}
              onClick={() => setFilter("expired")}
            >
              Expired ({counts.expired})
            </button>
            <button
              type="button"
              className={`btn ${filter === "expiring" ? "btn-warning" : "btn-outline-warning"}`}
              onClick={() => setFilter("expiring")}
            >
              Expiring Soon ({counts.expiring})
            </button>
            <button
              type="button"
              className={`btn ${filter === "low" ? "btn-dark" : "btn-outline-dark"}`}
              onClick={() => setFilter("low")}
            >
              Low / Out ({counts.low})
            </button>
          </div>

          <input
            type="text"
            className="form-control form-control-sm"
            style={{ maxWidth: 260 }}
            placeholder="Search medicine or company..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="table-responsive">
          <table className="table table-bordered table-sm mb-0 align-middle">
            <thead className="table-secondary">
              <tr>
                <th className="text-center">#</th>
                <th>Medicine Name</th>
                <th className="text-center">MRP (₹)</th>
                <th className="text-center">Remaining Stock</th>
                <th className="text-center">Expired Qty</th>
                <th className="text-center">Nearest Expiry</th>
                <th className="text-center">Status</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map((item, i) => {
                  const s = item.stats;
                  const rowClass = s.hasExpired ? "table-danger" : s.hasExpiringSoon ? "table-warning" : "";
                  const isExpanded = expandedId === item.id;

                  return (
                    <Fragment key={item.id || i}>
                      <tr className={rowClass}>
                        <td className="text-center">{i + 1}</td>
                        <td>
                          <div className="fw-semibold">{item.name}</div>
                          <div className="text-muted small">
                            {item.packing || "—"} {item.company ? `· ${item.company}` : ""} · {s.batches.length} batch{s.batches.length === 1 ? "" : "es"}
                          </div>
                        </td>
                        <td className="text-center">₹{Number(item.mrp || 0).toFixed(2)}</td>
                        <td className="text-center fw-bold">
                          <span className={s.isOutOfStock ? "text-danger" : s.isLowStock ? "text-warning" : "text-success"}>
                            {s.validQty}
                          </span>
                        </td>
                        <td className="text-center">
                          {s.expiredQty > 0 ? (
                            <span className="badge bg-danger">{s.expiredQty}</span>
                          ) : (
                            <span className="text-muted">0</span>
                          )}
                        </td>
                        <td className="text-center">
                          {s.nearestExpiry ? s.nearestExpiry.toISOString().slice(0, 10) : "—"}
                          {s.nearestDays !== null && (
                            <div className="small">
                              {s.nearestDays < 0 ? (
                                <span className="text-danger fw-semibold">{Math.abs(s.nearestDays)}d ago</span>
                              ) : (
                                <span className={s.nearestDays <= EXPIRY_WINDOW_DAYS ? "text-warning fw-semibold" : "text-muted"}>
                                  in {s.nearestDays}d
                                </span>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="text-center">
                          <div className="d-flex flex-wrap gap-1 justify-content-center">
                            {s.hasExpired && <span className="badge bg-danger">Expired</span>}
                            {s.hasExpiringSoon && <span className="badge bg-warning text-dark">Expiring Soon</span>}
                            {s.isOutOfStock && <span className="badge bg-secondary">Out of Stock</span>}
                            {s.isLowStock && <span className="badge bg-info text-dark">Low Stock</span>}
                            {!s.hasExpired && !s.hasExpiringSoon && !s.isOutOfStock && !s.isLowStock && (
                              <span className="badge bg-success">OK</span>
                            )}
                          </div>
                        </td>
                        <td className="text-center">
                          <div className="d-flex gap-1 justify-content-center">
                            {s.batches.length > 0 && (
                              <button
                                type="button"
                                className="btn btn-outline-secondary btn-sm py-0 px-2"
                                onClick={() => setExpandedId(isExpanded ? null : item.id)}
                              >
                                {isExpanded ? "Hide" : "Batches"}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleNavigateData(item)}
                              className="btn btn-warning btn-sm text-white py-0 px-2"
                            >
                              Update
                            </button>
                          </div>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr key={`${item.id}-batches`}>
                          <td colSpan="8" className="bg-light p-2">
                            <table className="table table-sm table-bordered mb-0 bg-white">
                              <thead>
                                <tr>
                                  <th>Batch No</th>
                                  <th className="text-center">Expiry Date</th>
                                  <th className="text-center">Qty Left</th>
                                  <th className="text-center">P. Rate (₹)</th>
                                  <th className="text-center">MRP (₹)</th>
                                  <th className="text-center">Batch Status</th>
                                </tr>
                              </thead>
                              <tbody>
                                {s.batches.map((b) => (
                                  <tr key={b.id} className={b.isExpired ? "table-danger" : b.isExpiringSoon ? "table-warning" : ""}>
                                    <td>{b.batchNo}</td>
                                    <td className="text-center">{new Date(b.expiryDate).toISOString().slice(0, 10)}</td>
                                    <td className="text-center fw-bold">{b.qty}</td>
                                    <td className="text-center">₹{Number(b.purchaseRate || 0).toFixed(2)}</td>
                                    <td className="text-center">₹{Number(b.mrp || 0).toFixed(2)}</td>
                                    <td className="text-center">
                                      {b.isExpired ? (
                                        <span className="badge bg-danger">Expired ({Math.abs(b.diffDays)}d ago)</span>
                                      ) : b.isExpiringSoon ? (
                                        <span className="badge bg-warning text-dark">Expiring in {b.diffDays}d</span>
                                      ) : (
                                        <span className="badge bg-success">Valid ({b.diffDays}d)</span>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="8" className="text-center py-4 text-muted">
                    No medicines match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
