<template>
  <view class="mine-page">
    <!-- 顶部个人信息栏 -->
    <view class="user-info-wrap">
      <view class="avatar-name" @tap="showLoginModal = true">
        <image class="avatar" :src="userInfo.avatarUrl || defaultAvatar" mode="aspectFill"></image>
        <view class="name-text">
          <text class="nickname">{{ userInfo.nickName || '未登录' }}</text>
          <text class="tip" v-if="!userInfo.nickName">点击登录</text>
        </view>
      </view>
    </view>

    <!-- 蓝牙模块 -->
    <view class="bluetooth-wrap">
      <button class="bluetooth-btn primary" @click="initBlue">初始化蓝牙</button>
      <button class="bluetooth-btn primary" @click="startSearch" style="margin:10rpx 0">搜索设备</button>
      <button class="bluetooth-btn warn" @click="disconnect" v-if="connected">断开连接</button>

      <view class="device" v-for="item in devices" :key="item.deviceId" @click="connectDevice(item)">
        设备名：{{ item.name || '未知设备' }}
      </view>

      <view v-if="connected" class="status">✅ 已连接：{{ connectedName }}</view>

      <view v-if="connected">
        <input v-model="sendText" placeholder="输入要发送的内容" class="send-input" />
        <button @click="sendData" size="mini" class="send-btn">发送数据</button>
        <view class="receive-title">收到数据：</view>
        <view v-for="(item, index) in receiveList" :key="index" class="receive-item">{{ item }}</view>
      </view>
    </view>

    <!-- 功能菜单区 -->
    <view class="func-grid">
      <view class="func-item" @tap="goToOrderList">
        <image class="icon-img" src="../../../static/icon/order.png"></image>
        <text class="txt">订单列表</text>
      </view>
      <view class="func-item" @tap="goToCart">
        <image class="icon-img" src="../../../static/icon/cart.png"></image>
        <text class="txt">购物车</text>
      </view>
      <view class="func-item" @tap="goToInfo">
        <image class="icon-img" src="../../../static/icon/user.png"></image>
        <text class="txt">我的信息</text>
      </view>
      <view class="func-item" @tap="goToSetting">
        <image class="icon-img" src="../../../static/icon/setting.png"></image>
        <text class="txt">设置</text>
      </view>
    </view>

    <!-- 退出登录按钮 -->
    <view class="logout-btn-wrap" v-if="userInfo.nickName">
      <button class="logout-btn" @tap="handleLogout">退出登录</button>
    </view>

    <!-- 版权信息 -->
    <view class="copyright">
      <text>© 2026 农产品小程序</text>
    </view>
    
    <!-- 绿色主题登录弹窗 -->
    <view class="login-modal" v-if="showLoginModal" @tap="closeModal">
      <view class="modal-content" @tap.stop>
        <view class="modal-header">
          <view class="header-icon">
            <image class="logo-icon" src="/static/logo.png" mode="aspectFit"></image>
          </view>
          <text class="modal-title">欢迎登录</text>
          <text class="modal-subtitle">智慧膳食</text>
          <view class="modal-close" @tap="closeModal">✕</view>
        </view>
        
        <view class="modal-body">
          <!-- 用户名输入框 -->
          <view class="input-group">
            <view class="input-icon">
              <uni-icons type="person" size="20" color="#57b867"></uni-icons>
            </view>
            <input 
              class="input" 
              type="text" 
              placeholder="请输入用户名"
              v-model="loginForm.username"
              :maxlength="20"
            />
          </view>
          
          <!-- 密码输入框 -->
          <view class="input-group">
            <view class="input-icon">
              <uni-icons type="locked" size="20" color="#57b867"></uni-icons>
            </view>
            <input 
              class="input" 
              type="password" 
              placeholder="请输入密码"
              v-model="loginForm.password"
              :maxlength="20"
              @confirm="doLogin"
            />
          </view>
          
          <!-- 登录按钮 -->
          <button class="login-btn" @click="doLogin" :disabled="loginLoading">
            {{ loginLoading ? '登录中...' : '登 录' }}
          </button>
          
          <!-- 测试账号快捷填充 -->
          <view class="test-accounts">
            <text class="test-tip">账号：</text>
            <text class="test-account" @click="fillTestAccount('zhangsan', '123456')">zhangsan</text>
            <text class="test-account" @click="fillTestAccount('test', '123456')">test</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { login, getUserInfo, logout } from '@/api/user.js';

