import MainContext from "../../../context/MainContext";
import { putData, deleteData } from "../../../services/FetchNodeAdminServices";
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const ROLES = [
  { value: "Admin", label: "Admin" },
  { value: "Doctor", label: "Doctor" },
  { value: "CONSULTANT", label: "Consultant" },
  { value: "Receptionist", label: "Receptionist" },
  { value: "Front_Desk", label: "Front desk" },
  { value: "Developer", label: "Developer" },
];

export default function ShowUser() {
  const navigate = useNavigate();
  const { allUsers, getAllUser } = useContext(MainContext);
  const [editing, setEditing] = useState(null);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [department, setDepartment] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    getAllUser();
  }, []);

  const openDialog = (user) => {
    setEditing(user);
    setRole(user.Designation || "");
    setName(user.FullName || "");
    setMobile(user.Phone || "");
    setDepartment(user.Department || "");
    setPassword("");
    setConfirmPassword("");
  };
  const closeDialog = () => setEditing(null);

  const handleEditSubmit = async () => {
    if (!name.trim()) { Swal.fire({ icon: "warning", title: "Please enter the full name" }); return; }
    if (mobile && !/^\d{10}$/.test(String(mobile).trim())) { Swal.fire({ icon: "warning", title: "Please enter a 10-digit mobile number" }); return; }
    if (password && password.length < 6) { Swal.fire({ icon: "warning", title: "Password must be at least 6 characters" }); return; }
    if (password !== confirmPassword) { Swal.fire({ icon: "warning", title: "Passwords don't match" }); return; }

    const body = { FullName: name.trim(), Phone: mobile.trim(), Designation: role, Department: department.trim() || undefined };
    if (password) body.Password = password;

    const result = await putData(`doctor/api/v1/${editing.id}`, body);
    if (result?.status) {
      Swal.fire({ position: "top-end", icon: "success", title: "User updated", showConfirmButton: false, timer: 2000 });
      closeDialog();
      getAllUser();
    } else {
      Swal.fire({ position: "top-end", icon: "error", title: result?.error || "Could not update user", showConfirmButton: false, timer: 2500 });
    }
  };

  const handleDelete = () => {
    Swal.fire({
      title: `Delete ${editing.FullName}?`,
      text: "This removes their login.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      confirmButtonColor: "#dc2626",
    }).then(async (r) => {
      if (!r.isConfirmed) return;
      if (editing.id === localStorage.getItem("doctorId")) {
        Swal.fire({ icon: "warning", title: "You can't delete the account you're signed in with" });
        return;
      }
      const result = await deleteData(`doctor/api/v1/${editing.id}`);
      if (result?.status) {
        Swal.fire({ position: "top-end", icon: "success", title: "User deleted", showConfirmButton: false, timer: 2000 });
        closeDialog();
        getAllUser();
      } else {
        Swal.fire({ position: "top-end", icon: "error", title: result?.error || "Could not delete user", showConfirmButton: false, timer: 2500 });
      }
    });
  };

  const renderModal = () => {
    if (!editing) return null;
    return (
      <div>
        <div className="modal show d-flex" tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 640, width: "92%" }}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="m-0">Edit user</h5>
                <button type="button" className="btn-close" onClick={closeDialog}></button>
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Role</label>
                    <select className="form-select" value={role} onChange={(e) => setRole(e.target.value)}>
                      {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Full name</label>
                    <input value={name} onChange={(e) => setName(e.target.value)} type="text" className="form-control" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Mobile no.</label>
                    <input value={mobile} onChange={(e) => setMobile(e.target.value)} type="tel" className="form-control" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Department</label>
                    <input value={department} onChange={(e) => setDepartment(e.target.value)} type="text" className="form-control" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">New password</label>
                    <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="form-control" placeholder="Leave blank to keep" autoComplete="new-password" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Confirm password</label>
                    <input value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} type="password" className="form-control" autoComplete="new-password" />
                  </div>
                </div>
              </div>
              <div className="modal-footer justify-content-between">
                <button type="button" className="btn btn-outline-danger" onClick={handleDelete}>Delete</button>
                <div className="d-flex gap-2">
                  <button type="button" className="btn btn-light" onClick={closeDialog}>Cancel</button>
                  <button type="button" className="btn btn-primary" onClick={handleEditSubmit}>Save</button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="modal-backdrop fade show" style={{ width: "100%", height: "100%" }}></div>
      </div>
    );
  };

  return (<div>
    {renderModal()}
    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 m-2 p-2">
      <h1 className="fw-bold m-0">Show Users</h1>
      <button className="btn btn-primary" onClick={() => navigate("/userform")}>Add user</button>
    </div>

    <div className="table-responsive">
      <table className="table table-bordered table-sm">
        <thead className="table-secondary">
          <tr>
            <th className="text-center">Seq</th>
            <th className="text-center">Name</th>
            <th className="text-center">Email</th>
            <th className="text-center">Mobile no.</th>
            <th className="text-center">Department</th>
            <th className="text-center">Role</th>
            <th className="text-center">Edit</th>
          </tr>
        </thead>
        <tbody>
          {allUsers.length > 0 ? (
            allUsers.map((item, i) => (
              <tr key={item.id || i}>
                <td className="text-center">{i + 1}</td>
                <td className="text-center">{item.FullName}</td>
                <td className="text-center">{item.email}</td>
                <td className="text-center">{item.Phone}</td>
                <td className="text-center">{item.Department}</td>
                <td className="text-center">{item.Designation}</td>
                <td className="text-center">
                  <button onClick={() => openDialog(item)} className="bg-warning px-3 text-uppercase text-white rounded border border-0">Update</button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="10" className="text-center">No Data Available</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>);
}
