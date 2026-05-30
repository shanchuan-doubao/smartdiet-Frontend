<template>
  <view class="user-info-page">
    <!-- 头像昵称区域 -->
    <view class="avatar-wrap">
      <image :src="userInfo.avatarUrl || defaultAvatar" mode="aspectFill" class="avatar"></image>
      <text class="nickname">{{ userInfo.nickName || '未设置昵称' }}</text>
    </view>

    <!-- BMI健康指数模块（身高体重均填写时显示） -->
    <view class="bmi-wrap" v-if="userInfo.height && userInfo.weight">
      <text class="bmi-title">BMI健康指数</text>
      <view class="bmi-content">
        <text class="bmi-value">{{ bmiValue.toFixed(1) }}</text>
        <text class="bmi-status" :style="{ color: bmiStatus.color }">{{ bmiStatus.text }}</text>
      </view>
      <text class="bmi-tips">{{ bmiTips }}</text>
    </view>

    <!-- 个人信息列表 -->
    <view class="info-list">
      <!-- 手机号码 -->
      <view class="info-item" @click="editInfo('phone')">
        <text class="info-label">手机号码</text>
        <text class="info-value">{{ userInfo.phone || '未绑定' }}</text>
        <uni-icons type="arrowright" size="20" color="#ccc"></uni-icons>
      </view>

      <!-- 性别 -->
      <view class="info-item" @click="editInfo('gender')">
        <text class="info-label">性别</text>
        <text class="info-value">{{ userInfo.gender === 1 ? '男' : userInfo.gender === 2 ? '女' : '未设置' }}</text>
        <uni-icons type="arrowright" size="20" color="#ccc"></uni-icons>
      </view>

      <!-- 生日 -->
      <view class="info-item" @click="editInfo('birthday')">
        <text class="info-label">生日</text>
        <text class="info-value">{{ userInfo.birthday || '未设置' }}</text>
        <uni-icons type="arrowright" size="20" color="#ccc"></uni-icons>
      </view>

      <!-- 常用地址 -->
      <view class="info-item" @click="editInfo('address')">
        <text class="info-label">常用地址</text>
        <text class="info-value">{{ userInfo.address || '未设置' }}</text>
        <uni-icons type="arrowright" size="20" color="#ccc"></uni-icons>
      </view>

      <!-- 身高 -->
      <view class="info-item" @click="editInfo('height')">
        <text class="info-label">身高</text>
        <text class="info-value">{{ userInfo.height ? userInfo.height + 'cm' : '未设置' }}</text>
        <uni-icons type="arrowright" size="20" color="#ccc"></uni-icons>
      </view>

      <!-- 体重 -->
      <view class="info-item" @click="editInfo('weight')">
        <text class="info-label">体重</text>
        <text class="info-value">{{ userInfo.weight ? userInfo.weight + 'kg' : '未设置' }}</text>
        <uni-icons type="arrowright" size="20" color="#ccc"></uni-icons>
      </view>

      <!-- 饮食习惯 -->
      <view class="info-item" @click="editInfo('diet')">
        <text class="info-label">饮食习惯</text>
        <text class="info-value">{{ userInfo.diet || '未设置' }}</text>
        <uni-icons type="arrowright" size="20" color="#ccc"></uni-icons>
      </view>
    </view>

   <!-- 退出登录按钮 -->
   <!-- <view class="logout-wrap">
      <button class="logout-btn" @click="handleLogout">退出登录</button>
    </view> -->
  </view>
</template>

<script>
import { get, put, post } from '@/api/request.js';