export default {
  data() {
    return {
      userInfo: {
        nickName: '',
        avatarUrl: ''
      },
      isLogin: false,
      defaultAvatar: 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42sKuL6V4b2f09JrVUa9eghAwwumExaqxK1tGT32UpGNgGm7X3qHia4B06icqicFicqic/640?wx_fmt=jpeg',
      // 登录弹窗相关
      showLoginModal: false,
      loginForm: {
        username: '',
        password: ''
      },
      loginLoading: false,
      // 蓝牙数据
      devices: [],
      connected: false,
      connectedName: '',
      receiveData: '',
      sendText: '',
      deviceId: '',
      serviceId: '',
      writeId: '',
      readId: '',
      receiveList: [],
      // 新增：粘包处理缓存区
      bufferCache: ''
    };
  },
  onShow() {
    this.checkLoginStatus();
  },
  methods: {
    // 检查登录状态
    async checkLoginStatus() {
      const token = uni.getStorageSync('token');
      if (token) {
        this.isLogin = true;
        const userInfo = uni.getStorageSync('userInfo');
        if (userInfo) {
          this.userInfo = userInfo;
        } else {
          await this.loadUserInfo();
        }
      } else {
        this.isLogin = false;
        this.userInfo = {
          nickName: '',
          avatarUrl: this.defaultAvatar
        };
      }
    },
    
    // 加载用户信息
    async loadUserInfo() {
      try {
        const res = await getUserInfo();
        console.log('用户信息：', res);
        
        if (res.code === 200 && res.data) {
          this.userInfo = res.data;
          uni.setStorageSync('userInfo', res.data);
        }
      } catch (err) {
        console.error('获取用户信息失败:', err);
      }
    },
    
    // 关闭弹窗
    closeModal() {
      this.showLoginModal = false;
      this.loginForm = { username: '', password: '' };
    },
    
    // 填充测试账号
    fillTestAccount(username, password) {
      this.loginForm.username = username;
      this.loginForm.password = password;
    },
    
    // 执行登录
   async doLogin() {
     const { username, password } = this.loginForm;
     
     if (!username || !username.trim()) {
       uni.showToast({ title: '请输入用户名', icon: 'none' });
       return;
     }
     if (!password) {
       uni.showToast({ title: '请输入密码', icon: 'none' });
       return;
     }
     
     this.loginLoading = true;
     
     try {
       const res = await login(username, password);
       console.log('登录响应:', res);
       
       if (res.code === 200 && res.data) {
         // ✅ 保存 token
         if (res.data.token) {
           uni.setStorageSync('token', res.data.token);
           console.log('token已保存');
         }
         
         // ✅ 保存用户信息
         const userData = res.data.userInfo;
         uni.setStorageSync('userInfo', userData);
         console.log('用户信息已保存:', userData);
         
         // ✅ 更新页面显示的用户信息
         this.userInfo = userData;
         this.isLogin = true;
         
         // ✅ 关闭弹窗
         this.showLoginModal = false;
         this.loginForm = { username: '', password: '' };
         
         uni.showToast({ title: '登录成功', icon: 'success' });
         
         // ✅ 可选：重新加载用户信息确保最新
         // await this.loadUserInfo();
         
       } else {
         uni.showToast({ title: res.message || '登录失败', icon: 'none' });
       }
     } catch (error) {
       console.error('登录异常:', error);
       uni.showToast({ title: '登录失败，请检查网络', icon: 'none' });
     } finally {
       this.loginLoading = false;
     }
   },
   
    // 退出登录
    async handleLogout() {
      uni.showModal({
        title: '提示',
        content: '确定退出登录吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
              uni.showLoading({ title: '退出中...' });
              await logout();
              
              // 清除本地存储
              uni.removeStorageSync('token');
              uni.removeStorageSync('userInfo');
              
              // 重置用户信息
              this.userInfo = { nickName: '', avatarUrl: this.defaultAvatar };
              this.isLogin = false;
              
              uni.showToast({ title: '已退出登录', icon: 'success' });
            } catch (err) {
              console.error('退出登录失败:', err);
              uni.showToast({ title: '退出失败', icon: 'none' });
            } finally {
              uni.hideLoading();
            }
          }
        }
      });
    },
    
    // 跳转到订单列表
    goToOrderList() {
      if (!this.isLogin) {
        this.showLoginModal = true;
        return;
      }
      uni.navigateTo({
        url: '/subpackages/mine/orderList/orderList'
      });
    },
    
    // 跳转到购物车
    goToCart() {
      if (!this.isLogin) {
        this.showLoginModal = true;
        return;
      }
      uni.navigateTo({
        url: '/subpackages/mine/cart/cart'
      });
    },
    
    // 跳转到个人信息
    goToInfo() {
      if (!this.isLogin) {
        this.showLoginModal = true;
        return;
      }
      uni.navigateTo({
        url: '/subpackages/mine/userInfo/userInfo'
      });
    },
    
    // 跳转到设置
    goToSetting() {
      if (!this.isLogin) {
        this.showLoginModal = true;
        return;
      }
      uni.navigateTo({
        url: '/subpackages/mine/setting/setting'
      });
    },

    // ====================== 蓝牙方法 ======================
    initBlue() {
      uni.openBluetoothAdapter({
        success: () => uni.showToast({ title: '初始化成功' }),
        fail: () => uni.showModal({ title: '提示', content: '请打开手机蓝牙和位置', showCancel: false })
      })
    },
    startSearch() {
      this.devices = []
      uni.startBluetoothDevicesDiscovery({
        allowDuplicatesKey: false,
        success: () => uni.showToast({ title: '搜索中...', icon: 'loading' }),
        fail: () => uni.showToast({ title: '搜索失败', icon: 'none' })
      })
      this.onFindDevice()
    },
    onFindDevice() {
      uni.onBluetoothDeviceFound(res => {
        res.devices.forEach(device => {
          if (device.name && device.name.trim() !== '' && !this.devices.find(i => i.deviceId === device.deviceId)) {
            this.devices.push(device)
          }
        })
      })
    },
    connectDevice(device) {
      if (this.connected) {
        this.disconnect()
      }
      this.deviceId = device.deviceId
      this.connectedName = device.name
      uni.stopBluetoothDevicesDiscovery()

      uni.createBLEConnection({
        deviceId: this.deviceId,
        success: () => {
          this.connected = true
          uni.showToast({ title: '连接成功' })
		  //延时500ms,待设备稳定
		  setTimeout(() =>{
			  this.getDeviceServices()
		  },500)
          
        },
        fail: (err) => {
          console.log("连接失败", err)
          uni.showToast({ title: '连接失败', icon: 'none' })
        }
      })
    },
    async getDeviceServices() {
      try {
        const { services } = await uni.getBLEDeviceServices({ deviceId: this.deviceId })
        console.log('所有服务列表：', services)
    
        for (let service of services) {
          const { characteristics } = await uni.getBLEDeviceCharacteristics({
            deviceId: this.deviceId,
            serviceId: service.uuid
          })
          console.log(`服务 ${service.uuid} 的特征值：`, characteristics)
    
          const notifyChar = characteristics.find(c => c.properties.notify === true)
          const writeChar = characteristics.find(c => c.properties.write === true || c.properties.writeWithoutResponse === true)
    
          if (notifyChar && writeChar) {
            this.serviceId = service.uuid
            this.writeId = writeChar.uuid
            this.readId = notifyChar.uuid
            console.log('✅ 找到可用服务/特征值')
            break
          }
        }
    
        if (!this.readId) {
          uni.showModal({ title: '提示', content: '未找到支持通知的特征值', showCancel: false })
          return
        }
    
        this.startNotify()
      } catch (err) {
        console.error('获取服务/特征值失败', err)
        uni.showToast({ title: '初始化失败', icon: 'none' })
      }
    },
    startNotify() {
      if (!this.readId) return
      uni.notifyBLECharacteristicValueChange({
        deviceId: this.deviceId,
        serviceId: this.serviceId,
        characteristicId: this.readId,
        state: true,
        success: () => this.onReceiveData()
      })
    },
    onReceiveData() {
      uni.onBLECharacteristicValueChange(res => {
        try {
          // 1. 把收到的字节转成字符串
          const chunk = String.fromCharCode(...new Uint8Array(res.value));
          console.log("✅ 收到原始分片数据：", chunk);

          // 2. 把分片数据追加到缓存区
          this.bufferCache += chunk;

          // 3. 按换行符分割完整行（硬件每帧数据末尾加 \n 作为分隔符）
          const lines = this.bufferCache.split('\n');
          
          // 4. 缓存区最后一行是不完整的，留到下次拼接
          this.bufferCache = lines.pop() || '';

          // 5. 遍历所有完整行，处理展示和解析
          lines.forEach(line => {
            const trimLine = line.trim();
            if (!trimLine) return; // 跳过空行

            // 5.1 完整行加入展示列表
            this.receiveList.push(trimLine);
            // 限制列表长度，避免内存溢出
            if (this.receiveList.length > 100) {
              this.receiveList.shift();
            }

            // 5.2 核心解析逻辑（匹配完整行，不会再被截断）
            const heartRateMatch = trimLine.match(/Heart Rate[：:]\s*(\d+)/);
            const spo2Match = trimLine.match(/SPO2[：:]\s*(\d+)/);
            const humidityMatch = trimLine.match(/humidity[：:]\s*(\d+)%/);
            const temperatureMatch = trimLine.match(/temperature[：:]\s*(\d+)/);
			const stepMatch = trimLine.match(/AutoSend:\s*Step\s*:?\s*(\d+)/);

            let bluetoothData = {};

            if (heartRateMatch && heartRateMatch[1]) {
              bluetoothData.heartRate = Number(heartRateMatch[1]);
            }
            if (spo2Match && spo2Match[1]) {
              bluetoothData.oxygen = Number(spo2Match[1]);
            }
            if (humidityMatch && humidityMatch[1]) {
              bluetoothData.humidity = Number(humidityMatch[1]);
            }
            if (temperatureMatch && temperatureMatch[1]) {
              bluetoothData.temperature = Number(temperatureMatch[1]);
            }
			if (stepMatch && stepMatch[1]) {
			  bluetoothData.step = Number(stepMatch[1]);
			}
			

            // 解析到数据就发送全局事件
            if (Object.keys(bluetoothData).length > 0) {
              console.log(" 解析后的完整蓝牙数据：", bluetoothData);
              uni.$emit('bluetoothDataUpdate', bluetoothData);
            }
          });

        } catch (e) {
          console.error("数据解析异常：", e);
        }
      });
    },
    sendData() {
      if (!this.connected || !this.sendText || !this.serviceId || !this.writeId) return
      const buffer = new ArrayBuffer(this.sendText.length)
      const dataView = new DataView(buffer)
      for (let i = 0; i < this.sendText.length; i++) {
        dataView.setUint8(i, this.sendText.charCodeAt(i))
      }
      uni.writeBLECharacteristicValue({
        deviceId: this.deviceId,
        serviceId: this.serviceId,
        characteristicId: this.writeId,
        value: buffer,
        success: () => uni.showToast({ title: '发送成功' }),
        fail: (err) => console.log("发送失败", err)
      })
    },
    disconnect() {
      uni.closeBLEConnection({
        deviceId: this.deviceId,
        success: () => {
          this.connected = false
          this.serviceId = ''
          this.writeId = ''
          this.readId = ''
          this.bufferCache = '' // 断开时清空缓存
          this.receiveList = []
          uni.showToast({ title: '已断开' })
        }
      })
    },
    ab2hex(buffer) {
      return Array.prototype.map.call(new Uint8Array(buffer), x => ('00' + x.toString(16)).slice(-2)).join('')
    }
  },
  
  onUnload() {
    uni.closeBluetoothAdapter()
  }
}
</script>

