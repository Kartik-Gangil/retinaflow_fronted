import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { getData, postData } from "../../services/FetchNodeAdminServices";
import axios from "axios";
import { serverURL } from "../../services/FetchNodeAdminServices";

export default function SuperAdminDashboard() {
  const [overview, setOverview] = useState({ summary: {}, hospitals: [] });
  const [patientMetrics, setPatientMetrics] = useState(null);
  const [medicalMetrics, setMedicalMetrics] = useState(null);
  const [selectedHospitalId, setSelectedHospitalId] = useState("");
  const [loading, setLoading] = useState(true);

  const [hospitalForm, setHospitalForm] = useState({
    name: "", code: "", city: "", state: "", phone: "", email: "", address: "",
  });
  const [adminModalHospital, setAdminModalHospital] = useState(null);
  const [adminForm, setAdminForm] = useState({
    FullName: "", email: "", Password: "", Gender: "Other", Phone: "",
  });

  const loadAll = async (hospitalFilter = selectedHospitalId) => {
    setLoading(true);
    const qs = hospitalFilter ? `?hospitalId=${encodeURIComponent(hospitalFilter)}` : "";
    const [ov, pat, med] = await Promise.all([
      getData("doctor/api/v1/hospitals/overview/metrics"),
      getData(`patient/v1/analytics/summary${qs}`),
      getData(`medical/api/analytics/summary${qs}`),
    ]);
    if (ov?.summary) setOverview(ov);
    if (pat && !pat.error) setPatientMetrics(pat);
    if (med && !med.error) setMedicalMetrics(med);
    setLoading(false);
  };

  useEffect(() => {
    loadAll("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterChange = (e) => {
    const val = e.target.value;
    setSelectedHospitalId(val);
    loadAll(val);
  };

  const handleCreateHospital = async (e) => {
    e.preventDefault();
    const res = await postData("doctor/api/v1/hospitals", hospitalForm);
    if (res?.status === 201) {
      Swal.fire({ icon: "success", title: "Hospital created", timer: 1600, showConfirmButton: false });
      setHospitalForm({ name: "", code: "", city: "", state: "", phone: "", email: "", address: "" });
      loadAll();
    } else {
      Swal.fire({ icon: "error", title: "Could not create hospital", text: res?.message || res?.error || "Check inputs" });
    }
  };

  const toggleHospitalStatus = async (h) => {
    try {
      await axios.patch(`${serverURL}/doctor/api/v1/hospitals/${h.id}`, { isActive: !h.isActive });
      Swal.fire({
        icon: "success",
        title: !h.isActive ? "Hospital activated" : "Hospital suspended",
        timer: 1400,
        showConfirmButton: false,
      });
      loadAll();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Update failed", text: err?.response?.data?.error || err.message });
    }
  };

  const handleAssignAdmin = async (e) => {
    e.preventDefault();
    if (!adminModalHospital) return;
    const res = await postData(`doctor/api/v1/hospitals/${adminModalHospital.id}/admin`, adminForm);
    if (res?.status === 201) {
      Swal.fire({ icon: "success", title: "Hospital Admin assigned", timer: 1600, showConfirmButton: false });
      setAdminModalHospital(null);
      setAdminForm({ FullName: "", email: "", Password: "", Gender: "Other", Phone: "" });
      loadAll();
    } else {
      Swal.fire({ icon: "error", title: "Could not assign admin", text: res?.message || res?.error || "Check inputs" });
    }
  };

  const s = overview.summary || {};

  return (
    <div className="container-fluid py-3">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <h4 className="mb-0 fw-bold">Super Admin Console</h4>
          <small className="text-muted">
            Onboard hospitals, assign Hospital Admins, and monitor analytics across all tenants.
            Permission matrices inside each hospital are managed exclusively by that hospital&apos;s Admin.
          </small>
        </div>
        <select className="form-select w-auto" value={selectedHospitalId} onChange={handleFilterChange}>
          <option value="">All Hospitals (Combined)</option>
          {(overview.hospitals || []).map((h) => (
            <option key={h.id} value={h.id}>{h.name} ({h.code})</option>
          ))}
        </select>
      </div>

      {/* KPI Cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm p-3">
            <small className="text-muted">Hospitals (Active / Total)</small>
            <div className="fs-4 fw-bold">{s.activeHospitals ?? 0} / {s.totalHospitals ?? 0}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm p-3">
            <small className="text-muted">Active Staff</small>
            <div className="fs-4 fw-bold">{s.activeStaff ?? 0} <span className="fs-6 text-muted fw-normal">/ {s.totalStaff ?? 0}</span></div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm p-3">
            <small className="text-muted">Patients / Today&apos;s Appts</small>
            <div className="fs-4 fw-bold">{patientMetrics?.totalPatients ?? 0} / {patientMetrics?.todayAppointments ?? 0}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm p-3">
            <small className="text-muted">Fees / Pharmacy Sales</small>
            <div className="fs-5 fw-bold">
              &#8377;{(patientMetrics?.totalFeesCollected ?? 0).toLocaleString("en-IN")} / &#8377;{(medicalMetrics?.totalSalesAmount ?? 0).toLocaleString("en-IN")}
            </div>
          </div>
        </div>
      </div>

      {/* Hospital List */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white fw-semibold d-flex justify-content-between align-items-center">
          <span>Hospitals &amp; Live Status</span>
          {loading && <span className="small text-muted">Loading...</span>}
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Hospital</th>
                <th>Location</th>
                <th>Staff (by role)</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(overview.hospitals || []).map((h) => (
                <tr key={h.id}>
                  <td>
                    <div className="fw-semibold">{h.name}</div>
                    <small className="text-muted">{h.code}</small>
                  </td>
                  <td>{[h.city, h.state].filter(Boolean).join(", ") || "—"}</td>
                  <td>
                    <span className="me-2 fw-semibold">{h.activeStaffCount}/{h.staffCount}</span>
                    {Object.entries(h.staffByRole || {}).map(([role, count]) => (
                      <span key={role} className="badge bg-light text-dark border me-1">{role}: {count}</span>
                    ))}
                  </td>
                  <td>
                    <span className={`badge ${h.isActive ? "bg-success" : "bg-danger"}`}>
                      {h.isActive ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td className="text-end">
                    <button
                      className="btn btn-sm btn-outline-primary me-2"
                      onClick={() => setAdminModalHospital(h)}
                    >
                      Assign Admin
                    </button>
                    <button
                      className={`btn btn-sm ${h.isActive ? "btn-outline-danger" : "btn-outline-success"}`}
                      onClick={() => toggleHospitalStatus(h)}
                    >
                      {h.isActive ? "Suspend" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && !(overview.hospitals || []).length && (
                <tr><td colSpan={5} className="text-center text-muted py-4">No hospitals created yet. Add your first hospital below.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Hospital Form */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white fw-semibold">Allot New Hospital</div>
        <div className="card-body">
          <form className="row g-2" onSubmit={handleCreateHospital}>
            <div className="col-md-4"><input className="form-control" placeholder="Hospital name *" required value={hospitalForm.name} onChange={(e) => setHospitalForm({ ...hospitalForm, name: e.target.value })} /></div>
            <div className="col-md-2"><input className="form-control" placeholder="Code (e.g. eye-jaipur) *" required value={hospitalForm.code} onChange={(e) => setHospitalForm({ ...hospitalForm, code: e.target.value })} /></div>
            <div className="col-md-3"><input className="form-control" placeholder="City" value={hospitalForm.city} onChange={(e) => setHospitalForm({ ...hospitalForm, city: e.target.value })} /></div>
            <div className="col-md-3"><input className="form-control" placeholder="State" value={hospitalForm.state} onChange={(e) => setHospitalForm({ ...hospitalForm, state: e.target.value })} /></div>
            <div className="col-md-4"><input className="form-control" placeholder="Phone" value={hospitalForm.phone} onChange={(e) => setHospitalForm({ ...hospitalForm, phone: e.target.value })} /></div>
            <div className="col-md-4"><input className="form-control" type="email" placeholder="Contact email" value={hospitalForm.email} onChange={(e) => setHospitalForm({ ...hospitalForm, email: e.target.value })} /></div>
            <div className="col-md-4"><button className="btn btn-primary w-100" type="submit">Create Hospital</button></div>
          </form>
        </div>
      </div>

      {/* Assign Hospital Admin Modal */}
      {adminModalHospital && (
        <div className="modal d-block" style={{ background: "rgba(0,0,0,0.45)" }}>
          <div className="modal-dialog">
            <form className="modal-content" onSubmit={handleAssignAdmin}>
              <div className="modal-header">
                <h5 className="modal-title">Assign Admin — {adminModalHospital.name}</h5>
                <button type="button" className="btn-close" onClick={() => setAdminModalHospital(null)} />
              </div>
              <div className="modal-body d-flex flex-column gap-2">
                <input className="form-control" placeholder="Full Name *" required value={adminForm.FullName} onChange={(e) => setAdminForm({ ...adminForm, FullName: e.target.value })} />
                <input className="form-control" type="email" placeholder="Email *" required value={adminForm.email} onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })} />
                <input className="form-control" type="password" placeholder="Temporary Password *" required value={adminForm.Password} onChange={(e) => setAdminForm({ ...adminForm, Password: e.target.value })} />
                <input className="form-control" placeholder="Phone" value={adminForm.Phone} onChange={(e) => setAdminForm({ ...adminForm, Phone: e.target.value })} />
                <select className="form-select" value={adminForm.Gender} onChange={(e) => setAdminForm({ ...adminForm, Gender: e.target.value })}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setAdminModalHospital(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Assign Hospital Admin</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
