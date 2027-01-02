import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import './App.css'
//import Header from './components/admin/homepage/Header'
import DoctorConcern from './components/admin/homepage/DoctorConcern'
//import BookAppoint from './components/admin/appointment/BookAppoint'

import DashBoard from "./components/admin/homepage/Dashboard";
import Login from "./components/admin/homepage/Login";
import Signup from './components/admin/homepage/Signup'
//import RegistrationFrom from './components/admin/appointment/RegistrationFrom'
import MainDashboard from "./components/admin/homepage/MainDashboard"
import NewAppoint from "./components/admin/appointment/NewAppoint";
import RegistrationFrom from "./components/admin/appointment/RegistrationFrom";
import BookAppoint from "./components/admin/appointment/BookAppoint"
import Complaint from "./components/admin/forms/Complaint";
import History from "./components/admin/forms/History";
import Vision from "./components/admin/forms/Vision";
import Refraction from "./components/admin/forms/Refraction";
import Anterior from "./components/admin/forms/Anterior";
import Posterior from "./components/admin/forms/Posterior";
import Diagnosis from "./components/admin/forms/Diagnosis";
import Advice from "./components/admin/forms/Advice";
import Medicine from "./components/admin/forms/Medicine";
import Report from "./components/admin/forms/Report";
import Doctor from "./components/admin/forms/Doctor";
import Charges from "./components/admin/forms/Charges";
import Payment from "./components/admin/forms/Payment";
import ContextProvider from "./context/ContextProvider";
import ShowPatientDetails from "./components/admin/homepage/ShowPatientDetails";
import AnteriorIcon from "./components/admin/forms/AnteriorIcon";
import PosteriorIcon from "./components/admin/forms/PosteriorIcon";
import AddDoctor from "./components/admin/doctor/AddDoctor";
import DisplayDoctor from "./components/admin/doctor/DisplayDoctor";
import UserForm from "./components/admin/user/UserForm";
import ShowUser from "./components/admin/user/ShowUser";
import Patient from "./components/admin/homepage/Patient";
import ProfilePage from "./components/admin/homepage/ProfilePage";
import Contact from "./components/admin/homepage/Contact";
import ShowAllAppoint from "./components/admin/appointment/ShowAllAppoint";
import TextSearchbar from "./components/admin/homepage/TextSearchbar";
import AddProduct from "./components/medical/product/AddProduct";
import AddCompany from "./components/medical/company/AddCompany";
import Bill from "./components/medical/bill/Bill";
import ShowCompany from "./components/medical/company/ShowCompany";
import ShowProduct from "./components/medical/product/ShowProduct";
import Medicine1 from "./components/admin/forms/Medicine1";
import Surgery from "./components/admin/forms/Surgery";
import CustomerBill from "./components/medical/bill/CustomerBill";
import ShowBill from "./components/medical/bill/ShowBill";
import ShowCustomerBill from "./components/medical/bill/ShowCustomerBill";
import PrintHeader from "./components/admin/homepage/PrintHeader";
import AppLayout from "./components/layout/AppLayout";
import SuperAdminDashboard from "./components/superadmin/SuperAdminDashboard";
import PermissionMatrix from "./components/admin/permissions/PermissionMatrix";
import { hasPermission, isHospitalAdmin, isSuperAdmin } from "./constants/permissions";


