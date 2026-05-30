<template>
  <view class="setting-page" :class="{ 'dark-mode': darkModeSwitch }">
    <!-- 设置列表 -->
    <view class="setting-list">
      <!-- 加载中 -->
      <view v-if="loading" class="loading-tip">
        <text>加载中...</text>
      </view>

      <!-- 通用设置 -->
      <block v-else>
        <view class="setting-group">
          <text class="group-title">通用设置</text>

          <view class="setting-item">
            <text class="item-label">消息通知</text>
            <uni-switch :checked="notifySwitch" @change="switchNotify" :color="switchColor"></uni-switch>
          </view>

          <view class="setting-item">
            <text class="item-label">深色模式</text>
            <uni-switch :checked="darkModeSwitch" @change="switchDarkMode" :color="switchColor"></uni-switch>
          </view>

          <view class="setting-item">
            <text class="item-label">清除缓存</text>
            <text class="cache-size">{{cacheSize}}</text>
            <button class="clear-btn" :class="{ 'dark-btn': darkModeSwitch }" @click="clearCache">清除</button>
          </view>
        </view>

        <!-- 关于我们 -->
        <view class="setting-group" style="margin-top: 20rpx;">
          <text class="group-title">关于我们</text>

          <view class="setting-item" @click="goToAbout">
            <text class="item-label">版本信息</text>
            <text class="version">v1.0.0</text>
            <uni-icons type="arrowright" size="20" :color="iconColor"></uni-icons>
          </view>

          <view class="setting-item" @click="goToHelp">
            <text class="item-label">帮助中心</text>
            <uni-icons type="arrowright" size="20" :color="iconColor"></uni-icons>
          </view>

          <view class="setting-item" @click="goToPrivacy">
            <text class="item-label">隐私政策</text>
            <uni-icons type="arrowright" size="20" :color="iconColor"></uni-icons>
          </view>
        </view>
      </block>
    </view>
  </view>
</template>

<script>
import { get, put, post } from '@/api/request.js';

