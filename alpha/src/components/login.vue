<template>
  <div class="login-container">
    <h1>登录</h1>
    
    <!-- 错误消息提示 -->
    <div v-if="error" class="error-message">
      {{ error }}
    </div>
    
    <form @submit.prevent="handleLogin">
      <div class="form-group">
        <label for="username">用户名</label>
        <input 
          id="username"
          type="text" 
          v-model="formData.username" 
          placeholder="请输入用户名"
          required
          autocomplete="username"
          :disabled="isLoading"
        />
      </div>
      
      <div class="form-group">
        <label for="password">密码</label>
        <input 
          id="password"
          type="password" 
          v-model="formData.password" 
          placeholder="请输入密码"
          required
          autocomplete="current-password"
          :disabled="isLoading"
        />
      </div>
      
      <button type="submit" :disabled="isLoading" class="login-btn">
        {{ isLoading ? '登录中...' : '登录' }}
      </button>
    </form>
    
    <p class="forgot-password">忘记密码？</p>
  </div>
</template>

<script>
import { reactive, ref } from 'vue'

export default {
  name: 'LoginView',
  setup() {
    const formData = reactive({
      username: '',
      password: ''
    })
    
    const isLoading = ref(false)
    const error = ref('')
    
    // 简单的输入验证
    function validateForm() {
      if (!formData.username.trim()) {
        error.value = '请输入用户名'
        return false
      }
      
      if (!formData.password) {
        error.value = '请输入密码'
        return false
      }
      
      if (formData.password.length < 6) {
        error.value = '密码长度不能少于 6 位'
        return false
      }
      
      return true
    }
    
    async function handleLogin() {
      error.value = ''
      
      // 表单验证
      if (!validateForm()) {
        return
      }
      
      isLoading.value = true
      
      try {
        // TODO: 替换为实际的 API 调用
        const response = await fetch('/api/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            username: formData.username,
            password: formData.password
          })
        })
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          throw new Error(errorData.message || `登录失败：${response.status}`)
        }
        
        const data = await response.json()
        
        // 存储认证信息
        window.localStorage.setItem('userID', data.userID)
        if (data.token) {
          window.localStorage.setItem('token', data.token)
        }
        
        // 登录成功后跳转
        // 添加 AbortController 支持请求取消
        console.log('Login successful, redirecting to home page...')
        window.location.href = '/main'
        
      } catch (err) {
        console.error('Login error:', err)
        error.value = err.message || '登录失败，请检查网络或联系管理员'
      } finally {
        isLoading.value = false
      }
    }
    
    return {
      formData,
      isLoading,
      error,
      handleLogin
    }
  }
}
</script>

<style scoped>
.login-container {
  max-width: 400px;
  margin: 50px auto;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

h1 {
  text-align: center;
  margin-bottom: 30px;
}

.form-group {
  margin-bottom: 20px;
}

label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
}

input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  box-sizing: border-box;
}

input:focus {
  outline: none;
  border-color: #42b983;
}

input:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}

.login-btn {
  width: 100%;
  padding: 12px;
  background-color: #42b983;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.login-btn:hover:not(:disabled) {
  background-color: #369970;
}

.login-btn:disabled {
  background-color: #a5d6c0;
  cursor: not-allowed;
}

.forgot-password {
  text-align: center;
  margin-top: 15px;
  font-size: 14px;
  color: #666;
}

/* 错误消息样式 */
.error-message {
  background-color: #fee;
  color: #c33;
  padding: 12px;
  border-radius: 4px;
  margin-bottom: 20px;
  border-left: 4px solid #c33;
}
</style>
