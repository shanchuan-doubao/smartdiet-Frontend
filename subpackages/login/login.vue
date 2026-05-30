<template>
  <view class="login-container">
    <view class="login-card">
      <view class="logo-area">
        <image class="logo" src="/static/logo.png" mode="aspectFit"></image>
        <text class="app-name">农产品商城</text>
        <text class="app-slogan">新鲜 · 健康 · 有机</text>
      </view>
      
      <view class="form-area">
        <view class="input-group">
          <view class="input-icon">
            <uni-icons type="person" size="20" color="#999"></uni-icons>
          </view>
          <input 
            v-model="username" 
            type="text"
            placeholder="请输入用户名"
            class="input"
            name="username"
            id="username"
          />
        </view>
        
        <view class="input-group">
          <view class="input-icon">
            <uni-icons type="locked" size="20" color="#999"></uni-icons>
          </view>
          <input 
            v-model="password" 
            type="password"
            placeholder="请输入密码"
            class="input"
            name="password"
            id="password"
          />
        </view>
        
        <button class="login-btn" @click="handleLogin" :disabled="loading">
          {{ loading ? '登录中...' : '登录' }}
        </button>
        
        <view class="test-accounts">
          <text class="tips">账号：</text>
          <text class="test-account" @click="fillAccount('admin', '123456')">admin/123456</text>
          <text class="test-account" @click="fillAccount('test', '123456')">test/123456</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { login } from '@/api/user.js';

export default {
  data() {
    return {
      username: '',
      password: '',
      loading: false
    };
  },
  onLoad() {
    const token = uni.getStorageSync('token');
    if (token) {
      uni.navigateBack();
    }
  },
  methods: {
    fillAccount(username, password) {
      this.username = username;
      this.password = password;
    },
    
    async handleLogin() {
      if (!this.username || !this.username.trim()) {
        uni.showToast({ title: '请输入用户名', icon: 'none' });
        return;
      }
      if (!this.password) {
        uni.showToast({ title: '请输入密码', icon: 'none' });
        return;
      }
      
      this.loading = true;
      
      try {
        const res = await login(this.username, this.password);
        console.log('登录响应:', res);
        
        if (res.code === 200 && res.data) {
          if (res.data.token) {
            uni.setStorageSync('token', res.data.token);
          }
          
          const userData = res.data.userInfo;
          uni.setStorageSync('userInfo', userData);
          
          uni.showToast({ title: '登录成功', icon: 'success' });
          
          setTimeout(() => {
            uni.navigateBack();
          }, 1500);
        } else {
          uni.showToast({ title: res.message || '登录失败', icon: 'none' });
        }
      } catch (error) {
        console.error('登录异常:', error);
        uni.showToast({ title: '登录失败，请检查网络', icon: 'none' });
      } finally {
        this.loading = false;
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
}

.login-card {
  background: white;
  border-radius: 40rpx;
  padding: 60rpx 40rpx;
  width: 100%;
  max-width: 600rpx;
  box-shadow: 0 20rpx 40rpx rgba(0,0,0,0.1);
}

.logo-area {
  text-align: center;
  margin-bottom: 60rpx;
  
  .logo {
    width: 120rpx;
    height: 120rpx;
    margin-bottom: 20rpx;
  }
  
  .app-name {
    display: block;
    font-size: 36rpx;
    font-weight: bold;
    color: #333;
  }
  
  .app-slogan {
    display: block;
    font-size: 24rpx;
    color: #999;
    margin-top: 10rpx;
  }
}

.input-group {
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 50rpx;
  margin-bottom: 30rpx;
  padding: 0 30rpx;
  
  .input-icon {
    margin-right: 20rpx;
  }
  
  .input {
    flex: 1;
    height: 90rpx;
    font-size: 28rpx;
  }
}

.login-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 50rpx;
  height: 90rpx;
  line-height: 90rpx;
  font-size: 32rpx;
  margin-top: 40rpx;
  
  &[disabled] {
    opacity: 0.6;
  }
}

.test-accounts {
  margin-top: 30rpx;
  text-align: center;
  
  .tips {
    font-size: 24rpx;
    color: #999;
  }
  
  .test-account {
    font-size: 24rpx;
    color: #667eea;
    margin-left: 20rpx;
    padding: 10rpx 20rpx;
    background: #f0f0f0;
    border-radius: 30rpx;
  }
}
</style>