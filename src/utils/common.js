import axios from 'axios';

const axiosService = axios.create({
  baseURL: process.env.VUE_APP_API_URL || 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
    // 'Access-Control-Allow-Origin': '*'
  }});

const axiosCall = async (method, url, params = {}, errorFunc=false) => {
    let axios = axiosService;
    let option = { withCredentials: true };

    let result = null
    switch (method) {
        case "GET":
            await axios.get(url,option).then((res) => {
                result = res
            })
            .catch((err) => {
                if (errorFunc) {
                    errorFunc(err)
                } else {
                    return err
                }
            })
            break;

        case "POST": 
            await axios.post(url,params,option).then((res) => {
                result = res.data
            })
            .catch((err) => {
                if (errorFunc) {
                    errorFunc(err)
                } else {
                    return err
                }
            })
    }
    return result
}

const commonObj = {
    axiosCall
}

export default commonObj;
// 