import TempView from '../views/TempView.vue';
import LoginView from '../views/LoginView.vue';
import SignupView from '../views/SignupView.vue';
import DiaryView from '../views/DiaryView.vue';

const routes = [    
    {path: '/', name: "Home", component: TempView},
    {path: '/login', name: "Login", component: LoginView},
    {path: '/signup', name: "Signup", component: SignupView},
    {path: '/diary', name: "Diary", component: DiaryView},
]

export default routes;