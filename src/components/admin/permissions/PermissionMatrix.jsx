import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { getData, putData } from "../../../services/FetchNodeAdminServices";

export default function PermissionMatrix() {
  const [users, setUsers] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [roleDefaults, setRoleDefaults] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const [catRes, userRes] = await Promise.all([
      getData("doctor/api/v1/permissions/catalog"),
      getData("doctor/api/v1/get/allUsers"),
    ]);
    if (catRes?.catalog) {
      setCatalog(catRes.catalog);
      setRoleDefaults(catRes.roleDefaults || {});
    }
    if (Array.isArray(userRes)) {
      setUsers(userRes);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const togglePerm = (userId, permKey) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        const current = new Set(u.effectivePermissions || []);
        if (current.has(permKey)) current.delete(permKey);
        else current.add(permKey);
        return { ...u, effectivePermissions: Array.from(current) };
      })
    );
  };

  const resetToRoleDefault = (user) => {
    const defaults = roleDefaults[user.Designation] || [];
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, effectivePermissions: defaults.slice() } : u))
    );
  };

  const saveUser = async (user) => {
    setSavingId(user.id);
    const res = await putData(`doctor/api/v1/${user.id}/permissions`, {
      permissions: user.effectivePermissions || [],
    });
    setSavingId(null);
    if (res?.status === 200) {
      Swal.fire({ icon: "success", title: `Permissions updated for ${user.FullName}`, timer: 1400, showConfirmButton: false });
    } else {
      Swal.fire({ icon: "error", title: "Could not save permissions", text: res?.error || res?.message || "Failed" });
    }
  };

  return (
    <div className="container-fluid py-3">
      <div className="mb-3">
        <h4 className="mb-0 fw-bold">Permission Matrix</h4>
        <small className="text-muted">
          Grant or revoke module permissions per staff member inside your hospital. Only Hospital Admins can change this matrix.
        </small>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table table-bordered table-sm align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th style={{ minWidth: 200 }}>Staff Member</th>
                {catalog.map((p) => (
                  <th key={p.key} className="text-center" style={{ minWidth: 95, fontSize: 11 }}>
                    <div className="text-muted">{p.group}</div>
                    <div>{p.label}</div>
                  </th>
                ))}
                <th style={{ minWidth: 150 }} className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const perms = new Set(u.effectivePermissions || []);
                return (
                  <tr key={u.id}>
                    <td>
                      <div className="fw-semibold">{u.FullName}</div>
                      <small className="text-muted">{u.Designation.replace(/_/g, " ")} &middot; {u.email}</small>
                    </td>
                    {catalog.map((p) => (
                      <td key={p.key} className="text-center">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={perms.has(p.key)}
                          onChange={() => togglePerm(u.id, p.key)}
                        />
                      </td>
                    ))}
                    <td className="text-center">
                      <button
                        className="btn btn-sm btn-primary me-1"
                        disabled={savingId === u.id}
                        onClick={() => saveUser(u)}
                      >
                        {savingId === u.id ? "..." : "Save"}
                      </button>
                      <button
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => resetToRoleDefault(u)}
                        title="Reset to role default"
                      >
                        Reset
                      </button>
                    </td>
                  </tr>
                );
              })}
              {!loading && !users.length && (
                <tr><td colSpan={catalog.length + 2} className="text-center text-muted py-4">No staff members found in your hospital.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
