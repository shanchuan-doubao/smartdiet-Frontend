<template>
  <view class="cart-page">
    <!-- 购物车列表 -->
    <view class="cart-list">
      <!-- 加载中 -->
      <view v-if="loading" class="loading-tip">
        <view class="loading-spinner"></view>
        <text>加载中...</text>
      </view>
      
      <!-- 空购物车 -->
      <view v-else-if="cartList.length === 0" class="empty-cart">
        <image src="/static/empty-cart.png" class="empty-icon" mode="aspectFit"></image>
        <text class="empty-text">购物车空空如也~</text>
        <button class="go-shop-btn" @click="goToShop">去逛逛</button>
      </view>

      <!-- 购物车商品 -->
      <view v-else class="cart-item" v-for="(item, index) in cartList" :key="item.id">
        <view class="checkbox-wrap" @click="toggleCheck(index)">
          <uni-icons 
            :type="item.checked ? 'checkbox-filled' : 'checkbox'" 
            :size="24" 
            :color="item.checked ? '#57b867' : '#ccc'">
          </uni-icons>
        </view>

        <image :src="item.pic || '/static/goods/default.jpg'" mode="aspectFill" class="goods-pic" @error="handleImageError(index)">
        </image>

        <view class="goods-info">
          <text class="goods-title">{{ item.title }}</text>
          <view class="price-stock">
            <text class="goods-price">￥{{ item.price }}</text>
            <text class="goods-stock" v-if="item.stock">库存: {{ item.stock }}件</text>
          </view>
          <view class="count-wrap">
            <button @click="updateCount(index, -1)" class="count-btn" :disabled="item.updating">-</button>
            <text class="count-num">{{ item.count }}</text>
            <button @click="updateCount(index, 1)" class="count-btn" :disabled="item.updating">+</button>
          </view>
        </view>

        <view class="del-btn" @click="delItem(index)">
          <uni-icons type="trash" size="24" color="#ff6b6b"></uni-icons>
        </view>
      </view>
    </view>

    <!-- 底部结算 -->
    <view class="cart-footer" v-if="!loading && cartList.length > 0">
      <view class="all-check" @click="checkAll">
        <uni-icons 
          :type="isAllChecked ? 'checkbox-filled' : 'checkbox'" 
          :size="24" 
          :color="isAllChecked ? '#57b867' : '#ccc'">
        </uni-icons>
        <text class="all-text">全选</text>
      </view>

      <view class="total-price">
        <text class="total-text">合计：</text>
        <text class="total-num">￥{{ totalPrice.toFixed(2) }}</text>
      </view>

      <button class="pay-btn" @click="goToPay" :disabled="selectedCount === 0 || paying">
        结算({{ selectedCount }})
      </button>
    </view>
  </view>
</template>

<script>
import { getCartList, updateCartCount, deleteCartItem } from '@/api/cart.js';

