import { useEffect, useState } from "react";
import Header from "../../admin/homepage/Header";
import { postData, putData, deleteData } from "../../../services/FetchNodeAdminServices";
import Swal from "sweetalert2";
import { useLocation, useNavigate } from "react-router-dom";

export default function AddCompany()
 {
    const location=useLocation();
    const editData = location?.state?.product;
    const mode = location?.state?.show || "";

    const navigate=useNavigate();
   
    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [gstno, setGST] = useState('');
    const [dlno, setDL] = useState('');



    useEffect(()=>{
         if (!editData || editData.length === 0) return;

         console.log("ddd",editData)

        setName(editData[0]?.name || '');
        setAddress(editData[0]?.address || '');
        setEmail(editData[0]?.email || '');
        setPhone(editData[0]?.phone || '');
        setGST(editData[0]?.gstNo || '');
        setDL(editData[0]?.DLno || '');

    },[editData])



    const handleSumbitData = async () => {
        const missing = [['name', name], ['address', address], ['email', email], ['phone', phone], ['GST no.', gstno], ['DL no.', dlno]]
            .filter(([, v]) => !String(v ?? '').trim()).map(([k]) => k);
        if (missing.length) {
            Swal.fire({ icon: 'warning', title: 'Please fill all fields', text: `Missing: ${missing.join(', ')}.` });
            return;
        }
        if (!/^\S+@\S+\.\S+$/.test(email)) { Swal.fire({ icon: 'warning', title: 'Please enter a valid email' }); return; }
        if (!/^\d{10}$/.test(String(phone).trim())) { Swal.fire({ icon: 'warning', title: 'Please enter a 10-digit phone number' }); return; }
        var formData = new FormData();

        formData.append('name', name);
        formData.append('address', address);
        formData.append('email', email);
        formData.append('phone', phone);
        formData.append('gstNo', gstno);
        formData.append('DLno', dlno);
        const formDataObj = {};

        formData.forEach((value, key) => {
            formDataObj[key] = value;
        });

        var result = await postData('medical/api/createCompany', formDataObj)
        if (result.status) {
            Swal.fire({
                position: "top-end",
                icon: "success",
                title: "Supplier added",
                showConfirmButton: false,
                timer: 2000
            });
        }

        else {
            Swal.fire({
                position: "top-end",
                icon: "error",
                title: "Could not save. Please try again",
                showConfirmButton: false,
                timer: 2000
            });
        }

    }


    function resetData() {
        setName('');
        setAddress('');
        setDL('')
        setEmail('');
        setGST('');
        setDL('');
    }




    /*************Edit Data*************************** */


   const handleEditData = async () => {
    try {
        const formDataObj = {
            id: editData[0]?.id,   // VERY IMPORTANT
            name: name,
            address: address,
            email: email,
            phone: phone,
            gstNo: gstno,
            DLno: dlno
        };

        const result = await putData(`medical/api/update/supplier/${editData[0].id}`, formDataObj);
        console.log('xxx',result)

        if (result.status) {
            Swal.fire({
                position: "top-end",
                icon: "success",
                title: "Company Updated Successfully",
                showConfirmButton: false,
                timer: 2000
            });

            navigate("/showcompany"); // go back to list
        } else {
            Swal.fire({
                position: "top-end",
                icon: "error",
                title: "Update Failed",
                showConfirmButton: false,
                timer: 2000
            });
        }

    } catch (error) {
        console.error(error);
        Swal.fire({
            icon: "error",
            title: "Server Error"
        });
    }
};




    /**************************************************/






    
  /***************Delete Data**************************** */

  const handleDelete = async () => {

    const ok = await Swal.fire({ title: "Delete this supplier?", icon: "warning", showCancelButton: true, confirmButtonText: "Delete", confirmButtonColor: "#dc2626" });
    if (!ok.isConfirmed) return;
    console.log(editData)
    try {
      const res = await deleteData(`medical/api/delete/supplier/${editData[0].id}`);
      console.log(res)
      if (res?.status === 200 || res?.data?.success) {
        Swal.fire({ icon: "success", title: "Supplier deleted", timer: 1500, showConfirmButton: false });
        navigate("/showcompany"); // refresh table
      } else {
        Swal.fire({ icon: "error", title: res?.error || "Delete failed" });
      }
    } catch (err) {
      console.error(err);
      Swal.fire({ icon: "error", title: "Server error" });
    }
  };



  /************************************************ */



    return (<div>

        <div>
            <Header />
        </div>

        <div style={{ background: '#fff', border: '1px solid var(--rf-border)', borderRadius: 10, width: "100%", fontWeight: "bold", display: 'flex', alignItems: 'center', justifyContent: 'center', height: '20' }} >
            Add Company
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', height: '100%' }}>
            <div style={{ width: 800, height: 'auto', background: '#fff', boxShadow: 'var(--rf-shadow)', border: '1px solid var(--rf-border)', margin: 10, padding: 10, borderRadius: 10 }}>

                <div className="row m-2">
                    <div className="col-lg-6 col-sx-12 mb-1">
                        <input className="form-control" type="text" placeholder="Enter Company Name...." value={name} onChange={(e) => setName(e.target.value)} />
                    </div>

                    <div className="col-lg-6 col-sx-12 mb-1">
                        <input className="form-control" type="text" placeholder="Enter Address...." value={address} onChange={(e) => setAddress(e.target.value)} />
                    </div>
                </div>

                <div className="row m-2">
                    <div className="col-lg-6 col-sx-12 mb-1">
                        <input className="form-control" type="email" placeholder="Enter Email...." value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>

                    <div className="col-lg-6 col-sx-12 mb-1">
                        <input className="form-control" type="text" placeholder="Enter Phone no...." value={phone} onChange={(e) => setPhone(e.target.value)} />
                    </div>
                </div>

                <div className="row m-2">
                    <div className="col-lg-6 col-sx-12 mb-1">
                        <input className="form-control" type="text" placeholder="Enter GST No....." value={gstno} onChange={(e) => setGST(e.target.value)} />
                    </div>

                    <div className="col-lg-6 col-sx-12 mb-1">
                        <input className="form-control" type="text" placeholder="Enter DL No...." value={dlno} onChange={(e) => setDL(e.target.value)} />
                    </div>
                </div>


                 {mode == 'edit' ? <div className="row">
          <div className="col-lg-6" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <button onClick={handleEditData} type="button" className="btn btn-primary">Update</button>
          </div>

          <div className="col-lg-6" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <button onClick={handleDelete} type="button" className="btn btn-primary">Delete</button>
          </div>

        </div> :

                <div className="row m-2">
                    <div className="col-lg-6 col-sx-12 mb-1 d-flex justify-content-center align-items-center">
                        <button onClick={handleSumbitData} type="button" className="btn btn-primary">Submit</button>
                    </div>

                    <div className="col-lg-6 col-sx-12 mb-1 d-flex justify-content-center align-items-center">
                        <button onClick={resetData} type="button" className="btn btn-primary">Cancel</button>
                    </div>
                </div> }


            </div>
        </div>

    </div>)
}