import React, { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Header from "./Header";
import MainContext from "../../../context/MainContext";
import { getData, putData } from "../../../services/FetchNodeAdminServices";
import useLiveData from "../../../hooks/useLiveData";

const statusTone = {
  Reception: "rf-tone-slate", Refraction: "rf-tone-cyan", Consultation: "rf-tone-indigo",
  Investigation: "rf-tone-violet", Pharmacy: "rf-tone-green", Optical: "rf-tone-sky",
  Counselling: "rf-tone-pink", Councelling: "rf-tone-pink", Miscellaneous: "rf-tone-amber",
};

const fmtDate = (d) => d ? new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "—";
const initials = (name = "") => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";
const show = (v) => (v === null || v === undefined || v === "" ? "—" : v);

export default function DoctorProfile() {
  const navigate = useNavigate();
  const { getDoctorsDetail, DoctorDetail } = useContext(MainContext);
  const doctorId = localStorage.getItem("doctorId");

  const [history, setHistory] = useState({ data: [], stats: null, currentPage: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ Phone: "", Address: "", City: "", State: "" });

  useEffect(() => {
    if (!doctorId) { navigate("/"); return; }
    getDoctorsDetail(doctorId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctorId]);

  const loadHistory = useCallback(async () => {
    if (!doctorId) return;
    const res = await getData(`patient/v1/appointment/byDoctor/${doctorId}?page=${page}&limit=10`);
    if (res && Array.isArray(res.data)) setHistory(res);
    setLoading(false);
  }, [doctorId, page]);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  // new bookings and desk moves show up without a refresh
  useLiveData("appointments", loadHistory);

  const startEdit = () => {
    setForm({
      Phone: DoctorDetail?.Phone || "",
      Address: DoctorDetail?.Address || "",
      City: DoctorDetail?.City || "",
      State: DoctorDetail?.State || "",
    });
    setEditing(true);
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    if (form.Phone && !/^\d{10}$/.test(form.Phone.trim())) {
      Swal.fire({ icon: "warning", title: "Enter a 10-digit phone number" });
      return;
    }
    setSaving(true);
    const res = await putData(`doctor/api/v1/${doctorId}`, {
      Phone: form.Phone.trim(), Address: form.Address.trim(), City: form.City.trim(), State: form.State.trim(),
    });
    setSaving(false);
    if (res?.status === 200) {
      await getDoctorsDetail(doctorId);
      setEditing(false);
      Swal.fire({ icon: "success", title: "Profile updated", showConfirmButton: false, timer: 1500 });
    } else {
      Swal.fire({ icon: "error", title: "Could not save", text: res?.error || "Please try again." });
    }
  };

  const handelLogOut = () => {
    ["token", "doctorId", "designation", "branch"].forEach((k) => localStorage.removeItem(k));
    navigate("/");
  };

  const stats = history.stats || {};
  const tiles = [
    { label: "Today", value: stats.today, icon: "bi-calendar-day", tone: "rf-tone-indigo" },
    { label: "This month", value: stats.thisMonth, icon: "bi-calendar3", tone: "rf-tone-cyan" },
    { label: "All appointments", value: stats.total, icon: "bi-journal-medical", tone: "rf-tone-violet" },
    { label: "Patients seen", value: stats.patients, icon: "bi-people", tone: "rf-tone-green" },
  ];

  const field = (label, value) => (
    <div className="col-md-6 border-top py-3">
      <p className="text-muted small mb-1">{label}</p>
      <p className="mb-0 fw-medium">{show(value)}</p>
    </div>
  );

  const input = (label, key, props = {}) => (
    <div className="col-md-6 py-2">
      <label className="form-label small text-muted mb-1">{label}</label>
      <input className="form-control" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} />
    </div>
  );

  return (
    <>
      <Header />
      <div className="py-2">
        <div className="rf-page-header">
          <div className="d-flex align-items-center gap-3">
            <span className="rf-stat-icon rf-tone-indigo fw-bold" style={{ width: 56, height: 56, borderRadius: 16, fontSize: "1.2rem" }}>
              {initials(DoctorDetail?.FullName)}
            </span>
            <div>
              <h1 className="rf-page-title">{DoctorDetail?.FullName || "My profile"}</h1>
              <p className="rf-page-sub">
                {[DoctorDetail?.Designation, DoctorDetail?.Department, DoctorDetail?.branch].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>
          <div className="rf-toolbar">
            {!editing && <button onClick={startEdit} className="btn btn-outline-primary"><i className="bi bi-pencil me-1"></i>Edit details</button>}
            <button onClick={handelLogOut} className="btn btn-primary"><i className="bi bi-box-arrow-right me-1"></i>Log out</button>
          </div>
        </div>

        <div className="rf-stat-grid">
          {tiles.map((t) => (
            <div className="rf-stat" key={t.label}>
              <span className={`rf-stat-icon ${t.tone}`}><i className={`bi ${t.icon}`}></i></span>
              <div>
                <div className="rf-stat-label">{t.label}</div>
                <div className="rf-stat-value">{loading ? "…" : (t.value ?? 0)}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="rf-panel mb-4">
          <div className="rf-panel-header">
            <h2 className="rf-panel-title">Personal information</h2>
          </div>
          <div className="px-3 pb-2">
            {editing ? (
              <form onSubmit={saveEdit} className="row pt-2">
                {input("Phone number", "Phone", { inputMode: "numeric", maxLength: 10 })}
                {input("Address", "Address")}
                {input("City", "City")}
                {input("State", "State")}
                <div className="col-12 d-flex gap-2 py-3">
                  <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
                  <button type="button" className="btn btn-light" onClick={() => setEditing(false)} disabled={saving}>Cancel</button>
                </div>
              </form>
            ) : (
              <div className="row">
                {field("Full name", DoctorDetail?.FullName)}
                {field("Email address", DoctorDetail?.email)}
                {field("Phone number", DoctorDetail?.Phone)}
                {field("Gender", DoctorDetail?.Gender)}
                {field("Department", DoctorDetail?.Department)}
                {field("Branch", DoctorDetail?.branch)}
                {field("Address", [DoctorDetail?.Address, DoctorDetail?.City, DoctorDetail?.State].filter(Boolean).join(", "))}
                {field("Member since", DoctorDetail?.created_at ? fmtDate(DoctorDetail.created_at) : "")}
              </div>
            )}
          </div>
        </div>

        <div className="rf-panel">
          <div className="rf-panel-header">
            <div>
              <h2 className="rf-panel-title">Session history</h2>
              <div className="text-muted small">Appointments booked with you, newest first</div>
            </div>
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Date &amp; time</th>
                  <th>Age / gender</th>
                  <th>Desk</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {history.data.map((item) => (
                  <tr key={item.id}>
                    <td className="fw-medium">{show(item.patient?.FullName)}</td>
                    <td>{fmtDate(item.Appointment_date)} · {show(item.Time)}</td>
                    <td>{[item.patient?.Age, item.patient?.Gender].filter(Boolean).join(" / ") || "—"}</td>
                    <td><span className={`rf-pill ${statusTone[item.status] || "rf-tone-slate"}`}>{show(item.status)}</span></td>
                    <td className="text-end">
                      <button onClick={() => navigate(`/dashboard/${item.P_id}/${item.id}`)} className="btn btn-sm btn-outline-primary">Open</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!loading && history.data.length === 0 && (
              <div className="rf-empty"><i className="bi bi-calendar-x"></i>No appointments have been booked with you yet.</div>
            )}
          </div>
          {history.totalPages > 1 && (
            <div className="d-flex justify-content-between align-items-center px-3 py-2 border-top">
              <span className="text-muted small">Page {history.currentPage} of {history.totalPages}</span>
              <div className="btn-group">
                <button className="btn btn-sm btn-light" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
                <button className="btn btn-sm btn-light" disabled={page >= history.totalPages} onClick={() => setPage(page + 1)}>Next</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
