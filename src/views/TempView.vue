<template>
    <div class="home-container">
        <h1>{{ message }}</h1>
        <div class="button-group">
            <v-btn @click=apiTest>API</v-btn>
            <v-btn color="primary" @click="goToLogin">로그인</v-btn>
            <v-btn color="success" @click="goToDashboard">일기</v-btn>
        </div>
    </div>
</template>
<script>
import { defineComponent } from 'vue'
import { requestGet } from "../api/test";

export default defineComponent({ 
    setup() {
        const message = "Hello"
        const apiTest = async () => {
            const response = await requestGet()
            console.log(response)
        }
        const goToLogin = () => {
            window.location.href = '/login'
        }
        const goToDashboard = () => {
            window.location.href = '/diary'
        }
        return {
            message,
            apiTest,
            goToLogin,
            goToDashboard
        }
    },
})
</script>

<style scoped>
.home-container {
    text-align: center;
    padding: 40px 20px;
}

.button-group {
    margin-top: 20px;
    display: flex;
    gap: 10px;
    justify-content: center;
}
</style>