export default {
  data() {
    return {
      cartList: [],
      isAllChecked: false,
      totalPrice: 0,
      loading: false,
      paying: false
    };
  },
  computed: {
    selectedCount() {
      return this.cartList
        .filter(item => item.checked)
        .reduce((sum, item) => sum + item.count, 0);
    }
  },
  onShow() {
    this.loadCartData();
    uni.$on('updateCartCount', () => {
      this.loadCartData();
    });
  },
  onHide() {
    uni.$off('updateCartCount');
  },
  methods: {
    async loadCartData() {
      const token = uni.getStorageSync('token');
      if (!token) {
        this.cartList = [];
        this.loading = false;
        uni.showToast({ title: '请先登录', icon: 'none' });
        return;
      }
      
      this.loading = true;
      try {
        const res = await getCartList();
        console.log('购物车数据：', res);
        
        if (res.code === 200 && res.data) {
          const cartData = Array.isArray(res.data) ? res.data : res.data.list || [];
          this.cartList = cartData.map(item => ({
            id: item.id,
            goodsId: item.goodsId,
            pic: item.pic || '/static/goods/default.jpg',
            title: item.title || '商品',
            price: item.price || 0,
            count: item.count || 1,
            stock: item.stock || 999,
            checked: true,
            updating: false,
            imageError: false
          }));
          this.saveLocalCartData();
        } else {
          this.loadLocalCartData();
        }
        
        this.calcTotalPrice();
        this.checkIsAllChecked();
      } catch (err) {
        console.error('获取购物车失败：', err);
        this.loadLocalCartData();
      } finally {
        this.loading = false;
      }
    },
    
    loadLocalCartData() {
      const localCart = uni.getStorageSync('cartList') || [];
      this.cartList = localCart.map(item => ({
        ...item,
        checked: item.selected !== undefined ? item.selected : true,
        updating: false,
        imageError: false
      }));
      this.calcTotalPrice();
      this.checkIsAllChecked();
    },
    
    saveLocalCartData() {
      const cartData = this.cartList.map(item => ({
        id: item.id,
        goodsId: item.goodsId,
        title: item.title,
        pic: item.pic,
        price: item.price,
        count: item.count,
        stock: item.stock,
        selected: item.checked
      }));
      uni.setStorageSync('cartList', cartData);
    },
    
    handleImageError(index) {
      this.$set(this.cartList[index], 'imageError', true);
      this.$set(this.cartList[index], 'pic', '/static/goods/default.jpg');
    },
    
    goToShop() {
      uni.switchTab({ url: '/pages/tabbar/agriculture/agriculture' });
    },
    
    toggleCheck(index) {
      this.cartList[index].checked = !this.cartList[index].checked;
      this.calcTotalPrice();
      this.checkIsAllChecked();
      this.saveLocalCartData();
    },
    
    async updateCount(index, delta) {
      const item = this.cartList[index];
      const newCount = item.count + delta;
      
      if (newCount < 1) {
        uni.showToast({ title: '数量不能少于1', icon: 'none' });
        return;
      }
      
      if (item.stock && newCount > item.stock) {
        uni.showToast({ title: `库存不足，最多购买${item.stock}件`, icon: 'none' });
        return;
      }
      
      this.$set(this.cartList[index], 'updating', true);
      
      try {
        uni.showLoading({ title: '更新中...' });
        const res = await updateCartCount(item.id, newCount);
        
        if (res.code === 200) {
          this.cartList[index].count = newCount;
          this.calcTotalPrice();
          this.saveLocalCartData();
          uni.showToast({ title: '更新成功', icon: 'success' });
        } else {
          throw new Error(res.message);
        }
      } catch (err) {
        console.error('更新数量失败：', err);
        uni.showToast({ title: err.message || '更新失败，请重试', icon: 'none' });
      } finally {
        this.$set(this.cartList[index], 'updating', false);
        uni.hideLoading();
      }
    },
    
    async delItem(index) {
      const item = this.cartList[index];
      uni.showModal({
        title: '提示',
        content: '确定删除该商品吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
              uni.showLoading({ title: '删除中...' });
              const apiRes = await deleteCartItem(item.id);
              
              if (apiRes.code === 200) {
                this.cartList.splice(index, 1);
                this.calcTotalPrice();
                this.checkIsAllChecked();
                this.saveLocalCartData();
                uni.showToast({ title: '已删除', icon: 'success' });
              } else {
                throw new Error(apiRes.message);
              }
            } catch (err) {
              console.error('删除商品失败：', err);
              uni.showToast({ title: err.message || '删除失败，请重试', icon: 'none' });
            } finally {
              uni.hideLoading();
            }
          }
        }
      });
    },
    
    checkAll() {
      this.isAllChecked = !this.isAllChecked;
      this.cartList.forEach(item => {
        item.checked = this.isAllChecked;
      });
      this.calcTotalPrice();
      this.saveLocalCartData();
    },
    
    calcTotalPrice() {
      let total = 0;
      this.cartList.forEach(item => {
        if (item.checked) {
          total += item.price * item.count;
        }
      });
      this.totalPrice = total;
    },
    
    checkIsAllChecked() {
      if (this.cartList.length === 0) {
        this.isAllChecked = false;
        return;
      }
      this.isAllChecked = this.cartList.every(item => item.checked);
    },
    
async goToPay() {
  if (this.selectedCount === 0) {
    uni.showToast({ title: '请选择要结算的商品', icon: 'none' });
    return;
  }
  
  const selectedItems = this.cartList.filter(item => item.checked);
  
  // 验证库存
  for (let item of selectedItems) {
    if (item.stock && item.count > item.stock) {
      uni.showToast({ 
        title: `${item.title} 库存不足，仅剩${item.stock}件`, 
        icon: 'none',
        duration: 2000
      });
      return;
    }
  }
  
  if (this.paying) return;
  this.paying = true;
  
  try {
    uni.showLoading({ title: '准备订单...', mask: true });
    
    // 关键：同时保存 id 和 goodsId
    const orderData = {
      items: selectedItems.map(item => ({
        id: item.id,           // 购物车记录ID
        goodsId: item.goodsId, // 商品ID（重要！）
        title: item.title,
        pic: item.pic,
        price: item.price,
        count: item.count
      })),
      totalAmount: this.totalPrice,
      createTime: new Date().toLocaleString(),
      orderNo: this.generateTempOrderNo()
    };
    
    console.log('订单数据已保存:', orderData);
    uni.setStorageSync('orderConfirmData', orderData);
    
    uni.showToast({ title: '准备就绪', icon: 'success', duration: 800 });
    
    setTimeout(() => {
      uni.navigateTo({
        url: '/subpackages/mine/orderConfirm/orderConfirm'
      });
    }, 500);
    
  } catch (err) {
    console.error('结算失败：', err);
    uni.showToast({ title: '结算失败，请重试', icon: 'none' });
  } finally {
    uni.hideLoading();
    this.paying = false;
  }
},

