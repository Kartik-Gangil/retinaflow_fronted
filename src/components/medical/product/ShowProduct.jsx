import { useContext } from "react";
import Header from "../../admin/homepage/Header";
import MainContext from "../../../context/MainContext";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";


export default function ShowProduct()
{
  const navigate=useNavigate();


  const handleNavigateData=(item)=>{
    navigate('/addproduct',{ state: { product: [item], show:'edit' } })
  }



      const { product, getAllProduct } = useContext(MainContext);

    useEffect(() => {
      getAllProduct();
      // console.log(product)
      }, [])

    return(<div>
        <div>
            <Header/>
        </div>

         <div style={{ background: '#fff', border: '1px solid var(--rf-border)', borderRadius: 10, textAlign: 'center', width: "100%", height: '30px', fontWeight: "bold", fontSize: 20 }}>
            Show Medicine
        </div>

        <div className="d-flex justify-content-end my-2">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/addproduct')}>
                <i className="bi bi-plus-lg me-1"></i> Add Medicine
            </button>
        </div>

         <div className="table-responsive">
           <table className="table table-bordered table-sm">
            <thead className="table-secondary">
              <tr>
                <th className="text-center">Seq</th>
                <th className="text-center">Medicine Id</th>
                <th className="text-center">Medicine Name </th>
                <th className="text-center">Edit/Delete</th>
              </tr>
            </thead>
        <tbody>
          {
            product.length > 0 ? (

              product.map((item, i) => {
                return (<tr key={i}>

                  <td className="text-center">{i + 1}</td>
                  <td className="text-center">{item.id}</td>
                  <td className="text-center">{item.name}</td>
                  <td className="text-center">
                    <button onClick={()=>handleNavigateData(item)} className="bg-warning px-3 text-uppercase text-white rounded border border-0">Update</button>
                  </td>  
                </tr>
                )
              }
              )
            )
              : (
                <tr>
                  <td colSpan="4" className="text-center">
                    No Data Available
                  </td>
                </tr>
              )
          }
        </tbody>
      </table>
    </div>

       
        
    </div>)
}