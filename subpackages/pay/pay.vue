<template>
  <view class="pay-page">
    <view class="back-btn" @click="goBack">返回</view>
    <view class="pay-info">
      <text class="title">订单支付</text>
      <text class="order-id">订单号：{{ orderId }}</text>
      <!-- 仅保留立即支付按钮，不修改样式 -->
      <button class="pay-btn" @click="handleWechatPay">立即支付</button>
    </view>
  </view>
</template>

<script>
// 引入你的 request 工具类（根据实际路径修改）
import { post } from '@/api/request.js';

export default {
  data() {
    return {
      orderId: ''
    }
  },
  onLoad(options) {
    // 接收上一页传递的订单ID
    this.orderId = options.orderId || '';
    console.log('订单ID：', this.orderId);
  },
  methods: {
    // 返回上一页
    goBack() {
      uni.navigateBack();
    },
    // 微信支付核心逻辑（真实对接版）
    async handleWechatPay() {
      // 1. 校验订单ID是否存在
      if (!this.orderId) {
        uni.showToast({ title: '订单号不能为空', icon: 'none' });
        return;
      }

      uni.showLoading({ title: '正在发起支付...' });

      try {
        // 2. 调用后端接口，获取微信支付所需参数
        // ✅ 注意：这里调用的是 /api/pay/wechat，加上 BASE_URL 后变成 http://localhost:8080/api/pay/wechat
        const payRes = await post('/api/pay/wechat', {
          orderId: this.orderId
        });

        console.log('支付参数返回：', payRes);

        // 3. 检查后端返回的支付参数是否正常
        if (payRes.code !== 200 || !payRes.data) {
          throw new Error(payRes.message || '获取支付参数失败');
        }

        const payParams = payRes.data;

        // 4. 调起微信支付（uni-app 内置 API）
        await new Promise((resolve, reject) => {
          uni.requestPayment({
            provider: 'wxpay',
            timeStamp: payParams.timeStamp,
            nonceStr: payParams.nonceStr,
            package: payParams.package,
            signType: payParams.signType || 'MD5',
            paySign: payParams.paySign,
            success: (res) => {
              console.log('支付成功回调：', res);
              resolve(res);
            },
            fail: (err) => {
              console.error('支付失败回调：', err);
              reject(err);
            }
          });
        });

        // 5. 支付成功处理
        uni.hideLoading();
        uni.showToast({
          title: '支付成功',
          icon: 'success',
          duration: 1500
        });

        // 6. 延迟跳转到订单列表页
        setTimeout(() => {
          uni.redirectTo({ url: '/subpackages/mine/orderList/orderList' });
        }, 1500);

      } catch (err) {
        // 7. 支付失败/异常处理
        uni.hideLoading();
        console.error('微信支付失败：', err);
        
        if (err.errMsg && err.errMsg.includes('cancel')) {
          uni.showToast({ title: '您取消了支付', icon: 'none' });
        } else {
          uni.showToast({
            title: err.message || '支付失败，请重试',
            icon: 'none'
          });
        }
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.pay-page {
  padding: 40rpx;
}
.back-btn {
  padding: 20rpx;
  background: #f5f5f5;
  display: inline-block;
  border-radius: 10rpx;
}
.pay-info {
  margin-top: 100rpx;
  text-align: center;
}
.title {
  font-size: 40rpx;
  font-weight: bold;
}
.order-id {
  display: block;
  margin: 40rpx 0;
  font-size: 28rpx;
  color: #666;
}
.pay-btn {
  background: #e03e2d;
  color: #fff;
  padding: 30rpx 80rpx;
  border-radius: 50rpx;
}
</style>