// 生成临时订单号
generateTempOrderNo() {
  const now = new Date();
  const timestamp = now.getFullYear().toString() +
    (now.getMonth() + 1).toString().padStart(2, '0') +
    now.getDate().toString().padStart(2, '0') +
    now.getHours().toString().padStart(2, '0') +
    now.getMinutes().toString().padStart(2, '0') +
    now.getSeconds().toString().padStart(2, '0') +
    Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `TMP${timestamp}`;
},
    refreshCart() {
      this.loadCartData();
    }
  }
};
</script>

<style lang="scss" scoped>
.cart-page {
  min-height: 100vh;
  background-color: #f8f8f8;
  padding: 20rpx;
  padding-bottom: 140rpx;
}

.loading-tip {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 0;
  color: #999;
  
  .loading-spinner {
    width: 60rpx;
    height: 60rpx;
    border: 4rpx solid #f3f3f3;
    border-top: 4rpx solid #57b867;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 20rpx;
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
}

.empty-cart {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 150rpx 0;
  
  .empty-icon {
    width: 200rpx;
    height: 200rpx;
    margin-bottom: 40rpx;
    opacity: 0.6;
  }
  
  .empty-text {
    font-size: 28rpx;
    color: #999;
    margin-bottom: 50rpx;
  }
  
  .go-shop-btn {
    background: linear-gradient(135deg, #57b867 0%, #3d8b40 100%);
    color: white;
    border: none;
    border-radius: 50rpx;
    padding: 20rpx 60rpx;
    font-size: 28rpx;
    
    &:active {
      transform: scale(0.98);
    }
  }
}

.cart-item {
  display: flex;
  align-items: center;
  background-color: white;
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
  
  &:active {
    transform: scale(0.98);
  }
}

.checkbox-wrap {
  margin-right: 20rpx;
  padding: 10rpx;
}

.goods-pic {
  width: 140rpx;
  height: 140rpx;
  border-radius: 15rpx;
  margin-right: 20rpx;
  background-color: #f5f5f5;
}

.goods-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  
  .goods-title {
    font-size: 28rpx;
    color: #333;
    line-height: 1.4;
    font-weight: 500;
  }
  
  .price-stock {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    
    .goods-price {
      font-size: 32rpx;
      color: #e03e2d;
      font-weight: bold;
    }
    
    .goods-stock {
      font-size: 22rpx;
      color: #999;
    }
  }
  
  .count-wrap {
    display: flex;
    align-items: center;
    gap: 20rpx;
    
    .count-btn {
      width: 56rpx;
      height: 56rpx;
      border: 1rpx solid #e0e0e0;
      border-radius: 50%;
      background-color: white;
      font-size: 32rpx;
      color: #666;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      
      &[disabled] {
        opacity: 0.5;
      }
      
      &:active {
        background-color: #f5f5f5;
      }
    }
    
    .count-num {
      font-size: 28rpx;
      color: #333;
      min-width: 50rpx;
      text-align: center;
    }
  }
}

.del-btn {
  margin-left: 20rpx;
  padding: 15rpx;
  
  &:active {
    transform: scale(0.9);
  }
}

.cart-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: white;
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  padding: 20rpx 30rpx;
  min-height: 100rpx;
  
  .all-check {
    display: flex;
    align-items: center;
    gap: 12rpx;
    flex: 1;
    
    .all-text {
      font-size: 28rpx;
      color: #333;
    }
  }
  
  .total-price {
    flex: 2;
    text-align: right;
    
    .total-text {
      font-size: 28rpx;
      color: #666;
    }
    
    .total-num {
      font-size: 36rpx;
      color: #e03e2d;
      font-weight: bold;
      margin-left: 8rpx;
    }
  }
  
  .pay-btn {
    background: linear-gradient(135deg, #57b867 0%, #3d8b40 100%);
    color: white;
    border: none;
    border-radius: 50rpx;
    padding: 20rpx 50rpx;
    font-size: 28rpx;
    margin-left: 20rpx;
    min-width: 160rpx;
    
    &[disabled] {
      opacity: 0.5;
    }
    
    &:active {
      transform: scale(0.98);
    }
  }
}
</style>