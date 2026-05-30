<template>
  <view class="add-review">
    <view class="order-info">
      <text class="title">订单评价</text>
      <text class="order-id">订单号：{{orderId}}</text>
    </view>

    <view class="review-form">
      <!-- 评分 -->
      <view class="form-item">
        <text class="label">评分</text>
        <view class="rating">
          <text 
            v-for="i in 5" 
            :key="i" 
            class="star" 
            :class="{active: rating >= i}"
            @click="rating = i"
          >★</text>
        </view>
      </view>

      <!-- 评价内容 -->
      <view class="form-item">
        <text class="label">评价内容</text>
        <textarea 
          v-model="content" 
          placeholder="请填写您的评价..." 
          maxlength="200"
          class="textarea"
        />
        <text class="count">{{content.length}}/200</text>
      </view>

      <!-- 提交按钮 -->
      <button class="submit-btn" :disabled="submitting" @click="submitReview">
        {{submitting ? '提交中...' : '提交评价'}}
      </button>
    </view>
  </view>
</template>

<script>
import { checkReviewed, addReview } from '@/api/order.js';

export default {
  data() {
    return {
      orderId: '',
      rating: 5,
      content: '',
      submitting: false,
      alreadyReviewed: false
    };
  },
  
  onLoad(options) {
    if (options.orderId) {
      this.orderId = options.orderId;
      this.checkIfReviewed();
    }
  },
  
  methods: {
    async checkIfReviewed() {
      try {
        const res = await checkReviewed(this.orderId);
        if (res.code === 200 && res.data === true) {
          this.alreadyReviewed = true;
          uni.showModal({
            title: '提示',
            content: '该订单已经评价过了，不能重复评价',
            showCancel: false,
            success: () => {
              uni.navigateBack();
            }
          });
        }
      } catch (err) {
        console.error('检查评价状态失败：', err);
      }
    },
    
    async submitReview() {
      if (this.alreadyReviewed) {
        uni.showToast({
          title: '该订单已评价过',
          icon: 'none'
        });
        return;
      }
      
      if (!this.content.trim()) {
        uni.showToast({
          title: '请填写评价内容',
          icon: 'none'
        });
        return;
      }
      
      this.submitting = true;
      
      try {
        const res = await addReview({
          orderId: this.orderId,
          rating: this.rating,
          content: this.content
        });
        
        if (res.code === 200) {
          uni.showToast({
            title: '评价成功',
            icon: 'success'
          });
          
          setTimeout(() => {
            uni.navigateBack();
          }, 1500);
        } else {
          throw new Error(res.message || '评价失败');
        }
      } catch (err) {
        console.error('评价失败：', err);
        uni.showToast({
          title: err.message || '评价失败，请稍后重试',
          icon: 'none'
        });
      } finally {
        this.submitting = false;
      }
    }
  }
};
</script>

<style scoped>
.add-review {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 30rpx;
}

.order-info {
  background: #fff;
  padding: 30rpx;
  border-radius: 16rpx;
  margin-bottom: 30rpx;
}

.title {
  font-size: 32rpx;
  font-weight: bold;
  display: block;
  margin-bottom: 10rpx;
}

.order-id {
  font-size: 26rpx;
  color: #999;
}

.review-form {
  background: #fff;
  padding: 30rpx;
  border-radius: 16rpx;
}

.form-item {
  margin-bottom: 40rpx;
}

.label {
  font-size: 28rpx;
  font-weight: bold;
  display: block;
  margin-bottom: 20rpx;
}

.rating {
  display: flex;
  gap: 20rpx;
}

.star {
  font-size: 48rpx;
  color: #ddd;
}

.star.active {
  color: #ff9800;
}

.textarea {
  width: 100%;
  height: 200rpx;
  border: 1rpx solid #eee;
  border-radius: 12rpx;
  padding: 20rpx;
  font-size: 28rpx;
  box-sizing: border-box;
}

.count {
  text-align: right;
  font-size: 24rpx;
  color: #999;
  margin-top: 10rpx;
}

.submit-btn {
  background: linear-gradient(135deg, #5cb85c, #4cae4c);
  color: #fff;
  border-radius: 40rpx;
  margin-top: 40rpx;
}

.submit-btn[disabled] {
  opacity: 0.6;
}
</style>