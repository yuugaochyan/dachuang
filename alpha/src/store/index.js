import { reactive, readonly } from 'vue'

// 认证状态
const authState = reactive({
  userID: null,
  token: null,
  isAuthenticated: false,
  lastChecked: null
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

// 初始化认证状态（从 localStorage 加载）
export function initializeAuth() {
  const storedUserID = window.localStorage.getItem('userID')
  const storedToken = window.localStorage.getItem('token')
  
  if (storedUserID && storedToken && !isTokenExpired(storedToken)) {
    authState.userID = storedUserID
    authState.token = storedToken
    authState.isAuthenticated = true
    authState.lastChecked = Date.now()
    
    console.log('Auth state initialized from localStorage')
  } else {
    // 清除无效的存储数据
    if (storedToken && isTokenExpired(storedToken)) {
      console.warn('Expired token detected, clearing session')
      clearAuthState()
    }
  }
  
  return authState
}

// 登录成功后的状态更新
export function setAuthState(userID, token) {
  authState.userID = userID
  authState.token = token
  authState.isAuthenticated = true
  authState.lastChecked = Date.now()
  
  window.localStorage.setItem('userID', userID)
  if (token) {
    window.localStorage.setItem('token', token)
  }
  
  console.log('User authenticated:', userID)
}

// 登出
export function clearAuthState() {
  authState.userID = null
  authState.token = null
  authState.isAuthenticated = false
  authState.lastChecked = null
  
  window.localStorage.removeItem('userID')
  window.localStorage.removeItem('token')
  
  console.log('User logged out')
}

// 验证当前 token 是否有效
export function validateAuthToken() {
  if (!authState.token) {
    return false
  }
  
  const isExpired = isTokenExpired(authState.token)
  
  if (isExpired) {
    clearAuthState()
    return false
  }
  
  return true
}

// 获取受保护的返回 getter
export function getAuthState() {
  return readonly(authState)
}

// 导出默认 store
export default {
  authState: readonly(authState),
  initializeAuth,
  setAuthState,
  clearAuthState,
  validateAuthToken,
  getAuthState
}
