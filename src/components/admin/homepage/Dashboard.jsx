import { useEffect, useState } from "react";
import DoctorConcern from "./DoctorConcern";
import Patient from "./Patient";
import PatientHistory from "./PatientHistory";
import { useContext } from "react";
import MainContext from "../../../context/MainContext";
import { useParams } from "react-router-dom";
// import Header from "./Header";
import { useNavigate } from "react-router-dom";
import PrintHeader from "./PrintHeader";

import "./MainPrint.css"

export default function DashBoard() 
{
  const navigate = useNavigate()


  const { patientData, getPatientData, SetP_id, SetAid, DoctorDetail, getDoctorsDetail, changeStatus, getAptStatus } = useContext(MainContext);
  const { id, Aid } = useParams();
  const [status, setStatus] = useState("");

  /* ---------- print several tables together ---------- */
  const [printPicker, setPrintPicker] = useState(false);
  const [printOptions, setPrintOptions] = useState([]); // [{ key, title }]
  const [printChosen, setPrintChosen] = useState([]);

  const openPrintPicker = () => {
    const seen = new Set();
    const options = [...document.querySelectorAll("[data-print-key]")]
      .map((el) => ({ key: el.dataset.printKey, title: el.dataset.printTitle || el.dataset.printKey }))
      .filter((o) => (seen.has(o.key) ? false : seen.add(o.key)));
    setPrintOptions(options);
    setPrintChosen((prev) => prev.filter((k) => options.some((o) => o.key === k)));
    setPrintPicker(true);
  };

  const toggleChosen = (key) =>
    setPrintChosen((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  const printSelected = () => {
    if (printChosen.length === 0) return;
    setPrintPicker(false);
    // copy the chosen tables, in page order, under one patient header
    const stack = document.createElement("div");
    stack.className = "rf-print-stack";
    const header = document.querySelector(".print-only");
    if (header) stack.appendChild(header.cloneNode(true));
    printOptions.filter((o) => printChosen.includes(o.key)).forEach((o) => {
      const el = document.querySelector(`[data-print-key="${o.key}"]`);
      if (!el) return;
      const copy = el.cloneNode(true);
      copy.classList.remove("printable");
      copy.classList.add("rf-print-block");
      stack.appendChild(copy);
    });
    document.body.appendChild(stack);
    document.body.classList.add("rf-print-multi");
    const cleanup = () => {
      document.body.classList.remove("rf-print-multi");
      stack.remove();
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    setTimeout(() => window.print(), 100);
  };
  useEffect(() => {
    getPatientData(`patient/v1/patient/${id}/${Aid}`);
    getDoctorsDetail(localStorage.getItem('doctorId'));
    SetP_id(id)
    SetAid(Aid)
    // console.log(patientData)
    getAptStatus(Aid).then((status) => {
      // console.log(status)
      setStatus(status.status);
    }).catch((e) => {
      console.log(e)
    })


  }, [id, Aid]);
  

  const refreshDashboard = () => {
    getPatientData(`patient/v1/patient/${id}/${Aid}`);
    getDoctorsDetail(localStorage.getItem('doctorId'));
    getAptStatus(Aid).then((status) => {
      setStatus(status.status);
    }).catch((e) => {
      console.log(e)
    })
  };



  let data = [
    "send",
    "History",
    "Primary",
    "Opto",
    "Remakrs",
    "Summary",
    "Procedure",
    "Proc. Summ.",
    "Document",
    "Post-Op",
    "Prog.Note",
    "IP Medicine",
    "IOG Graphs",
    "OC",
    "OT Check",
    "Drawing",
    "Drawing Summ.",
    "Template",
    "T.C.",
  ];

  const showButton = () => {
    return data.map((item, i) => (
      <button
        key={i}
        style={{ margin: 2, borderRadius: 5, background: "pink" }}
      >
        {item}
      </button>
    ));
  };

  const handleStatusChange = async (id, status) => {
    await changeStatus(id, status);
    refreshDashboard();
  }



  return (
    <div>
      <div className="rf-section-bar noPrint">
        <button className="btn btn-sm btn-light position-absolute" style={{ left: 12 }} onClick={() => navigate('/maindashboard')}>
          <i className="bi bi-arrow-left me-1"></i> Back
        </button>
        <span>Doctor examination</span>
        <div className="position-absolute d-flex align-items-center gap-2" style={{ right: 12 }}>
          {status && <span className="rf-pill rf-tone-indigo d-none d-md-inline-flex">{status}</span>}
          <button className="btn btn-sm btn-light" onClick={openPrintPicker} title="Print several tables together">
            <i className="bi bi-printer me-1"></i> Print
          </button>
        </div>
      </div>

      {printPicker && (
        <div className="noPrint">
          <div className="modal show d-flex" tabIndex="-1">
            <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 460, width: "92%" }}>
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Choose tables to print</h5>
                  <button type="button" className="btn-close" onClick={() => setPrintPicker(false)}></button>
                </div>
                <div className="modal-body">
                  <div className="form-check mb-2">
                    <input className="form-check-input" type="checkbox" id="rf-print-all"
                      checked={printOptions.length > 0 && printChosen.length === printOptions.length}
                      onChange={(e) => setPrintChosen(e.target.checked ? printOptions.map((o) => o.key) : [])} />
                    <label className="form-check-label fw-semibold" htmlFor="rf-print-all">Select all</label>
                  </div>
                  <div className="row">
                    {printOptions.map((o) => (
                      <div className="col-6" key={o.key}>
                        <div className="form-check">
                          <input className="form-check-input" type="checkbox" id={`rf-print-${o.key}`}
                            checked={printChosen.includes(o.key)} onChange={() => toggleChosen(o.key)} />
                          <label className="form-check-label" htmlFor={`rf-print-${o.key}`}>{o.title}</label>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="btn btn-light" onClick={() => setPrintPicker(false)}>Cancel</button>
                  <button className="btn btn-primary" disabled={printChosen.length === 0} onClick={printSelected}>
                    <i className="bi bi-printer me-1"></i> Print {printChosen.length || ""} selected
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show" style={{ width: "100%", height: "100%" }}></div>
        </div>
      )}

      <div className="print-only">
        <PrintHeader Name={patientData.FullName} AppointmentNo={Aid.slice(-4)} MRDNo={patientData.id} Age={patientData.Age} DOB={patientData.Dob} Date={new Date().toLocaleDateString()} DrName={DoctorDetail.FullName} />
      </div>


      <div className="px-3 pt-3">

        <div className="rf-panel px-3 pt-3 pb-1 mb-3">
        <div className="row g-2 mb-2">
          <div className="col-xs-12 col-lg-2">
            <div className="input-group input-group-sm">
              <span className="input-group-text">Appointment No:</span>
              <input type="text" className="form-control" disabled value={Aid || ""} />
            </div>
          </div>
          <div className="col-xs-12 col-lg-2">
            <div className="input-group input-group-sm">
              <span className="input-group-text">MRD No.:</span>
              <input type="text" className="form-control" disabled value={patientData.id || ""} />
            </div>
          </div>

          <div className="col-xs-12 col-lg-2">
            <div className="input-group input-group-sm">
              <span className="input-group-text">Name</span>
              <input type="text" className="form-control" disabled value={patientData.FullName || ""} />
            </div>
          </div>

          <div className="col-xs-12 col-lg-2">
            <div className="input-group input-group-sm">
              <span className="input-group-text">Doctor</span>
              <input type="text" className="form-control" disabled value={DoctorDetail.FullName || ""} />
            </div>
          </div>

          <div className="col-xs-12 col-lg-2">
            <div className="input-group input-group-sm">
              <span className="input-group-text">Age</span>
              <input type="text" className="form-control" disabled value={patientData.Age || ""} />
            </div>
          </div>

          <div className="col-xs-12 col-lg-2">
            <div className="input-group input-group-sm">
              <span className="input-group-text">DOB:</span>
              <input type="text" className="form-control" disabled value={patientData.Dob || ""} />
            </div>
          </div>

          <div className="col-xs-12 col-lg-2">
            <div className="input-group input-group-sm">
              <span className="input-group-text">Reffered By:</span>
              <input type="text" className="form-control" value={patientData.Reffered_by || "N/A"} disabled />
            </div>
          </div>



        </div>


        <div id="printArea" className="row g-2 mb-2">

          <div className="col-xs-12 col-lg-2">
            <div className="input-group input-group-sm">
              <span className="input-group-text">Address</span>
              <input type="text" className="form-control" disabled value={patientData.Address || ""} />
            </div>
          </div>


          <div className="col-xs-12 col-lg-2">
            <div className="input-group input-group-sm">
              <span className="input-group-text">Last Visit Date:</span>
              <input type="text" className="form-control" disabled value={patientData.Latest_Apt_Date} />
            </div>
          </div>

          <div className="col-xs-12 col-lg-2">
            <div className="input-group input-group-sm">
              <span className="input-group-text">Send Where To:</span>

              <select className="form-select" value={status} onChange={(e) => handleStatusChange(Aid, e.target.value)}>
                <option value="Reception">Reception</option>
                <option value='Refraction'>Refraction</option>
                <option value="Consultation">Consultation</option>
                <option value='Investigation'>Investigation</option>
                <option value='Pharmacy'>Pharmacy</option>
                <option value='Optical'>Optical</option>
                <option value='Counselling'>Counselling</option>
                <option value='Miscellaneous'>Miscellaneous</option>
              </select>
            </div>
          </div>

        </div>



        
        {/* <div className="row mb-3 mt-3">
          <div className="col-xs-12 col-lg-2">
            <div className="input-group">
              <span className="input-group-text">State</span>
              <input type="text" className="form-control" disabled value={patientData.State} />
            </div>
          </div>

          <div className="col-xs-12 col-lg-3">
            <div className="input-group">
              <span className="input-group-text">Reg.Dt:</span>
              <input type="text" className="form-control" disabled value={patientData.RegDt} />
            </div>
          </div>
        </div> */}







        </div>

        {/* Components in 3 columns */}
        <div className="row g-3">

          <div className="col-lg-4 col-sm-12">
            <DoctorConcern onRefresh={refreshDashboard} />
          </div>

          <div className="col-lg-4 col-sm-12">
            <PatientHistory onRefresh={refreshDashboard} />
          </div>

          <div className="col-lg-4 col-sm-12">
            <Patient onRefresh={refreshDashboard} />
          </div>

        </div>
      </div>
    </div>

  );
}
