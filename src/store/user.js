const state = {
    login: false,
    email: null,
    message: 'Hello Vuex!',
    token: {
        access_token: null,
        refresh_token: null
    }
}

const mutations = {
    setStatus(state, params) {
        state.login = params.login
        if (params.login === true) {
            state.email = params.email
        } else {
            state.email = null
        }
    },
    setToken(state, params) {
        state.token.access_token = params.access
        state.token.refresh_token = params.refresh
    },
    setLogout(state) {
        state.login = false
        state.email = null
        state.token.access_token = null
        state.token.refresh_token = null
    }
}

const getters = {
    getLoginStatus(state) {return state.login},
    getUserEmail(state) {return state.email},
    getToken(state) {return state.token}
}


const userStore = {
    namespaced: true,
    state: state,
    mutations: mutations,
    actions: {},
    getters: getters
}

export default userStore