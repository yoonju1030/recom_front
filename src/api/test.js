import common from "../utils/common";

async function requestGet() {
    const value = await common.axiosCall("GET", "/hello");
    return value
}

async function requestPost(params) {
    const value = await common.axiosCall("POST", "/api/v1/endpoint", params);
    return value
}

export {requestGet, requestPost}