export default {
  data() {
    return {
      // 默认头像占位图
      defaultAvatar: 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42sKuL6V4b2f09JrVUa9eghAwwumExaqxK1tGT32UpGNgGm7X3qHia4B06icqicFicqic/640?wx_fmt=jpeg',
      // 用户信息对象，涵盖所有可编辑字段
      userInfo: {
        avatarUrl: '',
        nickName: '微信用户',
        phone: '',
        gender: 0,
        birthday: '',
        address: '',
        height: '',
        weight: '',
        diet: ''
      },
      // BMI 相关数据
      bmiValue: 0,
      bmiStatus: {
        text: '',
        color: ''
      },
      bmiTips: ''
    };
  },
  onLoad() {
    // 页面加载时获取用户信息
    this.loadUserInfo();
  },
  methods: {
    // 返回上一页（备用，当前页面注释了返回按钮UI）
    goBack() {
      uni.navigateBack();
    },

    // 根据身高体重计算BMI并更新状态与建议
    calculateBMI() {
      // 仅当身高和体重均存在时计算
      if (!this.userInfo.height || !this.userInfo.weight) return;

      const heightM = this.userInfo.height / 100;
      this.bmiValue = this.userInfo.weight / (heightM * heightM);

      // 根据BMI范围设置状态文本、颜色及建议
      if (this.bmiValue < 18.5) {
        this.bmiStatus = { text: '偏瘦', color: '#409EFF' };
        this.bmiTips = '建议增加营养摄入，搭配高蛋白饮食，适当运动增肌';
      } else if (this.bmiValue >= 18.5 && this.bmiValue < 24) {
        this.bmiStatus = { text: '正常', color: '#67C23A' };
        this.bmiTips = '恭喜！你的体重处于健康范围，保持当前饮食习惯即可';
      } else if (this.bmiValue >= 24 && this.bmiValue < 28) {
        this.bmiStatus = { text: '超重', color: '#E6A23C' };
        this.bmiTips = '建议控制热量摄入，低盐低糖饮食，增加有氧运动';
      } else {
        this.bmiStatus = { text: '肥胖', color: '#F56C6C' };
        this.bmiTips = '建议就医咨询专业饮食方案，严格控制饮食并规律运动';
      }
    },

    // 从后端加载用户完整信息
    async loadUserInfo() {
      try {
        uni.showLoading({ title: '加载中...' });
        const res = await get('/api/user/info');
        console.log('用户信息：', res);
        
        if (res.code === 200 && res.data) {
          // 合并后端数据，保证字段完整
          this.userInfo = { ...this.userInfo, ...res.data };
          // 加载完成后重新计算BMI
          this.calculateBMI();
        }
      } catch (err) {
        uni.showToast({ title: '加载失败', icon: 'none' });
        console.error('加载用户信息失败：', err);
      } finally {
        uni.hideLoading();
      }
    },

    // 统一入口：编辑各项信息
    editInfo(type) {
      let value, title, successMsg;

      switch (type) {
        case 'phone':
          title = '请输入您的手机号码';
          successMsg = '手机号绑定成功';
          uni.showModal({
            title,
            content: '',
            editable: true,
            success: (res) => {
              if (res.confirm && res.content) {
                value = res.content;
                this.saveUserInfo(type, value, successMsg);
              }
            }
          });
          break;

        case 'gender':
          successMsg = '性别设置成功';
          uni.showActionSheet({
            itemList: ['男', '女'],
            success: (res) => {
              value = res.tapIndex + 1; // 1:男, 2:女
              this.saveUserInfo(type, value, successMsg);
            }
          });
          break;

        case 'birthday':
          successMsg = '生日设置成功';
          // 调用 uni-app 提供的日期选择器（需根据实际平台调整，此处模拟标准用法）
          uni.showModal({
            title: '选择生日',
            content: '请使用原生日期选择器，此处为示例，实际开发建议使用 picker 组件。',
            editable: false,
            confirmText: '确定',
            success: () => {
              // 实际项目中应使用 picker 组件，为了功能完整，这里模拟一个提示。
              uni.showToast({ title: '请使用日期选择器组件', icon: 'none' });
            }
          });
          // 由于标准 uni.datePicker 在部分平台可能不存在，改用更通用的方式：让用户通过模态框输入 YYYY-MM-DD
          uni.showModal({
            title: '设置生日(如1980-2-4)',
            content: '',
            editable: true,
            success: (modalRes) => {
              if (modalRes.confirm && modalRes.content) {
                const dateRegex = /^\d{4}-\d{1,2}-\d{1,2}$/;
                if (!dateRegex.test(modalRes.content)) {
                  uni.showToast({ title: '格式错误，示例：1990-01-01', icon: 'none' });
                  return;
                }
                value = modalRes.content;
                this.saveUserInfo(type, value, successMsg);
              }
            }
          });
          break;

        case 'address':
          title = '请输入您的常用收货地址';
          successMsg = '地址设置成功';
          uni.showModal({
            title,
            content: '',
            editable: true,
            success: (res) => {
              if (res.confirm && res.content) {
                value = res.content;
                this.saveUserInfo(type, value, successMsg);
              }
            }
          });
          break;

        case 'height':
          title = '设置身高（单位cm)';
          successMsg = '身高设置成功';
          uni.showModal({
            title,
            content: '',
            editable: true,
            success: (res) => {
              if (res.confirm && res.content) {
                const height = Number(res.content);
                if (isNaN(height) || height < 50 || height > 250) {
                  uni.showToast({ title: '请输入有效身高(50-250cm)', icon: 'none' });
                  return;
                }
                value = height;
                this.saveUserInfo(type, value, successMsg);
              }
            }
          });
          break;

        case 'weight':
          title = '设置体重（单位：kg）';
          successMsg = '体重设置成功';
          uni.showModal({
            title,
            content: '',
            editable: true,
            success: (res) => {
              if (res.confirm && res.content) {
                const weight = Number(res.content);
                if (isNaN(weight) || weight < 2 || weight > 300) {
                  uni.showToast({ title: '请输入有效体重(2-300kg)', icon: 'none' });
                  return;
                }
                value = weight;
                this.saveUserInfo(type, value, successMsg);
              }
            }
          });
          break;

        case 'diet':
          successMsg = '饮食习惯设置成功';
          uni.showActionSheet({
            itemList: ['无特殊饮食', '素食主义', '低盐饮食', '低糖饮食', '高蛋白饮食'],
            success: (res) => {
              const dietOptions = ['无特殊饮食', '素食主义', '低盐饮食', '低糖饮食', '高蛋白饮食'];
              value = dietOptions[res.tapIndex];
              this.saveUserInfo(type, value, successMsg);
            }
          });
          break;
        
        default:
          break;
      }
    },

    // 保存用户信息到后端，并更新本地数据
    async saveUserInfo(type, value, successMsg) {
      if (value === undefined || value === null) return;

      try {
        uni.showLoading({ title: '保存中...' });
        // 调用后端接口更新指定字段
        const res = await put('/api/user/info', { [type]: value });
        console.log('更新结果：', res);
        
        if (res.code === 200) {
          // 更新本地 userInfo
          this.userInfo[type] = value;
          // 若更新的是身高或体重，重新计算BMI
          if (type === 'height' || type === 'weight') {
            this.calculateBMI();
          }
          uni.showToast({ title: successMsg, icon: 'success' });
        } else {
          uni.showToast({ title: res.message || '保存失败', icon: 'none' });
        }
      } catch (err) {
        uni.showToast({ title: '保存失败', icon: 'none' });
        console.error(`更新${type}失败：`, err);
      } finally {
        uni.hideLoading();
      }
    },

    // // 退出登录逻辑
    // async handleLogout() {
    //   uni.showModal({
    //     title: '提示',
    //     content: '确定退出登录吗？',
    //     success: async (modalRes) => {
    //       if (modalRes.confirm) {
    //         try {
    //           uni.showLoading({ title: '退出中...' });
    //           // 调用退出接口
    //           await post('/api/user/logout');
              
    //           // 清除本地存储的token及用户信息
    //           uni.removeStorageSync('token');
    //           uni.removeStorageSync('userInfo');
              
    //           // 重置页面数据
    //           this.userInfo = {
    //             avatarUrl: '',
    //             nickName: '微信用户',
    //             phone: '',
    //             gender: 0,
    //             birthday: '',
    //             address: '',
    //             height: '',
    //             weight: '',
    //             diet: ''
    //           };
    //           this.bmiValue = 0;
    //           this.bmiStatus = { text: '', color: '' };
    //           this.bmiTips = '';
              
    //           uni.showToast({ title: '已退出登录', icon: 'success' });
              
    //           // 延迟后返回上一页或跳转登录页
    //           setTimeout(() => {
    //             uni.navigateBack();
    //           }, 1500);
    //         } catch (err) {
    //           uni.showToast({ title: '退出失败', icon: 'none' });
    //           console.error('退出登录失败：', err);
    //         } finally {
    //           uni.hideLoading();
    //         }
    //       }
    //     }
    //   });
    // }
  }
};
</script>

