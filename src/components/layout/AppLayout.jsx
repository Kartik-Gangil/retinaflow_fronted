import { useContext, useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import logo from "../../assets/logo.png";
import MainContext from "../../context/MainContext";
import LayoutContext from "./LayoutContext";

const NAV = [
  {
    section: "Clinic",
    items: [
      { to: "/maindashboard", label: "Dashboard", icon: "bi-grid-1x2" },
      { to: "/showallappoint", label: "Appointments", icon: "bi-calendar2-week" },
      { to: "/ShowPatient", label: "Patients", icon: "bi-people" },
    ],
  },
  {
    section: "Team",
    items: [
      { to: "/displaydoctor", label: "Staff", icon: "bi-person-badge", also: ["/adddoctor"] },
      { to: "/showuser", label: "Users", icon: "bi-person-gear", also: ["/userform"] },
    ],
  },
  {
    section: "Pharmacy",
    items: [
      { to: "/showproduct", label: "Medicines", icon: "bi-capsule" },
      { to: "/addproduct", label: "Add medicine", icon: "bi-plus-circle" },
      { to: "/showcompany", label: "Companies", icon: "bi-buildings" },
      { to: "/addcompany", label: "Add company", icon: "bi-building-add" },
      { to: "/showbill", label: "Purchase bills", icon: "bi-receipt", also: ["/bill"] },
      { to: "/showcustomerbill", label: "Sales bills", icon: "bi-bag-check", also: ["/customerbill"] },
    ],
  },
];

const TITLES = {
  "/maindashboard": "Dashboard",
  "/showallappoint": "Appointments",
  "/ShowPatient": "Patients",
  "/displaydoctor": "Staff",
  "/adddoctor": "Add staff member",
  "/showuser": "Users",
  "/userform": "Add user",
  "/showproduct": "Medicines",
  "/addproduct": "Add medicine",
  "/showcompany": "Companies",
  "/addcompany": "Add company",
  "/showbill": "Purchase bills",
  "/bill": "Purchase bill",
  "/showcustomerbill": "Sales bills",
  "/customerbill": "Sales bill",
  "/profilepage": "My profile",
  "/superadmin": "Super Admin",
  "/permissions": "Permission Matrix",
  "/contact": "Support",
};

function initials(name = "") {
  const parts = name.replace(/^dr\.?\s*/i, "").trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase() || "RF";
}

export default function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { DoctorDetail, getDoctorsDetail } = useContext(MainContext);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const id = localStorage.getItem("doctorId");
    if (!id) {
      navigate("/");
      return;
    }
    if (!DoctorDetail || !DoctorDetail.FullName) getDoctorsDetail(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  const path = location.pathname;
  const isExam = path.startsWith("/dashboard/");
  const title = useMemo(() => {
    if (isExam) return "Patient examination";
    const key = Object.keys(TITLES).find((k) => k.toLowerCase() === path.toLowerCase());
    return key ? TITLES[key] : "Retina Flow";
  }, [path, isExam]);

  const isActive = (item) =>
    [item.to, ...(item.also || [])].some((p) => p.toLowerCase() === path.toLowerCase()) ||
    (item.to === "/maindashboard" && isExam);

  const handleLogout = () => {
    ["token", "doctorId", "designation", "branch", "hospitalId", "hospitalName", "permissions"].forEach((k) => localStorage.removeItem(k));
    navigate("/");
  };

  const name = DoctorDetail?.FullName || "Signed in";
  const role = DoctorDetail?.Designation || localStorage.getItem("designation") || "";

  return (
    <LayoutContext.Provider value={{ inShell: true }}>
      <div className={`rf-shell ${open ? "rf-open" : ""}`}>
        {!isExam && (
        <>
        <aside className="rf-sidebar">
          <div className="rf-brand" onClick={() => navigate("/maindashboard")}>
            <img src={logo} alt="Retina Flow" />
            <div>
              <div className="rf-brand-name">Retina Flow</div>
              <div className="rf-brand-sub">Eye hospital suite</div>
            </div>
          </div>

          <nav className="rf-nav">
            {role === "SUPER_ADMIN" && (
              <div>
                <div className="rf-nav-section">Platform</div>
                <NavLink to="/superadmin" className={() => `rf-nav-link ${path === "/superadmin" ? "active" : ""}`}>
                  <i className="bi bi-shield-lock"></i>
                  <span>Super Admin</span>
                </NavLink>
              </div>
            )}
            {(role === "Admin" || role === "Developer") && (
              <div>
                <div className="rf-nav-section">Access Control</div>
                <NavLink to="/permissions" className={() => `rf-nav-link ${path === "/permissions" ? "active" : ""}`}>
                  <i className="bi bi-key"></i>
                  <span>Permission Matrix</span>
                </NavLink>
              </div>
            )}
            {role !== "SUPER_ADMIN" && NAV.map((group) => (
              <div key={group.section}>
                <div className="rf-nav-section">{group.section}</div>
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={() => `rf-nav-link ${isActive(item) ? "active" : ""}`}
                  >
                    <i className={`bi ${item.icon}`}></i>
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>

          <div className="rf-sidebar-footer">
            <NavLink to="/profilepage" className="rf-user">
              <span className="rf-avatar">{initials(DoctorDetail?.FullName)}</span>
              <span className="flex-grow-1 overflow-hidden">
                <div className="rf-user-name">{name}</div>
                <div className="rf-user-role">{role.replace(/_/g, " ")}</div>
              </span>
              <i className="bi bi-chevron-right text-muted small"></i>
            </NavLink>
          </div>
        </aside>
        <div className="rf-overlay" onClick={() => setOpen(false)} />
        </>
        )}

        <div className="rf-main">
          <header className="rf-topbar">
            {!isExam && (
              <button className="rf-icon-btn rf-menu-toggle rf-reset" onClick={() => setOpen(true)} aria-label="Open menu">
                <i className="bi bi-list"></i>
              </button>
            )}
            <div className="d-flex flex-column">
              <span className="rf-breadcrumb">Retina Flow</span>
              <span className="rf-topbar-title">{title}</span>
            </div>
            <div className="ms-auto d-flex align-items-center gap-1">
              <NavLink to="/contact" className="rf-icon-btn" title="Support">
                <i className="bi bi-question-circle"></i>
              </NavLink>
              <NavLink to="/profilepage" className="rf-icon-btn" title="Profile">
                <i className="bi bi-person-circle"></i>
              </NavLink>
              <button className="rf-icon-btn rf-reset" onClick={handleLogout} title="Log out" aria-label="Log out">
                <i className="bi bi-box-arrow-right"></i>
              </button>
            </div>
          </header>

          <main className={`rf-content ${isExam ? "rf-content-flush" : ""}`}>
            {/* remount the add forms on every visit, so "Add" after an edit starts empty */}
            <Outlet key={["/addproduct", "/addcompany"].includes(path.toLowerCase()) ? location.key : undefined} />
          </main>
        </div>
      </div>
    </LayoutContext.Provider>
  );
}
