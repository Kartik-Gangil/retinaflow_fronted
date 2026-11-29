import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { postData } from "../../../services/FetchNodeAdminServices";

// Users are accounts in the doctor service (same table the Users list reads),
// so this form creates one through addDoctor with the chosen role.
const ROLES = [
    { value: "Admin", label: "Admin" },
    { value: "Doctor", label: "Doctor" },
    { value: "CONSULTANT", label: "Consultant" },
    { value: "Receptionist", label: "Receptionist" },
    { value: "Front_Desk", label: "Front desk" },
    { value: "Developer", label: "Developer" },
];

export default function UserForm() {
    const navigate = useNavigate();
    const [role, setRole] = useState("");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [mobile, setMobile] = useState("");
    const [gender, setGender] = useState("");
    const [branch, setBranch] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [saving, setSaving] = useState(false);

    function resetData() {
        setRole(""); setName(""); setEmail(""); setMobile(""); setGender("");
        setBranch(""); setPassword(""); setConfirmPassword("");
    }

    const handleSubmit = async (e) => {
        e?.preventDefault?.();
        const problems = [];
        if (!role) problems.push("a role");
        if (!name.trim()) problems.push("full name");
        if (!/^\S+@\S+\.\S+$/.test(email)) problems.push("a valid email");
        if (mobile && !/^\d{10}$/.test(mobile.trim())) problems.push("a 10-digit mobile number");
        if (!gender) problems.push("gender");
        if (password.length < 6) problems.push("a password of at least 6 characters");
        if (problems.length) {
            Swal.fire({ icon: "warning", title: "Please check the form", text: `Enter ${problems.join(", ")}.` });
            return;
        }
        if (password !== confirmPassword) {
            Swal.fire({ icon: "warning", title: "Passwords don't match" });
            return;
        }
        setSaving(true);
        const result = await postData("doctor/api/v1/addDoctor", {
            FullName: name.trim(), email: email.trim(), Phone: mobile.trim(), Gender: gender,
            Designation: role, branch: branch.trim(), Password: password,
        });
        setSaving(false);
        if (result?.status) {
            Swal.fire({ position: "top-end", icon: "success", title: "User added", showConfirmButton: false, timer: 2000 });
            resetData();
        } else {
            Swal.fire({ position: "top-end", icon: "error", title: result?.message || result?.error || "User could not be added", showConfirmButton: false, timer: 2500 });
        }
    };

    return (
        <div className="d-flex justify-content-center">
            <form onSubmit={handleSubmit} className="w-100" style={{ maxWidth: 720, background: "#fff", boxShadow: "var(--rf-shadow)", border: "1px solid var(--rf-border)", margin: 10, padding: 20, borderRadius: 10 }}>
                <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                    <h5 className="fw-bold m-0">Add user</h5>
                    <button type="button" className="btn btn-light btn-sm" onClick={() => navigate("/showuser")}>Show users</button>
                </div>
                <div className="row g-3">
                    <div className="col-md-6">
                        <label className="form-label fw-semibold">Role</label>
                        <select className="form-select" value={role} onChange={(e) => setRole(e.target.value)}>
                            <option value="">Select role</option>
                            {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                        </select>
                    </div>
                    <div className="col-md-6">
                        <label className="form-label fw-semibold">Full name</label>
                        <input value={name} onChange={(e) => setName(e.target.value)} type="text" className="form-control" placeholder="Enter full name" />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label fw-semibold">Email</label>
                        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="form-control" placeholder="Enter email" autoComplete="off" />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label fw-semibold">Mobile no.</label>
                        <input value={mobile} onChange={(e) => setMobile(e.target.value)} type="tel" className="form-control" placeholder="Enter mobile number" />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label fw-semibold">Gender</label>
                        <select className="form-select" value={gender} onChange={(e) => setGender(e.target.value)}>
                            <option value="">Select gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div className="col-md-6">
                        <label className="form-label fw-semibold">Branch</label>
                        <input value={branch} onChange={(e) => setBranch(e.target.value)} type="text" className="form-control" placeholder="Enter branch" />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label fw-semibold">Password</label>
                        <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="form-control" placeholder="Enter password" autoComplete="new-password" />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label fw-semibold">Confirm password</label>
                        <input value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} type="password" className="form-control" placeholder="Re-enter password" autoComplete="new-password" />
                    </div>
                </div>
                <div className="d-flex gap-2 justify-content-end mt-4">
                    <button onClick={resetData} type="button" className="btn btn-light">Clear</button>
                    <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Submit"}</button>
                </div>
            </form>
        </div>
    );
}
