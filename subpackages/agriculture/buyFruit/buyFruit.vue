<template>
  <view class="container">
    <view v-if="loading" class="status-tip">加载水果商品中...</view>
    <view v-else-if="goods.length === 0" class="status-tip">暂无水果商品</view>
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
    this.loadFruitGoods();
  },
  methods: {
    async loadFruitGoods() {
      this.loading = true;
      try {
        const res = await getCategoryGoods('fruit');
        this.goods = res.data.list || [];
      } catch (err) {
        console.error('加载水果商品失败：', err);
        this.goods = [
          {
            id: 2,
            title: '阳光葡萄',
            desc: '有机认证·顺丰包邮',
            price: 89.9,
            sales: 941,
            pic: '/static/goods/g2.jpg'
          },
          {
            id: 5,
            title: '烟台红富士苹果',
            desc: '脆甜多汁·产地直供',
            price: 49.9,
            sales: 320,
            pic: '/static/goods/g5.jpg'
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
    
    buyNow(item) {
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