<template>
  <view class="goods-detail">
    <!-- 新增：返回按钮 -->
    <view class="back-btn-wrap" @click="goBack">
      <uni-icons type="back" size="24" color="#fff"></uni-icons>
    </view>

    <!-- 商品主图 -->
    <image :src="detail.img || detail.pic" mode="widthFix" class="main-pic" />

    <!-- 商品信息 -->
    <view class="goods-info">
      <text class="title">{{ detail.title || '商品加载中...' }}</text>
      <text class="desc">{{ detail.description || detail.desc || '暂无描述' }}</text>
      <view class="price-tag">
        <text class="price">￥{{ detail.price || '0.00' }}</text>
      </view>
      <text class="sales">已售 {{ detail.sales || 0 }} 人付款</text>
      
      <!-- 显示产地和保质期 -->
      <view class="extra-info" v-if="detail.origin">
        <text class="origin"> 产地：{{ detail.origin }}</text>
        <text class="shelf-life" v-if="detail.shelf_life">⏰ 保质期：{{ detail.shelf_life }}</text>
      </view>
    </view>

    <!-- 购买数量 -->
    <view class="count-wrap">
      <text class="label">购买数量：</text>
      <button @tap="decreaseCount" class="btn">-</button>
      <text class="num">{{ count }}</text>
      <button @tap="increaseCount" class="btn">+</button>
    </view>

    <!-- 底部操作按钮 -->
    <view class="buy-footer">
      <button class="cart-btn" @tap="addToCart">加入购物车</button>
      <button class="buy-btn" @tap="handleBuy">立即购买</button>
    </view>
  </view>
</template>

<script>
import { getAgricultureDetail } from '@/api/agriculture.js';
import { post } from '@/api/request.js';