<style lang="scss" scoped>
.user-info-page {
  min-height: 100vh;
  background-color: #f8fff8;
  padding: 20rpx;
}

/* 头像昵称区域 */
.avatar-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: #fff;
  border-radius: 20rpx;
  padding: 40rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 120, 0, 0.06);
}
.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  margin-bottom: 20rpx;
}
.nickname {
  font-size: 34rpx;
  color: #333;
  font-weight: 500;
}

/* BMI健康指数卡片 */
.bmi-wrap {
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 120, 0, 0.06);
}
.bmi-title {
  font-size: 30rpx;
  color: #333;
  font-weight: 500;
  margin-bottom: 20rpx;
  display: block;
}
.bmi-content {
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin-bottom: 16rpx;
}
.bmi-value {
  font-size: 40rpx;
  font-weight: bold;
  color: #5cb85c;
}
.bmi-status {
  font-size: 28rpx;
  font-weight: 500;
}
.bmi-tips {
  font-size: 26rpx;
  color: #999;
  line-height: 1.5;
}

/* 信息列表样式 */
.info-list {
  background: #fff;
  border-radius: 20rpx;
  padding: 0 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 120, 0, 0.06);
  margin-bottom: 40rpx;
}
.info-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 0;
  border-bottom: 1rpx solid #f5f5f5;

  &:last-child {
    border-bottom: none;
  }
}
.info-label {
  font-size: 30rpx;
  color: #333;
}
.info-value {
  font-size: 28rpx;
  color: #999;
  margin-right: 12rpx;
  flex: 1;
  text-align: right;
}

/* 退出登录按钮容器 */
.logout-wrap {
  padding: 20rpx 0;
}
.logout-btn {
  background-color: #fff;
  color: #e03e2d;
  border: none;
  border-radius: 16rpx;
  height: 88rpx;
  line-height: 88rpx;
  font-size: 32rpx;
  box-shadow: 0 2rpx 10rpx rgba(224, 62, 45, 0.08);
}
</style>