export default {
  data() {
    return {
      notifySwitch: true,
      darkModeSwitch: false,
      cacheSize: '2.5MB',
      loading: false
    };
  },
  computed: {
    // 动态切换开关颜色
    switchColor() {
      return this.darkModeSwitch ? '#4caf50' : '#5cb85c';
    },
    // 动态箭头图标颜色
    iconColor() {
      return this.darkModeSwitch ? '#888' : '#ccc';
    }
  },
  onLoad() {
    // 初始化深色模式（从系统或本地存储读取）
    this.initDarkMode();
    this.fetchUserSettings();
    this.getCacheSize();
  },
  methods: {
    // 初始化深色模式
    initDarkMode() {
      // 1. 优先从本地存储获取用户设置
      const savedDarkMode = uni.getStorageSync('darkMode');
      if (savedDarkMode !== '') {
        this.darkModeSwitch = savedDarkMode;
      } else {
        // 2. 如果本地没有，尝试获取系统主题
        const systemInfo = uni.getSystemInfoSync();
        if (systemInfo.theme === 'dark') {
          this.darkModeSwitch = true;
        }
      }
      
      // 应用深色模式到页面和全局
      this.applyDarkMode(this.darkModeSwitch);
    },

    // 应用深色模式（设置页面样式 + 全局状态）
    applyDarkMode(isDark) {
      // 设置页面根元素类名（已在 template 中绑定 :class）
      // 同时设置页面背景色（动态样式）
      const pageStyle = isDark ? '#1a1a1a' : '#f8fff8';
      uni.setPageStyle({
        style: {
          backgroundColor: pageStyle
        }
      });
      
      // 触发全局事件，通知其他页面切换深色模式（如果有需要）
      uni.$emit('darkModeChange', isDark);
    },

    async fetchUserSettings() {
      this.loading = true;
      try {
        const res = await get('/api/user/settings');
        console.log('用户设置：', res);
        
        if (res.code === 200 && res.data) {
          this.notifySwitch = res.data.notifySwitch ?? true;
          // 注意：深色模式优先使用本地存储，但需要和后端同步
          if (res.data.darkModeSwitch !== undefined && !uni.getStorageSync('darkMode')) {
            this.darkModeSwitch = res.data.darkModeSwitch;
            this.applyDarkMode(this.darkModeSwitch);
          }
        }
      } catch (err) {
        uni.showToast({ title: '加载设置失败', icon: 'none' });
        console.error('获取用户设置失败：', err);
      } finally {
        this.loading = false;
      }
    },

    async getCacheSize() {
      try {
        const res = await get('/api/system/cache/size');
        if (res.code === 200 && res.data) {
          this.cacheSize = res.data.size || '2.5MB';
        }
      } catch (err) {
        console.error('获取缓存大小失败：', err);
      }
    },

    async switchNotify(e) {
      const newValue = e.value;
      try {
        uni.showLoading({ title: '保存中...' });
        await put('/api/user/settings/notify', { notifySwitch: newValue });
        this.notifySwitch = newValue;
        uni.showToast({ 
          title: newValue ? '已开启消息通知' : '已关闭消息通知', 
          icon: 'none' 
        });
      } catch (err) {
        uni.showToast({ title: '保存失败', icon: 'none' });
        console.error('更新消息通知设置失败：', err);
        this.notifySwitch = !newValue;
      } finally {
        uni.hideLoading();
      }
    },

    async switchDarkMode(e) {
      const newValue = e.value;
      
      try {
        uni.showLoading({ title: '应用主题中...' });
        
        // 1. 立即更新 UI 状态（响应速度优先）
        this.darkModeSwitch = newValue;
        this.applyDarkMode(newValue);
        
        // 2. 保存到本地存储（离线可用）
        uni.setStorageSync('darkMode', newValue);
        
        // 3. 同步到后端（异步，不阻塞 UI）
        try {
          await put('/api/user/settings/darkmode', { darkModeSwitch: newValue });
        } catch (err) {
          console.error('同步深色模式到后端失败：', err);
          // 不影响用户体验，仅记录错误
        }
        
        // 4. 显示提示
        uni.showToast({ 
          title: newValue ? '深色模式已开启' : '浅色模式已开启', 
          icon: 'none',
          duration: 1500
        });
        
      } catch (err) {
        // 如果本地应用失败，回滚状态
        this.darkModeSwitch = !newValue;
        this.applyDarkMode(!newValue);
        uni.showToast({ title: '切换失败', icon: 'none' });
        console.error('切换深色模式失败：', err);
      } finally {
        uni.hideLoading();
      }
    },

    async clearCache() {
      uni.showModal({
        title: '提示',
        content: '确定清除所有缓存吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
              uni.showLoading({ title: '清除中...' });
              await post('/api/system/cache/clear');
              this.cacheSize = '0B';
              uni.showToast({ title: '缓存已清除', icon: 'success' });
            } catch (err) {
              uni.showToast({ title: '清除失败', icon: 'none' });
              console.error('清除缓存失败：', err);
              // 即使失败也显示0B，让用户知道尝试清除过了
              this.cacheSize = '0B';
            } finally {
              uni.hideLoading();
            }
          }
        }
      });
    },

    goToAbout() {
      uni.showModal({
        title: '版本信息',
        content: '农产品小程序 v1.0.0\n© 2026 版权所有',
        showCancel: false
      });
    },

    // 帮助中心 - 优化版，包含降级处理
    async goToHelp() {
      try {
        // 先尝试获取帮助内容
        uni.showLoading({ title: '加载中...' });
        const res = await get('/api/system/help');
        
        if (res.code === 200 && res.data && res.data.content) {
          // 获取到内容后，尝试跳转到帮助页面
          this.navigateToHelpPage(res.data.content);
        } else {
          // 接口返回但没有内容，使用默认内容
          this.showHelpInModal('帮助中心正在建设中，如有问题请联系客服：400-123-4567');
        }
      } catch (err) {
        console.error('获取帮助中心内容失败：', err);
        // 接口调用失败，使用降级方案
        this.showHelpInModal('帮助中心正在建设中，如有问题请联系客服：400-123-4567');
      } finally {
        uni.hideLoading();
      }
    },

    // 导航到帮助页面（带降级）
    navigateToHelpPage(content) {
      // 检查页面是否存在
      const pages = getCurrentPages();
      const helpPageExists = this.checkPageExists('pages/help/help');
      
      if (helpPageExists) {
        // 页面存在，正常跳转
        uni.navigateTo({
          url: `/pages/help/help?content=${encodeURIComponent(content)}`,
          fail: (err) => {
            console.error('跳转失败：', err);
            // 跳转失败，使用模态框展示
            this.showHelpInModal(content);
          }
        });
      } else {
        // 页面不存在，使用模态框展示
        this.showHelpInModal(content);
      }
    },

    // 在模态框中显示帮助内容
    showHelpInModal(content) {
      // 如果内容过长，进行截断
      const maxLength = 500;
      const displayContent = content.length > maxLength 
        ? content.substring(0, maxLength) + '...' 
        : content;
      
      uni.showModal({
        title: '帮助中心',
        content: displayContent,
        showCancel: false,
        confirmText: '我知道了'
      });
    },

    // 隐私政策 - 优化版，包含降级处理
    async goToPrivacy() {
      try {
        // 先尝试获取隐私政策内容
        uni.showLoading({ title: '加载中...' });
        const res = await get('/api/system/privacy');
        
        if (res.code === 200 && res.data && res.data.content) {
          // 获取到内容后，尝试跳转到隐私政策页面
          this.navigateToPrivacyPage(res.data.content);
        } else {
          // 接口返回但没有内容，使用默认内容
          this.showPrivacyInModal('隐私政策内容正在建设中，我们承诺严格保护用户的个人信息安全。如有疑问请联系我们。');
        }
      } catch (err) {
        console.error('获取隐私政策内容失败：', err);
        // 接口调用失败，使用降级方案
        this.showPrivacyInModal('隐私政策内容正在建设中，我们承诺严格保护用户的个人信息安全。如有疑问请联系我们。');
      } finally {
        uni.hideLoading();
      }
    },

    // 导航到隐私政策页面（带降级）
    navigateToPrivacyPage(content) {
      // 检查页面是否存在
      const privacyPageExists = this.checkPageExists('pages/privacy/privacy');
      
      if (privacyPageExists) {
        // 页面存在，正常跳转
        uni.navigateTo({
          url: `/pages/privacy/privacy?content=${encodeURIComponent(content)}`,
          fail: (err) => {
            console.error('跳转失败：', err);
            // 跳转失败，使用模态框展示
            this.showPrivacyInModal(content);
          }
        });
      } else {
        // 页面不存在，使用模态框展示
        this.showPrivacyInModal(content);
      }
    },

    // 在模态框中显示隐私政策内容
    showPrivacyInModal(content) {
      // 如果内容过长，进行截断
      const maxLength = 500;
      const displayContent = content.length > maxLength 
        ? content.substring(0, maxLength) + '...\n\n（完整内容请查看后续版本）' 
        : content;
      
      uni.showModal({
        title: '隐私政策',
        content: displayContent,
        showCancel: false,
        confirmText: '我知道了'
      });
    },

    // 检查页面是否存在（简单检查方法）
    checkPageExists(pagePath) {
      try {
        // 方法1：尝试获取页面实例（只能在已加载的页面中检查）
        const pages = getCurrentPages();
        const exists = pages.some(page => {
          const route = page.route || '';
          return route === pagePath;
        });
        
        // 如果当前已打开该页面，返回true
        if (exists) return true;
        
        // 方法2：通过uni的API无法直接检查，所以返回false
        // 实际项目中，可以在app.json中配置pages数组，通过编译时检查
        // 这里简单返回false，使用降级方案
        return false;
      } catch (err) {
        console.error('检查页面失败：', err);
        return false;
      }
    },

    // 可选：创建一个简单的帮助页面（如果页面不存在）
    createSimpleHelpPage() {
      // 这是一个辅助方法，提示开发者创建页面
      console.warn('请创建 pages/help/help.vue 和 pages/privacy/privacy.vue 页面文件');
      console.warn('或者使用 uni-app 的页面配置在 pages.json 中添加这些页面');
    }
  }
};
</script>

