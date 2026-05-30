<template>
  <view class="category-detail-page">
    <view class="detail-nav">
      <uni-icons type="back" size="20" color="#fff" @click="goBack"></uni-icons>
      <text class="nav-title">{{ cuisineName }}</text>
    </view>
    <view class="detail-content">
      <view class="detail-desc">{{ cuisineDesc }}</view>
      <view class="stagger-list">
        <view class="stagger-item" v-for="(item, index) in recipeList" :key="item.id" @click="goToDetail(item)">
          <image class="item-img" :src="item.img || '/static/default.png'" mode="aspectFill" @error="handleImageError"></image>
          <view class="item-text">
            <text class="item-title">{{ item.title }}</text>
            <text class="item-desc">{{ getPureDescription(item.description) }}</text>
          </view>
        </view>
      </view>
      <view v-if="recipeList.length === 0" class="empty-data">
        <text>暂无{{ cuisineName }}菜谱</text>
      </view>
    </view>
  </view>
</template>

<script>
import { getRecipeList } from '@/api/home.js';

export default {
  data() {
    return {
      cuisineName: '',
      allRecipes: [],
      recipeList: []
    }
  },
  computed: {
    cuisineDesc() {
      if (this.recipeList.length > 0 && this.recipeList[0].description) {
        const match = this.recipeList[0].description.match(/^[^：:]+[：:](.+)/);
        if (match) return match[1];
      }
      return '经典菜系，值得品尝';
    }
  },
  onLoad(options) {
    this.cuisineName = decodeURIComponent(options.cuisine || options.title || '');
    this.loadAllRecipes();
  },
  methods: {
    goBack() {
      uni.navigateBack();
    },
    
    // 提取菜系
    extractCuisine(description) {
      if (!description) return '其他';
      const match = description.match(/^([^：:]+)[：:]/);
      return match ? match[1] : '其他';
    },
    
    // 获取纯描述（去掉菜系前缀）
    getPureDescription(description) {
      if (!description) return '';
      return description.replace(/^[^：:]+[：:]/, '');
    },
    
    // 图片加载失败时使用默认图
    handleImageError(e) {
      e.target.src = '/static/default.png';
    },
    
    async loadAllRecipes() {
      uni.showLoading({ title: '加载中...' });
      try {
        const res = await getRecipeList('');
        if (res.code === 200 && res.data?.list) {
          this.allRecipes = res.data.list;
          // 筛选当前菜系的菜谱
          this.recipeList = this.allRecipes.filter(item => 
            this.extractCuisine(item.description) === this.cuisineName
          );
          console.log(`找到 ${this.recipeList.length} 个${this.cuisineName}菜谱`);
        }
      } catch (err) {
        console.error('加载失败:', err);
        uni.showToast({ title: '加载失败', icon: 'none' });
      } finally {
        uni.hideLoading();
      }
    },
    
    goToDetail(item) {
      uni.navigateTo({
        url: `/subpackages/detail/detail?id=${item.id}`
      });
    }
  }
}
</script>

<style lang="scss" scoped>
.category-detail-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #f0f9f0 0%, #f8fff8 100%);
  padding-top: 50rpx;
}

.detail-nav {
  display: flex;
  align-items: center;
  padding: 20rpx 30rpx;
  background-color: #57b867;
  color: #fff;
  
  .nav-title {
    flex: 1;
    text-align: center;
    font-size: 36rpx;
    font-weight: bold;
  }
}

.detail-content {
  flex: 1;
  padding: 30rpx;
  overflow: auto;
}

.detail-desc {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 30rpx;
  padding: 20rpx;
  background: #fff;
  border-radius: 20rpx;
}

.stagger-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.stagger-item {
  display: flex;
  background: #ffffff;
  border-radius: 20rpx;
  padding: 20rpx;
  gap: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.05);
  
  .item-img {
    width: 160rpx;
    height: 160rpx;
    border-radius: 16rpx;
    flex-shrink: 0;
  }
  
  .item-text {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 10rpx;
    
    .item-title {
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
    }
    
    .item-desc {
      font-size: 26rpx;
      color: #666;
      line-height: 1.4;
    }
  }
}

.empty-data {
  text-align: center;
  padding: 100rpx 0;
  color: #999;
}
</style>