function RequireAuth({ children }) {
  const token = localStorage.getItem("token");
  const doctorId = localStorage.getItem("doctorId");
  if (!token || !doctorId) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function RequireSuperAdmin({ children }) {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/" replace />;
  if (!isSuperAdmin()) return <Navigate to="/maindashboard" replace />;
  return children;
}

function RequireHospitalAdmin({ children }) {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/" replace />;
  if (!isHospitalAdmin()) return <Navigate to="/maindashboard" replace />;
  return children;
}

function RequirePermission({ permission, children }) {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/" replace />;
  if (!hasPermission(permission)) return <Navigate to="/maindashboard" replace />;
  return children;
}

function App() {

  return (
    <div>
      <Router>
        <ContextProvider>
          <Routes>
            <Route element={<RequireAuth><DoctorConcern /></RequireAuth>} path="/doctorconcern" />
            <Route element={<Login />} path="/" />
            <Route element={<Signup />} path="/signup" />
            <Route element={<NewAppoint />} path="/newappoint" />
            <Route element={<RequireAuth><RegistrationFrom /></RequireAuth>} path="/registrationform" />
            <Route element={<RequireAuth><BookAppoint /></RequireAuth>} path="/bookappoint" />
            <Route element={<RequireAuth><Complaint /></RequireAuth>} path="/complaint" />
            <Route element={<RequireAuth><History /></RequireAuth>} path="/history" />
            <Route element={<RequireAuth><Vision /></RequireAuth>} path="/vision" />
            <Route element={<RequireAuth><Refraction /></RequireAuth>} path="/refraction" />
            <Route element={<RequireAuth><Anterior /></RequireAuth>} path="/anterior" />
            <Route element={<RequireAuth><Posterior /></RequireAuth>} path="/posterior" />
            <Route element={<RequireAuth><Diagnosis /></RequireAuth>} path="/diagnosis" />
            <Route element={<RequireAuth><Advice /></RequireAuth>} path="/advice" />
            <Route element={<RequireAuth><Medicine /></RequireAuth>} path="/medicine" />
            <Route element={<RequireAuth><Report /></RequireAuth>} path="/report" />
            <Route element={<RequireAuth><Doctor /></RequireAuth>} path="/doctor" />
            <Route element={<RequireAuth><Charges /></RequireAuth>} path="/charge" />
            <Route element={<RequireAuth><Payment /></RequireAuth>} path="/payment" />
            <Route element={<NewAppoint />} path="/Newappoint" />
            <Route element={<RequireAuth><AnteriorIcon /></RequireAuth>} path="/anterioricon" />
            <Route element={<RequireAuth><PosteriorIcon /></RequireAuth>} path="/posterioricon" />
            <Route element={<RequireAuth><Patient /></RequireAuth>} path="/patient" />
            <Route element={<RequireAuth><TextSearchbar /></RequireAuth>} path="/searchbar" />
            <Route element={<RequireAuth><Medicine1 /></RequireAuth>} path="/med" />
            <Route element={<RequireAuth><Surgery /></RequireAuth>} path="/surg" />
            <Route element={<RequireAuth><PrintHeader /></RequireAuth>} path="/printheader" />
            <Route element={<Contact />} path="/contact" />

            {/* Authenticated app shell: sidebar + topbar */}
            <Route element={<AppLayout />}>
              <Route element={<ShowPatientDetails />} path="/ShowPatient" />
              <Route element={<DashBoard />} path="/dashboard/:id/:Aid" />
              <Route element={<RequireSuperAdmin><SuperAdminDashboard /></RequireSuperAdmin>} path="/superadmin" />
              <Route element={<RequireHospitalAdmin><PermissionMatrix /></RequireHospitalAdmin>} path="/permissions" />
              <Route element={<MainDashboard />} path="/maindashboard" />
              <Route element={<RequirePermission permission="staff.manage"><AddDoctor /></RequirePermission>} path="/adddoctor" />
              <Route element={<RequirePermission permission="staff.view"><DisplayDoctor /></RequirePermission>} path="/displaydoctor" />
              <Route element={<RequirePermission permission="staff.manage"><UserForm /></RequirePermission>} path="/userform" />
              <Route element={<RequirePermission permission="staff.view"><ShowUser /></RequirePermission>} path="/showuser" />
              <Route element={<ProfilePage />} path="/profilepage" />
              <Route element={<ShowAllAppoint />} path="/showallappoint" />
              <Route element={<AddProduct />} path="/addproduct" />
              <Route element={<AddCompany />} path="/addcompany" />
              <Route element={<Bill />} path="/bill" />
              <Route element={<ShowCompany />} path="/showcompany" />
              <Route element={<ShowProduct />} path="/showproduct" />
              <Route element={<CustomerBill />} path="/customerbill" />
              <Route element={<ShowBill />} path="/showbill" />
              <Route element={<ShowCustomerBill />} path="/showcustomerbill" />
              <Route element={<Navigate to="/maindashboard" replace />} path="/dash" />
            </Route>
          </Routes>
        </ContextProvider>
      </Router>
    </div>)
}

export default App
