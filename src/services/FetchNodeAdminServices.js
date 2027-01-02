import axios from "axios";

// const serverURL = 'https://hospital-management-system.up.railway.app'
const serverURL = import.meta.env.VITE_serverURL || 'http://localhost:5000'

// Send the login token with every API call, and return to the login page when it is missing or expired.
axios.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token && !config.headers?.Authorization && !config.headers?.authorization) {
            config.headers = { ...(config.headers || {}), Authorization: token };
      }
      return config;
});
axios.interceptors.response.use((r) => r, (error) => {
      const isLogin = error?.config?.url?.includes('/login');
      const status = error?.response?.status;
      if (status === 401 && !isLogin) {
            ['token', 'doctorId', 'designation', 'branch', 'hospitalId', 'hospitalName', 'permissions'].forEach((k) => localStorage.removeItem(k));
            if (window.location.pathname !== '/') {
                  window.location.assign('/');
            }
      }
      return Promise.reject(error);
});

// Network errors have no response; never let the callers crash on e.response.data
const errorResult = (e) => e?.response?.data ?? { status: false, error: e?.message || 'Network error' };

const currentDate = () => {
      let d = new Date();
      let cd = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
      let ct = d.getHours() + ":" + d.getMinutes() + ":" + d.getSeconds();
      return cd + " " + ct;
}

const createdDate = (date) => {
      let d = new Date(date);
      let cd = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
      let ct = d.getHours() + ":" + d.getMinutes() + ":" + d.getSeconds();
      return cd + " " + ct;
}

const postData = async (url, body, headers = {}) => {
      try {
            let response = await axios.post(`${serverURL}/${url}`, body, { headers })
            let result = response;
            // console.log(result)
            return result;
      }
      catch (e) {
            return errorResult(e);
      }

}

const getData = async (url, headers = {}) => {
      try {
            let response = await axios.get(`${serverURL}/${url}`, { headers })
            let result = response.data;
            return result;
      }
      catch (e) {
            return errorResult(e);
      }

}
const putData = async (url, body, headers = {}) => {
      try {
            let response = await axios.put(`${serverURL}/${url}`, body, { headers })
            let result = response;
            return result;
      }
      catch (e) {
            return errorResult(e);
      }

}
const deleteData = async (url, headers = {}) => {
      try {
            let response = await axios.delete(`${serverURL}/${url}`, { headers })
            let result = response;
            return result;
      }
      catch (e) {
            return errorResult(e);
      }

}
export { postData, serverURL, currentDate, getData, createdDate, putData, deleteData }