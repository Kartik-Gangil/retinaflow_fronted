import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import logo from "../../../assets/logo.png";
import { postData } from "../../../services/FetchNodeAdminServices";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const token = localStorage.getItem("token");
    const docId = localStorage.getItem("doctorId");
    if (token && docId) {
      const role = localStorage.getItem("designation");
      navigate(role === "SUPER_ADMIN" ? "/superadmin" : "/maindashboard");
    }
  }, [navigate]);

  const showError = () =>
    Swal.fire({
      position: "top-end",
      icon: "error",
      title: "Credentials Incorrect",
      showConfirmButton: false,
      timer: 2000,
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await postData("doctor/api/v1/login", { email, password });
      if (!result?.data?.token) {
        showError();
        return;
      }
      localStorage.setItem("token", `Bearer ${result.data.token}`);
      localStorage.setItem("doctorId", result.data.id);
      localStorage.setItem("designation", result.data.designation);
      localStorage.setItem("hospitalId", result.data.hospitalId || "");
      localStorage.setItem("hospitalName", result.data.hospitalName || "");
      localStorage.setItem("permissions", JSON.stringify(result.data.permissions || []));
      navigate(result.data.designation === "SUPER_ADMIN" ? "/superadmin" : "/maindashboard");
    } catch (error) {
      console.log(error);
      showError();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rf-auth">
      <section className="rf-auth-hero">
        <div className="d-flex align-items-center gap-2">
          <img src={logo} alt="Retina Flow" style={{ width: 40, height: 40, objectFit: "contain", background: "#fff", borderRadius: 10, padding: 3 }} />
          <span className="fw-bold fs-5">Retina Flow</span>
        </div>

        <div>
          <h2>Run your eye hospital from one calm, connected workspace.</h2>
          <p className="mt-3">
            Appointments, clinical examinations, prescriptions and pharmacy billing, all in sync across reception,
            optometry and consultation.
          </p>
          <div className="mt-4">
            <div className="rf-auth-feature"><i className="bi bi-lightning-charge"></i><span>Live patient queue that updates across every department</span></div>
            <div className="rf-auth-feature"><i className="bi bi-eye"></i><span>Purpose-built ophthalmic exam: vision, refraction, anterior and posterior segment</span></div>
            <div className="rf-auth-feature"><i className="bi bi-receipt"></i><span>Integrated pharmacy stock, purchase and sales billing</span></div>
          </div>
        </div>

        <div className="small" style={{ color: "rgba(255,255,255,.6)" }}>© {new Date().getFullYear()}· Retina Flow</div>
      </section>

      <section className="rf-auth-form">
        <div className="rf-auth-card">
          <div className="d-lg-none d-flex align-items-center gap-2 mb-4">
            <img src={logo} alt="Retina Flow" style={{ width: 36, height: 36, objectFit: "contain" }} />
            <span className="rf-brand-name">Retina Flow</span>
          </div>

          <h1 className="h3 mb-1">Welcome back</h1>
          <p className="text-muted mb-4">Sign in to Retina Flow to continue.</p>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label" htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                className="form-control"
                placeholder="you@hospital.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label" htmlFor="password">Password</label>
              <div className="position-relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="form-control pe-5"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="rf-icon-btn rf-reset position-absolute top-50 end-0 translate-middle-y me-1"
                  style={{ width: 32, height: 32 }}
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg w-100" disabled={loading}>
              {loading ? <span className="spinner-border spinner-border-sm me-2" /> : null}
              Sign in
            </button>
          </form>

          <p className="text-muted small text-center mt-4 mb-0">
            Need help signing in? <a href="/contact" className="fw-semibold text-decoration-none">Contact support</a>
          </p>
        </div>
      </section>
    </div>
  );
}