<style lang="scss" scoped>
.mine-page {
  background-color: #f5f5f5;
  min-height: 100vh;
}

.user-info-wrap {
  background: #D6F0C5;
  padding: 40rpx 30rpx;
  display: flex;
  align-items: center;
}

.avatar-name {
  display: flex;
  align-items: center;
  cursor: pointer;

  .avatar {
    width: 120rpx;
    height: 120rpx;
    border-radius: 50%;
    margin-right: 30rpx;
  }

  .name-text {
    .nickname {
      font-size: 36rpx;
      color: #333;
      font-weight: 600;
      display: block;
    }
    .tip {
      font-size: 26rpx;
      color: #666;
      margin-top: 8rpx;
    }
  }
}

/* 蓝牙样式 */
.bluetooth-wrap {
  margin: 30rpx;
  padding: 20rpx;
  background: #fff;
  border-radius: 16rpx;
}
.bluetooth-btn {
  width: 100%;
  height: 80rpx;
  line-height: 80rpx;
  border-radius: 12rpx;
  font-size: 32rpx;
  color: #fff;
  border: none;
}
.bluetooth-btn.primary {
  background-color: #4CAF50;
}
.bluetooth-btn.warn {
  background-color: #f44336;
}
.device {
  padding: 20rpx;
  border-bottom: 1rpx solid #eee;
  margin: 10rpx 0;
  font-size: 30rpx;
  color: #333;
}
.status {
  color: #4CAF50;
  margin: 10rpx 0;
  font-size: 32rpx;
}
.send-input {
  border: 1px solid #ccc;
  padding: 10rpx;
  margin: 10rpx 0;
  border-radius: 8rpx;
  font-size: 28rpx;
}
.send-btn {
  background-color: #4CAF50;
  color: #fff;
  border: none;
  border-radius: 8rpx;
  font-size: 28rpx;
  padding: 10rpx 20rpx;
}
.receive-title {
  margin: 15rpx 0 5rpx;
  font-size: 30rpx;
  color: #333;
}
.receive-item {
  font-size: 28rpx;
  color: #666;
  margin: 5rpx 0;
}

