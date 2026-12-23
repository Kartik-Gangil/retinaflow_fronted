import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../admin/homepage/Header";
import MainContext from "../../../context/MainContext";
import { getData } from "../../../services/FetchNodeAdminServices";

import "../bill/BillPrint.css";

const toYMD = (d) => d.toLocaleDateString("en-CA");

export default function ShowCustomerBill() {
  const navigate = useNavigate();
  const { getAllCompany } = useContext(MainContext);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [view, setView] = useState("bills"); // "bills" | "products"
  const [loading, setLoading] = useState(false);

  const [bills, setBills] = useState([]);
  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState({
    totalBills: 0,
    totalUnitsSold: 0,
    grossSales: 0,
    totalDiscount: 0,
    netRevenue: 0,
    totalCost: 0,
    netProfit: 0,
  });

  const fetchReport = async (from = fromDate, to = toDate) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const qs = params.toString();
      const result = await getData(`medical/api/search/profit-report${qs ? `?${qs}` : ""}`);
      if (result?.success) {
        setBills(result.data || []);
        setProducts(result.products || []);
        setSummary(
          result.summary || {
            totalBills: 0,
            totalUnitsSold: 0,
            grossSales: 0,
            totalDiscount: 0,
            netRevenue: 0,
            totalCost: 0,
            netProfit: 0,
          }
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllCompany();
    fetchReport("", "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyPreset = (preset) => {
    const now = new Date();
    let f = "";
    let t = toYMD(now);
    if (preset === "today") {
      f = t;
    } else if (preset === "7d") {
      const start = new Date(now);
      start.setDate(start.getDate() - 6);
      f = toYMD(start);
    } else if (preset === "month") {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      f = toYMD(start);
    } else if (preset === "lastMonth") {
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const end = new Date(now.getFullYear(), now.getMonth(), 0);
      f = toYMD(start);
      t = toYMD(end);
    } else {
      f = "";
      t = "";
    }
    setFromDate(f);
    setToDate(t);
    fetchReport(f, t);
  };

  const handleNavigateDetails = (item) => {
    navigate("/customerbill", { state: { product: [item], show: "edit" } });
  };

  return (
    <div id="printableBill" className="printArea">
      <div>
        <Header />
      </div>

      <div className="rf-page-header">
        <div>
          <h1 className="rf-page-title">Sales Bills &amp; Profit Report</h1>
          <p className="rf-page-sub">
            Filter any date range to see units sold, discounts, purchase cost, and net profit
          </p>
        </div>
        <div className="rf-toolbar noPrint">
          <button onClick={() => navigate("/customerbill")} className="btn btn-primary btn-sm">
            <i className="bi bi-plus-lg me-1"></i> New Customer Bill
          </button>
          <button onClick={() => window.print()} type="button" className="btn btn-outline-secondary btn-sm">
            <i className="bi bi-printer me-1"></i> Print
          </button>
        </div>
      </div>

      {/* Date Range Filter & Presets */}
      <div className="rf-panel p-3 mb-3 noPrint">
        <div className="d-flex flex-wrap gap-3 align-items-end">
          <div>
            <label className="form-label small fw-bold mb-1">From Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>
          <div>
            <label className="form-label small fw-bold mb-1">To Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => fetchReport(fromDate, toDate)} disabled={loading}>
            {loading ? "Loading..." : "Apply Filter"}
          </button>
          <button className="btn btn-outline-danger btn-sm" onClick={() => applyPreset("all")}>
            Reset
          </button>

          <div className="ms-auto d-flex flex-wrap gap-1">
            <button type="button" className="btn btn-light btn-sm border" onClick={() => applyPreset("today")}>Today</button>
            <button type="button" className="btn btn-light btn-sm border" onClick={() => applyPreset("7d")}>Last 7 Days</button>
            <button type="button" className="btn btn-light btn-sm border" onClick={() => applyPreset("month")}>This Month</button>
            <button type="button" className="btn btn-light btn-sm border" onClick={() => applyPreset("lastMonth")}>Last Month</button>
          </div>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="row g-2 mb-3">
        <div className="col-6 col-md-2">
          <div className="rf-panel p-2 text-center">
            <div className="text-muted small">Units Sold</div>
            <div className="fs-5 fw-bold">{summary.totalUnitsSold}</div>
          </div>
        </div>
        <div className="col-6 col-md-2">
          <div className="rf-panel p-2 text-center">
            <div className="text-muted small">Gross Sales</div>
            <div className="fs-5 fw-bold">₹{Number(summary.grossSales || 0).toFixed(2)}</div>
          </div>
        </div>
        <div className="col-6 col-md-2">
          <div className="rf-panel p-2 text-center">
            <div className="text-muted small">Discount</div>
            <div className="fs-5 fw-bold text-warning">₹{Number(summary.totalDiscount || 0).toFixed(2)}</div>
          </div>
        </div>
        <div className="col-6 col-md-2">
          <div className="rf-panel p-2 text-center">
            <div className="text-muted small">Net Revenue</div>
            <div className="fs-5 fw-bold text-primary">₹{Number(summary.netRevenue || 0).toFixed(2)}</div>
          </div>
        </div>
        <div className="col-6 col-md-2">
          <div className="rf-panel p-2 text-center">
            <div className="text-muted small">Purchase Cost</div>
            <div className="fs-5 fw-bold text-secondary">₹{Number(summary.totalCost || 0).toFixed(2)}</div>
          </div>
        </div>
        <div className="col-6 col-md-2">
          <div className="rf-panel p-2 text-center">
            <div className="text-muted small">Net Profit</div>
            <div className={`fs-5 fw-bold ${Number(summary.netProfit || 0) >= 0 ? "text-success" : "text-danger"}`}>
              ₹{Number(summary.netProfit || 0).toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* View Switcher */}
      <div className="rf-panel">
        <div className="d-flex justify-content-between align-items-center p-2 border-bottom noPrint">
          <div className="btn-group btn-group-sm" role="group">
            <button
              type="button"
              className={`btn ${view === "bills" ? "btn-primary" : "btn-outline-secondary"}`}
              onClick={() => setView("bills")}
            >
              Bills ({bills.length})
            </button>
            <button
              type="button"
              className={`btn ${view === "products" ? "btn-primary" : "btn-outline-secondary"}`}
              onClick={() => setView("products")}
            >
              Medicine-wise Sold &amp; Profit ({products.length})
            </button>
          </div>
        </div>

        {view === "bills" ? (
          <div className="table-responsive">
            <table className="table table-bordered table-sm mb-0">
              <thead className="table-secondary">
                <tr>
                  <th className="text-center">#</th>
                  <th className="text-center">Date</th>
                  <th>Patient Name</th>
                  <th className="text-center">Phone</th>
                  <th className="text-center">Units</th>
                  <th className="text-end">Amount</th>
                  <th className="text-end">Discount</th>
                  <th className="text-end">Net Total</th>
                  <th className="text-end">Cost</th>
                  <th className="text-end">Profit</th>
                  <th className="text-center noPrint">Action</th>
                </tr>
              </thead>
              <tbody>
                {bills.length > 0 ? (
                  bills.map((item, i) => (
                    <tr key={item.id || i}>
                      <td className="text-center">{i + 1}</td>
                      <td className="text-center">{new Date(item.createdAt).toLocaleDateString("en-CA")}</td>
                      <td>{item.Customer_Name}</td>
                      <td className="text-center">{item.phone || "—"}</td>
                      <td className="text-center">{item.unitsSold ?? 0}</td>
                      <td className="text-end">₹{Number(item.amount || 0).toFixed(2)}</td>
                      <td className="text-end text-warning">₹{Number(item.discount || 0).toFixed(2)}</td>
                      <td className="text-end fw-semibold">₹{Number(item.TotalAmount || 0).toFixed(2)}</td>
                      <td className="text-end text-muted">₹{Number(item.cost || 0).toFixed(2)}</td>
                      <td className={`text-end fw-bold ${Number(item.profit || 0) >= 0 ? "text-success" : "text-danger"}`}>
                        ₹{Number(item.profit || 0).toFixed(2)}
                      </td>
                      <td className="text-center noPrint">
                        <button
                          onClick={() => handleNavigateDetails(item)}
                          className="btn btn-warning btn-sm text-white py-0 px-2"
                        >
                          Update
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="11" className="text-center py-4 text-muted">
                      No sales bills found for this date range.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered table-sm mb-0">
              <thead className="table-secondary">
                <tr>
                  <th className="text-center">#</th>
                  <th>Medicine Name</th>
                  <th className="text-center">Units Sold</th>
                  <th className="text-end">Gross Sales</th>
                  <th className="text-end">Net Revenue</th>
                  <th className="text-end">Purchase Cost</th>
                  <th className="text-end">Profit (₹)</th>
                </tr>
              </thead>
              <tbody>
                {products.length > 0 ? (
                  products.map((p, i) => (
                    <tr key={p.productId || i}>
                      <td className="text-center">{i + 1}</td>
                      <td>
                        <div className="fw-semibold">{p.name}</div>
                        {p.packing && <div className="text-muted small">{p.packing}</div>}
                      </td>
                      <td className="text-center fw-bold">{p.unitsSold}</td>
                      <td className="text-end">₹{Number(p.grossSales || 0).toFixed(2)}</td>
                      <td className="text-end">₹{Number(p.netRevenue || 0).toFixed(2)}</td>
                      <td className="text-end text-muted">₹{Number(p.cost || 0).toFixed(2)}</td>
                      <td className={`text-end fw-bold ${Number(p.profit || 0) >= 0 ? "text-success" : "text-danger"}`}>
                        ₹{Number(p.profit || 0).toFixed(2)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center py-4 text-muted">
                      No medicine sales found for this date range.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
