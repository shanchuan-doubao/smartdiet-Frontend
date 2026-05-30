<template>
  <view class="container">
    <!-- 加载中提示 -->
    <view v-if="loading" class="status-tip">加载蔬菜商品中...</view>
    <!-- 空数据提示 -->
    <view v-else-if="goods.length === 0" class="status-tip">暂无蔬菜商品</view>
    <!-- 商品列表 -->
    <view v-else class="card-list">
      <view class="card" v-for="item in goods" :key="item.id">
        <image class="card-image" :src="item.img || item.pic" mode="aspectFill" @tap="goToDetail(item)" />
        <view class="card-content">
          <text class="card-title" @tap="goToDetail(item)">{{ item.title }}</text>
          <text class="card-desc">{{ item.desc }}</text>
          <view class="card-price-sales">
            <text class="card-price">￥{{ item.price }}</text>
            <text class="card-sales">{{ item.sales }}人付款</text>
          </view>
          <!-- 立即购买按钮 -->
          <button class="buy-btn" @click="buyNow(item)">立即购买</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getCategoryGoods } from '@/api/agriculture.js';

export default {
  data() {
    return {
      goods: [],
      loading: false
    };
  },
  onLoad() {
    this.loadVegGoods();
  },
  methods: {
    async loadVegGoods() {
      this.loading = true;
      try {
        const res = await getCategoryGoods('veg');
        this.goods = res.data.list || [];
      } catch (err) {
        console.error('加载蔬菜商品失败：', err);
        this.goods = [
          {
            id: 1,
            title: '有机西芹',
            desc: '包邮·有机认证·当日采摘',
            price: 59.9,
            sales: 200,
            pic: '/static/goods/g1.jpg'
          },
          {
            id: 4,
            title: '有机生菜',
            desc: '新鲜脆嫩·无农药残留',
            price: 29.9,
            sales: 150,
            pic: '/static/goods/g4.jpg'
          }
        ];
      } finally {
        this.loading = false;
      }
    },
    
    goToDetail(item) {
      uni.navigateTo({
        url: `/subpackages/agriculture/goodsDetail/goodsDetail?id=${item.id}`
      });
    },
    
    // 立即购买
    buyNow(item) {
      // 跳转到订单确认页，带商品信息
      const goodsData = {
        id: item.id,
        title: item.title,
        price: item.price,
        pic: item.img || item.pic,
        count: 1
      };
      
      uni.navigateTo({
        url: `/subpackages/mine/orderConfirm/orderConfirm?goods=${encodeURIComponent(JSON.stringify(goodsData))}&from=buy`
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.container {
  background-color: #f5f5f5;
  min-height: 100vh;
  padding-bottom: 50rpx;
}
.card-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  padding: 20rpx;
}
.card {
  width: 48%;
  background: #fff;
  border-radius: 12rpx;
  margin-bottom: 20rpx;
  overflow: hidden;
  
  .card-image {
    width: 100%;
    height: 220rpx;
  }
  
  .card-content {
    padding: 20rpx;
    
    .card-title {
      font-size: 30rpx;
      color: #333;
      font-weight: 500;
      display: block;
    }
    
    .card-desc {
      font-size: 24rpx;
      color: #666;
      margin-top: 8rpx;
      display: block;
    }
    
    .card-price-sales {
      margin-top: 20rpx;
      display: flex;
      align-items: center;
      
      .card-price {
        color: #e03e2d;
        font-size: 32rpx;
        font-weight: bold;
      }
      
      .card-sales {
        margin-left: 20rpx;
        font-size: 24rpx;
        color: #999;
      }
    }
    
    .buy-btn {
      margin-top: 20rpx;
      background: linear-gradient(135deg, #5cb85c, #4cae4c);
      color: #fff;
      border-radius: 40rpx;
      font-size: 26rpx;
      padding: 12rpx 0;
      width: 100%;
      
      &:active {
        opacity: 0.8;
      }
    }
  }
}

.status-tip {
  text-align: center;
  padding: 60rpx 0;
  font-size: 28rpx;
  color: #999;
}
</style>