.func-grid {
  margin: 30rpx;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  background: transparent;
  padding: 0;
}

.func-item {
  width: 48%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 35rpx 0;
  margin-bottom: 20rpx;
  background: #D6F0C5;
  border-radius: 16rpx;
  cursor: pointer;

  .txt {
    margin-top: 15rpx;
    font-size: 30rpx;
    color: #333;
    font-weight: 500;
  }
}

.icon-img {
  width: 50rpx;
  height: 50rpx;
  object-fit: contain;
}

.logout-btn-wrap {
  padding: 0 30rpx;
  margin-top: 40rpx;
}

.logout-btn {
  width: 100%;
  height: 80rpx;
  line-height: 80rpx;
  background: #fff;
  color: #333333;
  font-size: 30rpx;
  border-radius: 40rpx;
  border: 1rpx solid #D6F0C5;
  cursor: pointer;
}

.copyright {
  text-align: center;
  margin-top: 60rpx;
  font-size: 24rpx;
  color: #999;
}

/* 绿色主题登录弹窗样式 */
.login-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.modal-content {
  width: 85%;
  max-width: 600rpx;
  background: #fff;
  border-radius: 32rpx;
  overflow: hidden;
  box-shadow: 0 20rpx 40rpx rgba(0, 0, 0, 0.2);
}

