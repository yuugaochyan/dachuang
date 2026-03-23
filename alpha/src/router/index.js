import { createRouter, createWebHistory } from 'vue-router'
import loginView from '../components/login.vue'
import homeView from '../views/Home.vue'
// import registerView from '../components/register.vue'

const routes = [
  { path: '/', redirect: '/login' },
  { 
    path: '/login', 
    name: 'Login',
    component: loginView,
    meta: { requiresAuth: false }
  },
  // {
  //   path: '/register',
  //   name: 'Register',
  //   component: registerView,
  //   meta: { requiresAuth: false }
  // },
  {
    path: '/main',
    name: 'Home',
    component: homeView,
    meta: { requiresAuth: true }
  },
  // {
  //   path: '/welcome',
  //   name: 'Welcome',
  //   component: welcomeView,
  //   meta: { requiresAuth: true }
  // },
  // {
  //   path: '/aboutus',
  //   name: 'AboutUs',
  //   component: aboutusView,
  //   meta: { requiresAuth: true }
  // }
]

const router = createRouter({
  history: createWebHistory(),
  routes: routes
})

// Token 过期检查辅助函数
function isTokenExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    const now = Math.floor(Date.now() / 1000)
    return payload.exp < now
  } catch (e) {
    // JWT 解析失败，视为已过期
    return true
  }
}

// 路由守卫 - 检查用户是否登录
router.beforeEach((to, from, next) => {
  try {
    // 允许公开访问的路由
    if (to.path === '/login' || to.path === '/register') {
      return next()
    }

    const userID = window.localStorage.getItem('userID')
    const token = window.localStorage.getItem('token')

    // 需要认证但未登录
    if (!userID) {
      console.warn(`Protected route ${to.path} accessed without authentication`)
      return next('/login')
    }

    // 验证 token 有效性
    if (token) {
      const isExpired = isTokenExpired(token)
      if (isExpired) {
        console.warn('Token expired, clearing session and redirecting to login')
        window.localStorage.removeItem('userID')
        window.localStorage.removeItem('token')
        return next('/login')
      }
    }

    next()
  } catch (error) {
    console.error('Navigation guard error:', error)
    // 发生错误时重定向到登录页，避免无限加载
    next('/login')
  }
})

export default router
