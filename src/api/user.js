import common from "../utils/common";

async function signup(params) {
    const value = await common.axiosCall("POST", "/signup", params);
    return value
}

async function login(params) {
    const value = await common.axiosCall("POST", "/login", params);
    return value
}

export {signup, login}