export default {
  data() {
    return {
      detail: {
        id: null,
        title: '',
        price: 0,
        img: '',
        origin: '',
        shelf_life: '',
        category: '',
        stock: 0,
        description: ''
      },
      count: 1,
    };
  },
  onLoad(options) {
    const goodsId = Number(options.id);
    console.log('商品详情页参数：', options, '商品ID：', goodsId);
    
    // 校验ID是否有效
    if (isNaN(goodsId) || goodsId <= 0) {
      uni.showToast({ title: '无效的商品ID', icon: 'none' });
      setTimeout(() => {
        this.goBack();
      }, 1500);
      return;
    }

    // 调用接口获取商品详情
    this.getGoodsData(goodsId);
  },
  methods: {
    goBack() {
      const pages = getCurrentPages();
      if (pages.length > 1) {
        uni.navigateBack();
      } else {
        uni.switchTab({
          url: '/pages/tabbar/agriculture/agriculture'
        });
      }
    },

    // 减少数量
    decreaseCount() {
      if (this.count > 1) {
        this.count--;
      } else {
        uni.showToast({ title: '至少购买1件', icon: 'none' });
      }
    },

    // 增加数量
    increaseCount() {
      if (this.detail.stock && this.count >= this.detail.stock) {
        uni.showToast({ title: `库存不足，仅剩${this.detail.stock}件`, icon: 'none' });
        return;
      }
      this.count++;
    },

    // 获取商品详情
    async getGoodsData(id) {
      uni.showLoading({ title: '加载商品详情...' });
      try {
        const res = await getAgricultureDetail(id);
        console.log('商品详情接口返回：', res);
        
        if (res.code === 200 && res.data) {
          this.detail = res.data;
          console.log('商品详情加载成功：', this.detail);
        } else {
          throw new Error('接口返回数据格式错误');
        }
      } catch (err) {
        console.error('加载商品详情失败：', err);
        uni.showToast({ title: '加载失败，使用本地数据', icon: 'none' });
        this.useLocalData(id);
      } finally {
        uni.hideLoading();
      }
    },
    
    // 本地数据兜底
    useLocalData(id) {
      const localGoodsMap = {
        4: { id: 4, title: '有机西芹', price: 59.9, img: '/static/goods/g1.jpg', origin: '山东寿光', shelf_life: '7天', category: 'veg', stock: 100, description: '有机认证，无农药残留，当日采摘，新鲜脆嫩' },
        5: { id: 5, title: '有机生菜', price: 39.9, img: '/static/goods/g2.jpg', origin: '山东寿光', shelf_life: '5天', category: 'veg', stock: 80, description: '新鲜脆嫩，无农药残留，有机种植，健康美味' },
        6: { id: 6, title: '红富士苹果', price: 29.9, img: '/static/goods/g3.jpg', origin: '山东烟台', shelf_life: '15天', category: 'fruit', stock: 200, description: '烟台特产，脆甜多汁，果香浓郁，产地直供' },
        7: { id: 7, title: '章丘大葱', price: 15.9, img: '/static/goods/g4.jpg', origin: '山东章丘', shelf_life: '10天', category: 'veg', stock: 150, description: '章丘特产，葱白长而直，辛辣味浓，品质优良' },
        8: { id: 8, title: '烟台樱桃', price: 89.9, img: '/static/goods/g5.jpg', origin: '山东烟台', shelf_life: '3天', category: 'fruit', stock: 50, description: '烟台特产，果肉饱满，甜美多汁，有"北方春果第一枝"美誉' },
      };
      
      this.detail = localGoodsMap[id] || {
        id: id,
        title: '商品不存在',
        price: 0,
        img: '/static/goods/default.jpg',
        description: '抱歉，未找到该商品信息',
        stock: 0
      };
      
      console.log('使用本地数据：', this.detail);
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

    // 获取当前时间
    getCurrentTime() {
      const now = new Date();
      return `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    },

    // 立即购买
   handleBuy() {
     if (!this.detail.id || this.detail.price === 0) {
       uni.showToast({ title: '商品信息未加载完成', icon: 'none' });
       return;
     }
     
     // 检查库存
     if (this.detail.stock && this.count > this.detail.stock) {
       uni.showToast({ title: `库存不足，仅剩${this.detail.stock}件`, icon: 'none' });
       return;
     }
     
     // 检查登录状态
     const token = uni.getStorageSync('token');
     if (!token) {
       uni.showModal({
         title: '提示',
         content: '请先登录',
         success: (res) => {
           if (res.confirm) {
             uni.$emit('showLoginModal');
           }
         }
       });
       return;
     }
     
     // 构建订单数据（只保存到本地，不创建订单）
     const orderData = {
       items: [
         {
           id: this.detail.id,
           goodsId: this.detail.id,
           title: this.detail.title,
           price: this.detail.price,
           count: this.count,
           pic: this.detail.img || this.detail.pic
         }
       ],
       totalAmount: (this.detail.price * this.count).toFixed(2),
       createTime: this.getCurrentTime(),
       orderNo: this.generateTempOrderNo(),
       fromType: 'buyNow'
     };
     
     // 存储到本地
     uni.setStorageSync('orderConfirmData', orderData);
     console.log('保存订单数据到本地:', orderData);
     
     // 跳转到订单确认页（让用户确认地址）
     uni.navigateTo({
       url: '/subpackages/mine/orderConfirm/orderConfirm'
     });
   },

    // 加入购物车
    async addToCart() {
      if (!this.detail.id || this.detail.price === 0) {
        uni.showToast({ title: '商品信息未加载完成', icon: 'none' });
        return;
      }

      // 检查库存
      if (this.detail.stock && this.count > this.detail.stock) {
        uni.showToast({ title: `库存不足，仅剩${this.detail.stock}件`, icon: 'none' });
        return;
      }

      // 检查登录状态
      const token = uni.getStorageSync('token');
      if (!token) {
        uni.showModal({
          title: '提示',
          content: '请先登录',
          success: (res) => {
            if (res.confirm) {
              uni.$emit('showLoginModal');
            }
          }
        });
        return;
      }

      try {
        uni.showLoading({ title: '加入中...' });
        
        // 调用加入购物车接口
        const res = await post('/api/cart/add', {
          goodsId: this.detail.id,
          count: this.count,
          title: this.detail.title,
          pic: this.detail.img || this.detail.pic,
          price: this.detail.price,
          stock: this.detail.stock
        });
        
        uni.hideLoading();
        
        if (res.code === 200) {
          uni.showToast({
            title: `成功加入${this.count}件`,
            icon: 'success',
            duration: 1500
          });
          
          // 触发购物车数量更新事件
          uni.$emit('updateCartCount');
        } else {
          // 接口失败时使用本地存储
          this.addToCartLocal();
        }
      } catch (err) {
        console.error('加入购物车失败：', err);
        uni.hideLoading();
        // 接口失败时使用本地存储
        this.addToCartLocal();
      }
    },

    // 本地存储购物车
    addToCartLocal() {
      // 读取本地购物车
      let cartList = uni.getStorageSync('cartList') || [];
      console.log('当前购物车数据：', cartList);
      
      // 检查是否已存在该商品
      const existIndex = cartList.findIndex(item => item.id === this.detail.id);
      
      if (existIndex !== -1) {
        // 存在则数量累加
        const newCount = cartList[existIndex].count + this.count;
        if (this.detail.stock && newCount > this.detail.stock) {
          uni.showToast({ title: `库存不足，最多购买${this.detail.stock}件`, icon: 'none' });
          return;
        }
        cartList[existIndex].count = newCount;
        console.log('更新商品数量：', cartList[existIndex]);
      } else {
        // 不存在则新增
        const newItem = {
          id: this.detail.id,
          goodsId: this.detail.id,
          title: this.detail.title,
          pic: this.detail.img || this.detail.pic,
          price: this.detail.price,
          count: this.count,
          stock: this.detail.stock,
          selected: true,
          addTime: Date.now()
        };
        cartList.push(newItem);
        console.log('新增商品到购物车：', newItem);
      }
      
      // 保存到本地
      uni.setStorageSync('cartList', cartList);
      console.log('保存后的购物车：', uni.getStorageSync('cartList'));
      
      uni.showToast({
        title: `成功加入${this.count}件`,
        icon: 'success',
        duration: 1500
      });
      
      // 触发购物车数量更新
      uni.$emit('updateCartCount');
    }
  }
};
</script>

<style lang="scss" scoped>
.goods-detail {
  background-color: #f5f5f5;
  min-height: 100vh;
  padding-bottom: 120rpx;
}

.back-btn-wrap {
  position: fixed;
  top: 30rpx;
  left: 30rpx;
  z-index: 999;
  width: 60rpx;
  height: 60rpx;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.main-pic {
  width: 100%;
  height: auto;
  background: #f8f8f8;
  border-bottom: 1rpx solid #eee;
}

.goods-info {
  background: #fff;
  padding: 30rpx;
  margin-bottom: 20rpx;

  .title {
    font-size: 36rpx;
    color: #333;
    font-weight: 600;
    display: block;
  }

  .desc {
    font-size: 26rpx;
    color: #666;
    margin-top: 15rpx;
    display: block;
  }

  .price-tag {
    margin-top: 20rpx;

    .price {
      color: #e03e2d;
      font-size: 40rpx;
      font-weight: bold;
    }
  }

  .sales {
    font-size: 24rpx;
    color: #999;
    margin-top: 15rpx;
    display: block;
  }
  
  .extra-info {
    margin-top: 20rpx;
    padding-top: 20rpx;
    border-top: 1rpx solid #eee;
    
    .origin, .shelf-life {
      font-size: 26rpx;
      color: #666;
      display: block;
      margin-top: 8rpx;
    }
  }
}

.count-wrap {
  background: #fff;
  padding: 30rpx;
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;

  .label {
    font-size: 30rpx;
    color: #333;
  }

  .btn {
    width: 80rpx;
    height: 80rpx;
    padding: 0;
    font-size: 40rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f5f5f5;
    color: #333;
    border: none;
    border-radius: 12rpx;
    margin: 0 20rpx;
    
    &:active {
      background: #e5e5e5;
    }
  }

  .num {
    font-size: 32rpx;
    color: #333;
    min-width: 60rpx;
    text-align: center;
  }
}

.buy-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  padding: 20rpx 30rpx;
  box-shadow: 0 -2rpx 15rpx rgba(0,0,0,0.05);
  display: flex;
  justify-content: space-between;
  gap: 20rpx;
}

.cart-btn {
  flex: 1;
  height: 90rpx;
  line-height: 90rpx;
  background: #f5f5f5;
  color: #333;
  font-size: 32rpx;
  border-radius: 45rpx;
  border: none;
  
  &:active {
    background: #e5e5e5;
  }
}

.buy-btn {
  flex: 1;
  height: 90rpx;
  line-height: 90rpx;
  background: #e03e2d;
  color: #fff;
  font-size: 32rpx;
  border-radius: 45rpx;
  border: none;
  
  &:active {
    background: #c53526;
  }
}
</style>