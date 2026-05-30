<template>
  <view class="container">
    <view v-if="loading" class="status-tip">加载肉类商品中...</view>
    <view v-else-if="goods.length === 0" class="status-tip">暂无肉类商品</view>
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
    this.loadMeatGoods();
  },
  methods: {
    async loadMeatGoods() {
      this.loading = true;
      try {
        const res = await getCategoryGoods('meat');
        this.goods = res.data.list || [];
      } catch (err) {
        console.error('加载肉类商品失败：', err);
        this.goods = [
          {
            id: 3,
            title: '新鲜黑猪肉',
            desc: '散养1年·支持自提',
            price: 159.9,
            sales: 1000,
            pic: '/static/goods/g3.jpg'
          },
          {
            id: 6,
            title: '散养土鸡',
            desc: '现杀现发·顺丰冷链',
            price: 129.9,
            sales: 210,
            pic: '/static/goods/g6.jpg'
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