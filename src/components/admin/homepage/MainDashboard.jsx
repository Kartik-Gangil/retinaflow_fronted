import RegistrationFrom from "../appointment/RegistrationFrom";
import BookAppoint from "../appointment/BookAppoint";
import { useContext, useEffect, useState } from "react";
import MainContext from "../../../context/MainContext";
import { useNavigate } from "react-router-dom";
import { io } from 'socket.io-client'
import InfiniteScroll from "react-infinite-scroll-component";
import useLiveData from "../../../hooks/useLiveData";

export default function MainDashboard() 
{
  const { getAllTodayAppointments, getAppointmentCount, changeStatus, getPatientBranch, PatientBranch, getDoctorsDetail } = useContext(MainContext)
  const navigate = useNavigate()
  const [doctorId] = useState(localStorage.getItem('doctorId'))
  const [deptCounts, setDeptCounts] = useState({});
  const [hasMore, setHasMore] = useState();
  const [allTodayAppointments, setallTodayAppointments] = useState([]);
  const [todayFeesCollected, setTodayFeesCollected] = useState(0);
  const [page, setPage] = useState(1);
  const [city, setCity] = useState("Select-Branch")
  const socketURL = import.meta.env.VITE_socketURL || "http://localhost:8001/"


  useEffect(() => {

    getPatientBranch()

    if (!localStorage.getItem('token') || !doctorId || doctorId === "undefined" || doctorId === "") {
      navigate('/')
      return;
    }


    async function loadFirstPage() {
      const res = await getAllTodayAppointments(1, city);
      setallTodayAppointments(res?.data || []);
      setTodayFeesCollected(Number(res?.totalFeesCollected || 0));
      setHasMore(1 < (res?.totalPages || 0));
      setPage(1);
    }

    loadFirstPage();

    getAppointmentCount().then((data) => {
      setDeptCounts(data?.count || {})
    }).catch((e) => {
      console.log(e)
    })


    if (!localStorage.getItem('branch') || localStorage.getItem('branch') === "undefined" || localStorage.getItem('branch') === "") {
      const id = localStorage.getItem('doctorId');
      getDoctorsDetail(id)
    }


    // socket io connection and event listeners
    const socket = io(socketURL, {
      withCredentials: true,
      transports: ["websocket"],
      secure: socketURL.startsWith("https"),
      auth: { token: localStorage.getItem("token") || "" },
    });
    socket.on("connect", () => {
      // console.log("Connected to main service:", socket.id);
    });

    socket.on("connect_error", (err) => console.error("Socket Error:", err.message));
    // this listen on the event appointmentUpdated
    socket.on('appointmentUpdated', (data) => {
      const { result } = data;
      setDeptCounts(result);
    })
    return () => { socket.off('appointmentUpdated'); socket.disconnect(); }

  }, [city])


  // Reload every page already on screen, so new patients and department moves
  // made at other desks show up without a manual refresh.
  const reloadLoadedPages = async () => {
    const pages = Math.max(page, 1);
    const results = await Promise.all(
      Array.from({ length: pages }, (_, k) => getAllTodayAppointments(k + 1, city))
    );
    const rows = results.flatMap((r) => r?.data || []);
    const seen = new Set();
    setallTodayAppointments(rows.filter((r) => (seen.has(r.id) ? false : seen.add(r.id))));
    if (results[0]?.totalFeesCollected !== undefined) {
      setTodayFeesCollected(Number(results[0].totalFeesCollected || 0));
    }
    const totalPages = results[results.length - 1]?.totalPages || 0;
    setHasMore(pages < totalPages);
    getAppointmentCount().then((data) => data?.count && setDeptCounts(data.count)).catch(() => {});
  };

  useLiveData("appointments", reloadLoadedPages);

  const fetchMoreData = async () => {
    const nextPage = page + 1;
    const res = await getAllTodayAppointments(nextPage, city);

    setallTodayAppointments((prev) => [...prev, ...res.data])
    setPage(nextPage);
    setHasMore(nextPage < res.totalPages);
  };


  const handleStatusChange = async (id, status) => {
    setallTodayAppointments((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
    await changeStatus(id, status);
  }

  const refreshDashboard = async () => {
    setPage(1);

    const res = await getAllTodayAppointments(1, city);
    setallTodayAppointments(res?.data || []);
    setTodayFeesCollected(Number(res?.totalFeesCollected || 0));
    setHasMore(1 < (res?.totalPages || 0));

    closeDialog(); // 🔥 close modal
  };

  // console.log(deptCounts)



  // console.log(allTodayAppointments)
  const [showDialog, setShowDialog] = useState(false);                    //showDialog or showmodal ek h
  const [modalPage, setModalPage] = useState("registration");

  const openDialog = () => setShowDialog(true);
  const closeDialog = () => setShowDialog(false);


  const showPage = (props) => {
    if (props === "registration") {
      return (
        <div>
          <RegistrationFrom onRefresh={refreshDashboard} />
        </div>
      );
    }
    else if (props === "bookappoint") {
      return (
        <div>
          <BookAppoint onRefresh={refreshDashboard} close={closeDialog} />
        </div>
      );
    }
    return null;
  };

  const renderModal = () => {
    if (!showDialog) return null;

    return (
      <div>

        <div className="modal show d-flex" tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 640, width: "92%" }} >
            <div className="modal-content" style={{ height: "min(620px, 88vh)" }}>
              <div className="modal-header gap-2">
                <div className="btn-group" role="group">
                  <button onClick={() => setModalPage("registration")} className={`btn btn-sm ${modalPage === "registration" ? "btn-primary" : "btn-light"}`}>
                    <i className="bi bi-person-plus me-1"></i> New patient
                  </button>
                  <button onClick={() => setModalPage("bookappoint")} className={`btn btn-sm ${modalPage === "bookappoint" ? "btn-primary" : "btn-light"}`}>
                    <i className="bi bi-calendar-plus me-1"></i> Book appointment
                  </button>
                </div>
                <button type="button" className="btn-close ms-auto" onClick={closeDialog}></button>
              </div>

              <div className="modal-body overflow-auto">
                {showPage(modalPage)}
              </div>

            </div>
          </div>
        </div>
        {/* Overlay */}
        <div className="modal-backdrop fade show" style={{ width: '100%', height: '100%' }}></div>
      </div>
    );
  };

  const departments = [
    { key: "Reception", label: "Reception", icon: "bi-door-open", tone: "rf-tone-slate" },
    { key: "Refraction", label: "Refraction", icon: "bi-eyeglasses", tone: "rf-tone-cyan" },
    { key: "Consultation", label: "Consultation", icon: "bi-clipboard2-pulse", tone: "rf-tone-indigo" },
    { key: "Investigation", label: "Investigation", icon: "bi-search", tone: "rf-tone-violet" },
    { key: "Pharmacy", label: "Pharmacy", icon: "bi-capsule", tone: "rf-tone-green" },
    { key: "Optical", label: "Optical", icon: "bi-eye", tone: "rf-tone-sky" },
    { key: "Councelling", label: "Counselling", icon: "bi-chat-heart", tone: "rf-tone-pink" },
    { key: "Miscellaneous", label: "Miscellaneous", icon: "bi-three-dots", tone: "rf-tone-amber" },
  ];

  const statusTone = {
    Reception: "rf-tone-slate", Refraction: "rf-tone-cyan", Consultation: "rf-tone-indigo",
    Investigation: "rf-tone-violet", Pharmacy: "rf-tone-green", Optical: "rf-tone-sky",
    Counselling: "rf-tone-pink", Miscellaneous: "rf-tone-amber",
  };

  const today = new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (<div>

    <div className="rf-page-header">
      <div>
        <h1 className="rf-page-title">Patient dashboard</h1>
        <p className="rf-page-sub">Today&apos;s queue across every department · {today}</p>
      </div>
      <div className="rf-toolbar">
        <select className="form-select" style={{ width: 200 }} value={city} onChange={e => setCity(e.target.value)}>
          <option value="Select-Branch">All branches</option>
          {PatientBranch.map((Patient, i) => {
            return (<option key={i} value={Patient.Branch} >{Patient.Branch}</option>)
          }
          )}
        </select>
        <button onClick={() => openDialog()} className="btn btn-primary">
          <i className="bi bi-plus-lg me-1"></i> Register / Book
        </button>
      </div>
    </div>

    <div className="rf-stat-grid">
      {departments.map((d) => (
        <div className="rf-stat" key={d.key}>
          <span className={`rf-stat-icon ${d.tone}`}><i className={`bi ${d.icon}`}></i></span>
          <div>
            <div className="rf-stat-label">{d.label}</div>
            <div className="rf-stat-value">{deptCounts?.[d.key] ? deptCounts[d.key] : 0}</div>
          </div>
        </div>
      ))}
    </div>

    {renderModal()}

    <div className="rf-panel">
      <div className="rf-panel-header">
        <div>
          <h2 className="rf-panel-title">Today&apos;s appointments</h2>
          <div className="text-muted small">
            {allTodayAppointments.length} patient{allTodayAppointments.length === 1 ? "" : "s"} in queue
            {" · "}
            <span className="badge bg-success-subtle text-success border border-success-subtle">
              Fees collected: ₹{todayFeesCollected.toFixed(2)}
            </span>
          </div>
        </div>
        <button className="btn btn-light btn-sm" onClick={refreshDashboard}>
          <i className="bi bi-arrow-clockwise me-1"></i> Refresh
        </button>
      </div>

      <div id="scrollableDiv" className="table-responsive" style={{ maxHeight: "calc(100vh - 360px)", minHeight: 280, overflow: "auto" }}>
        <InfiniteScroll
          dataLength={allTodayAppointments.length}
          next={fetchMoreData}
          hasMore={hasMore}
          loader={<div className="text-center text-muted small p-3">Loading more…</div>}
          scrollableTarget="scrollableDiv"
          endMessage={allTodayAppointments.length > 0 ? <p className="text-center text-muted small py-3 mb-0">You&apos;re all caught up</p> : null}
        >

          <table className="table table-hover">
            <thead>
              <tr>
                <th>#</th>
                <th>Patient</th>
                <th>MRD ID</th>
                <th>Sex / Age</th>
                <th>Time</th>
                <th>Contact</th>
                <th>Fee (₹)</th>
                <th>Appointment</th>
                <th style={{ width: 190 }}>Department</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {
                allTodayAppointments.length > 0 ? (

                  allTodayAppointments.map((item, i) => {

                    return (<tr key={item.id || i}>
                      <td className="text-muted">{i + 1}</td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <span className={`rf-avatar ${statusTone[item?.status] || "rf-tone-slate"}`} style={{ width: 30, height: 30, background: undefined, fontSize: "0.72rem" }}>
                            {(item?.patient?.FullName || "?").split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase()}
                          </span>
                          <div>
                            <div className="fw-semibold">{item?.patient?.FullName}</div>
                            <div className="text-muted small">{new Date(item?.Appointment_date).toLocaleDateString()}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className="rf-mono">{item?.P_id}</span></td>
                      <td>{item?.patient?.Gender} · {item?.patient?.Age}</td>
                      <td>{item?.Time}</td>
                      <td>{item?.patient?.Phone}</td>
                      <td>
                        <div className="fw-semibold">₹{Number(item?.fee || 0).toFixed(0)}</div>
                        <div className="d-flex gap-1 align-items-center mt-1">
                          <span className={`badge ${item?.paymentStatus === 'Paid' ? 'bg-success' : item?.paymentStatus === 'Waived' ? 'bg-secondary' : 'bg-warning text-dark'}`} style={{ fontSize: '0.68rem' }}>
                            {item?.paymentStatus || 'Paid'}
                          </span>
                          {item?.paymentMode && item?.paymentStatus !== 'Waived' && (
                            <span className="text-muted" style={{ fontSize: '0.7rem' }}>{item.paymentMode}</span>
                          )}
                        </div>
                      </td>
                      <td><span className="rf-mono">{item?.id?.slice(-8)}</span></td>
                      <td>
                        <select className="form-select form-select-sm" value={item?.status} onChange={e => handleStatusChange(item.id, e.target.value)}>
                          <option value="Reception">Reception</option>
                          <option value='Refraction'>Refraction</option>
                          <option value="Consultation">Consultation</option>
                          <option value='Investigation'>Investigation</option>
                          <option value='Pharmacy'>Pharmacy</option>
                          <option value='Optical'>Optical</option>
                          <option value='Counselling'>Counselling</option>
                          <option value='Miscellaneous'>Miscellaneous</option>
                        </select>
                      </td>
                      <td className="text-end">
                        <button onClick={() => navigate(`/dashboard/${item.P_id}/${item.id}`)} className="btn btn-sm btn-outline-primary">
                          Open <i className="bi bi-arrow-right ms-1"></i>
                        </button>
                      </td>
                    </tr>
                    )
                  }
                  )
                )
                  : (
                    <tr>
                      <td colSpan="10">
                        <div className="rf-empty">
                          <i className="bi bi-calendar2-check"></i>
                          No appointments yet today
                        </div>
                      </td>
                    </tr>
                  )
              }
            </tbody>
          </table>
        </InfiniteScroll>
      </div>
    </div>

  </div>
  );
}
