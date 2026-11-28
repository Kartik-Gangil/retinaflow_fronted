import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../../../assets/logo.png";
import LayoutContext from "../../layout/LayoutContext";

// Public header for pages rendered outside the app shell.
// Inside the shell the sidebar + topbar replace it, so it renders nothing.
export default function Header() {
  const { inShell } = useContext(LayoutContext);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem("token");
      const doctorId = localStorage.getItem("doctorId");
      const designation = localStorage.getItem("designation");
      setIsLoggedIn(!!(token && doctorId && designation));
    };
    checkAuth();
    window.addEventListener("storage", checkAuth);
    return () => window.removeEventListener("storage", checkAuth);
  }, []);

  if (inShell) return null;

  const handleLogOut = () => {
    ["token", "doctorId", "designation", "branch"].forEach((k) => localStorage.removeItem(k));
    setIsLoggedIn(false);
    navigate("/");
  };

  return (
    <header className="rf-public-header noPrint">
      <div
        className="d-flex align-items-center gap-2"
        style={{ cursor: "pointer" }}
        onClick={() => navigate(isLoggedIn ? "/maindashboard" : "/")}
      >
        <img alt="Retina Flow" src={logo} style={{ width: 34, height: 34, objectFit: "contain" }} />
        <span className="rf-brand-name">Retina Flow</span>
      </div>

      <div className="d-flex align-items-center gap-1">
        <Link to="/contact" className="rf-icon-btn" title="Support">
          <i className="bi bi-question-circle"></i>
        </Link>
        {isLoggedIn && (
          <>
            <Link to="/profilepage" className="rf-icon-btn" title="Profile">
              <i className="bi bi-person-circle"></i>
            </Link>
            <button className="rf-icon-btn rf-reset" onClick={handleLogOut} type="button" title="Log out">
              <i className="bi bi-box-arrow-right"></i>
            </button>
          </>
        )}
      </div>
    </header>
  );
}