<style lang="scss" scoped>
.setting-page {
  min-height: 100vh;
  background-color: #f8fff8;
  padding: 20rpx;
  transition: background-color 0.3s ease;
  
  /* 深色模式样式 */
  &.dark-mode {
    background-color: #1a1a1a;
    
    .setting-group {
      background: #2c2c2c;
      box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.3);
    }
    
    .group-title {
      color: #aaa;
    }
    
    .setting-item {
      border-bottom-color: #3a3a3a;
    }
    
    .item-label {
      color: #e0e0e0;
    }
    
    .cache-size {
      color: #888;
    }
    
    .version {
      color: #888;
    }
    
    .clear-btn {
      background: #4caf50;
      color: #fff;
      
      &.dark-btn {
        background: #2e7d32;
      }
    }
    
    .loading-tip text {
      color: #888;
    }
  }
}

/* 加载 */
.loading-tip {
  text-align: center;
  padding: 80rpx 0;
  font-size: 29rpx;
  color: #999;
}

/* 设置组 */
.setting-group {
  background: #fff;
  border-radius: 20rpx;
  padding: 20rpx 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 120, 0, 0.06);
  margin-bottom: 20rpx;
  transition: all 0.3s ease;
}

.group-title {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 24rpx;
  display: block;
  transition: color 0.3s ease;
}

/* 设置项 */
.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 0;
  border-bottom: 1rpx solid #f2f2f2;
  transition: border-color 0.3s ease;

  &:last-child {
    border-bottom: none;
  }
}

.item-label {
  font-size: 30rpx;
  color: #333;
  transition: color 0.3s ease;
}

/* 清除缓存行 */
.cache-size {
  font-size: 28rpx;
  color: #999;
  margin-right: 16rpx;
  transition: color 0.3s ease;
}
.clear-btn {
  border: none;
  background: #5cb85c;
  color: #fff;
  font-size: 26rpx;
  padding: 10rpx 20rpx;
  border-radius: 10rpx;
  transition: all 0.3s ease;
  
  &:active {
    transform: scale(0.96);
    opacity: 0.8;
  }
}

/* 版本号 */
.version {
  font-size: 28rpx;
  color: #999;
  margin-right: 12rpx;
  transition: color 0.3s ease;
}
</style>