.modal-header {
  background: linear-gradient(135deg, #57b867 0%, #3d8b40 100%);
  padding: 50rpx 30rpx 40rpx;
  text-align: center;
  position: relative;
  
  .header-icon {
    width: 80rpx;
    height: 80rpx;
    margin: 0 auto 20rpx;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    
    .logo-icon {
      width: 50rpx;
      height: 50rpx;
    }
  }
  
  .modal-title {
    font-size: 36rpx;
    font-weight: bold;
    color: #fff;
    display: block;
    margin-bottom: 8rpx;
  }
  
  .modal-subtitle {
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.8);
    display: block;
  }
  
  .modal-close {
    position: absolute;
    top: 20rpx;
    right: 20rpx;
    width: 50rpx;
    height: 50rpx;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28rpx;
    color: #fff;
    cursor: pointer;
    
    &:active {
      background: rgba(255, 255, 255, 0.3);
    }
  }
}

.modal-body {
  padding: 40rpx 30rpx 50rpx;
}

.input-group {
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 50rpx;
  margin-bottom: 30rpx;
  padding: 0 30rpx;
  border: 1px solid #e0e0e0;
  transition: all 0.3s;
  
  &:focus-within {
    border-color: #57b867;
    box-shadow: 0 0 0 2rpx rgba(87, 184, 103, 0.2);
  }
  
  .input-icon {
    margin-right: 20rpx;
  }
  
  .input {
    flex: 1;
    height: 90rpx;
    font-size: 28rpx;
    color: #333;
    
    &::placeholder {
      color: #ccc;
    }
  }
}

.login-btn {
  background: linear-gradient(135deg, #57b867 0%, #3d8b40 100%);
  color: #fff;
  border: none;
  border-radius: 50rpx;
  height: 90rpx;
  line-height: 90rpx;
  font-size: 32rpx;
  font-weight: 500;
  margin-top: 20rpx;
  box-shadow: 0 8rpx 16rpx rgba(87, 184, 103, 0.3);
  
  &[disabled] {
    opacity: 0.6;
    box-shadow: none;
  }
  
  &:active {
    transform: scale(0.98);
  }
}

.test-accounts {
  margin-top: 30rpx;
  text-align: center;
  
  .test-tip {
    font-size: 24rpx;
    color: #999;
  }
  
  .test-account {
    font-size: 24rpx;
    color: #57b867;
    margin-left: 20rpx;
    padding: 10rpx 20rpx;
    background: #e8f5e8;
    border-radius: 30rpx;
    display: inline-block;
    cursor: pointer;
    
    &:active {
      background: #d0ecd0;
    }
  }
}
</style>