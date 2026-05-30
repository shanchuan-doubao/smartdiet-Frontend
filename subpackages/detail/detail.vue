<template>
  <view class="detail-page">
    <!-- 顶部导航栏 -->
    <view class="detail-nav">
      <uni-icons type="back" size="20" color="#969696" @click="goBack"></uni-icons>
      <text class="nav-title">{{ detailData.title }}</text>
      <uni-icons type="star" size="20" color="#fff" @click="collectRecipe"></uni-icons>
    </view>

    <!-- 加载状态 -->
    <view v-if="loading" class="loading-container">
      <view class="loading-spinner"></view>
      <text>加载中...</text>
    </view>

    <!-- 菜谱主图 -->
    <image v-else class="recipe-img" :src="detailData.image" mode="widthFix" @error="onImageError"></image>

    <!-- 详情内容区 -->
    <view v-if="!loading" class="detail-content">
      <!-- 基础信息 -->
      <view class="basic-info">
        <view class="info-item">
          <uni-icons type="time" size="16" color="#6edb5b"></uni-icons>
          <text class="info-text">烹饪时长：{{ detailData.cookTime }}分钟</text>
        </view>
        <view class="info-item">
          <uni-icons type="person" size="16" color="#6edb5b"></uni-icons>
          <text class="info-text">份量：{{ detailData.servings }}人份</text>
        </view>
        <view class="info-item">
          <uni-icons type="star-filled" size="16" color="#6edb5b"></uni-icons>
          <text class="info-text">难度：{{ detailData.difficulty }}</text>
        </view>
      </view>

      <!-- 菜谱描述 -->
      <view class="detail-desc">{{ detailData.desc }}</view>

      <!-- 食材列表 -->
      <view class="ingredients-section">
        <text class="section-title">食材准备</text>
        <view class="ingredients-list">
          <view class="ingredient-item" v-for="(item, index) in detailData.ingredients" :key="index">
            <uni-icons type="circle-filled" size="10" color="#6edb5b"></uni-icons>
            <text class="ingredient-text">{{ item }}</text>
          </view>
        </view>
      </view>

      <!-- 烹饪步骤 -->
      <view class="steps-section">
        <text class="section-title">烹饪步骤</text>
        <view class="steps-list">
          <view class="step-item" v-for="(step, index) in detailData.steps" :key="index">
            <view class="step-number">{{ index + 1 }}</view>
            <view class="step-content">
              <text class="step-text">{{ step.text || step }}</text>
              <image class="step-img" :src="step.image" mode="widthFix" v-if="step.image" @error="onStepImageError"></image>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getRecipeDetail } from '@/api/recipe.js';

export default {
  data() {
    return {
      detailData: {
        title: '',
        desc: '',
        image: '',
        cookTime: 0,
        servings: 0,
        difficulty: '',
        ingredients: [],
        steps: []
      },
      loading: false
    }
  },
  onLoad(options) {
    console.log('详情页收到的参数：', options);
    const recipeId = options.id || '';
    const title = decodeURIComponent(options.title || '');
    const desc = decodeURIComponent(options.desc || '');
    const img = decodeURIComponent(options.img || '');
    const cook_time = options.cook_time || '';
    const ingredients = decodeURIComponent(options.ingredients || '');
    const steps = decodeURIComponent(options.steps || '');
    const difficulty = decodeURIComponent(options.difficulty || '');
  
    if (recipeId && recipeId !== 'undefined' && recipeId !== '') {
      this.getRecipeDetailData(recipeId);
    } else if (title) {
      // ✅ 处理食材，空值兜底
      let ingredientList = [];
      if (ingredients && ingredients.trim()) {
        try {
          const parsed = JSON.parse(ingredients);
          ingredientList = Array.isArray(parsed) ? parsed : ingredients.split(',').map(i => i.trim());
        } catch (e) {
          ingredientList = ingredients.split(',').map(i => i.trim());
        }
      } else {
        ingredientList = ['暂无食材信息'];
      }
  
      // ✅ 处理步骤，空值兜底
      let stepList = [];
      if (steps && steps.trim()) {
        try {
          const parsed = JSON.parse(steps);
          stepList = Array.isArray(parsed) ? parsed : steps.split(',').map(i => ({ text: i.trim() }));
        } catch (e) {
          stepList = steps.split(',').map(i => ({ text: i.trim() }));
        }
      } else {
        stepList = [{ text: '暂无步骤信息' }];
      }
  
      this.detailData = {
        title: title,
        desc: desc || '暂无描述',
        // ✅ 图片空值时，用纯英文默认图
        image: img || '/static/caipu/default.png',
        cookTime: cook_time || 0,
        servings: 2,
        difficulty: difficulty || '简单',
        ingredients: ingredientList,
        steps: stepList
      };
    } else {
      uni.showToast({ title: '参数错误', icon: 'none' });
      setTimeout(() => {
        uni.navigateBack();
      }, 1500);
    }
  },
  
  methods: {
    async getRecipeDetailData(recipeId) {
      this.loading = true;
      uni.showLoading({ title: '加载详情...' });
      
      try {
        const res = await getRecipeDetail(recipeId);
        console.log('后端返回的详情数据：', res);
        
        if (res.code === 200 && res.data) {
          const recipe = res.data;
          
          // 处理 ingredients（可能是JSON字符串或数组）
          let ingredients = [];
          if (Array.isArray(recipe.ingredients)) {
            ingredients = recipe.ingredients;
          } else if (typeof recipe.ingredients === 'string') {
            try {
              const parsed = JSON.parse(recipe.ingredients);
              ingredients = Array.isArray(parsed) ? parsed : [recipe.ingredients];
            } catch (e) {
              // 如果不是JSON格式，按逗号分割
              ingredients = recipe.ingredients.includes(',') 
                ? recipe.ingredients.split(',').map(i => i.trim())
                : [recipe.ingredients];
            }
          } else {
            ingredients = ['暂无食材'];
          }
          
          // 处理 steps（可能是JSON字符串或数组）
          let steps = [];
          if (Array.isArray(recipe.steps)) {
            steps = recipe.steps;
          } else if (typeof recipe.steps === 'string') {
            try {
              const parsed = JSON.parse(recipe.steps);
              steps = Array.isArray(parsed) ? parsed : [{ text: recipe.steps }];
            } catch (e) {
              steps = [{ text: recipe.steps }];
            }
          } else {
            steps = [{ text: '暂无步骤' }];
          }
          
          // 字段名映射：后端字段 -> 前端字段
          this.detailData = {
            title: recipe.title || '未知菜谱',
            desc: recipe.description || recipe.desc || '暂无描述',
            image: recipe.img || recipe.image || '/static/caipu/默认图.png',
            cookTime: recipe.cook_time || recipe.cookTime || 10,
            servings: recipe.servings || 2,
            difficulty: recipe.difficulty || '简单',
            ingredients: ingredients,
            steps: steps
          };
          
          console.log('处理后的详情数据：', this.detailData);
        } else {
          this.setDefaultData('菜谱不存在', '抱歉，未找到该菜谱信息');
        }
      } catch (err) {
        console.error('加载详情失败：', err);
        uni.showToast({ title: '加载失败', icon: 'none' });
        this.setDefaultData('加载失败', '网络异常，请稍后重试');
      } finally {
        this.loading = false;
        uni.hideLoading();
      }
    },
    
    setDefaultData(title, desc) {
      this.detailData = {
        title: title,
        desc: desc,
        image: '/static/caipu/default.png',
        cookTime: 0,
        servings: 0,
        difficulty: '未知',
        ingredients: ['暂无食材信息'],
        steps: [{ text: '暂无步骤信息' }]
      };
    },
    
    goBack() {
      uni.navigateBack();
    },
    
    collectRecipe() {
      const token = uni.getStorageSync('token');
      if (!token) {
        uni.showToast({ title: '请先登录', icon: 'none' });
        return;
      }
      uni.showToast({ title: '收藏成功', icon: 'success' });
    },
    
    onImageError(e) {
      console.log('主图加载失败');
      this.detailData.image = '/static/caipu/default.png';
    },
    
    onStepImageError(e) {
      console.log('步骤图加载失败');
      e.target.src = '/static/caipu/默认图.png';
    }
  }
}
</script>

<style lang="scss" scoped>
.detail-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f8f8f8;
  padding-top: 50rpx;
}

/* 加载动画 */
.loading-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 400rpx;
  color: #999;
  font-size: 28rpx;
  
  .loading-spinner {
    width: 60rpx;
    height: 60rpx;
    border: 4rpx solid #f3f3f3;
    border-top: 4rpx solid #6edb5b;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 20rpx;
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
}

.detail-nav {
  display: flex;
  align-items: center;
  padding: 30rpx 24rpx;
  background-color: #E8FDE2;
  position: sticky;
  top: 0;
  z-index: 99;
  
  .nav-title {
    flex: 1;
    text-align: center;
    font-size: 36rpx;
    font-weight: bold;
    color: #333;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding: 0 20rpx;
  }
}

.recipe-img {
  width: 100%;
  height: auto;
  background-color: #f0f0f0;
}

.detail-content {
  flex: 1;
  padding: 30rpx;
  background-color: #f8f8f8;
  
  .basic-info {
    display: flex;
    flex-wrap: wrap;
    gap: 20rpx;
    margin-bottom: 30rpx;
    
    .info-item {
      display: flex;
      align-items: center;
      gap: 8rpx;
      background-color: #fff;
      padding: 16rpx 24rpx;
      border-radius: 40rpx;
      box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.05);
      
      .info-text {
        font-size: 26rpx;
        color: #666;
      }
    }
  }
  
  .detail-desc {
    font-size: 28rpx;
    line-height: 1.8;
    color: #555;
    margin-bottom: 30rpx;
    background-color: #fff;
    padding: 24rpx;
    border-radius: 16rpx;
    box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.05);
  }
  
  .section-title {
    font-size: 34rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 20rpx;
    display: block;
    border-left: 8rpx solid #6edb5b;
    padding-left: 20rpx;
  }
  
  .ingredients-section {
    margin-bottom: 30rpx;
    
    .ingredients-list {
      background-color: #fff;
      padding: 24rpx;
      border-radius: 16rpx;
      box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.05);
      
      .ingredient-item {
        display: flex;
        align-items: center;
        gap: 12rpx;
        margin-bottom: 16rpx;
        
        &:last-child {
          margin-bottom: 0;
        }
        
        .ingredient-text {
          font-size: 28rpx;
          color: #555;
        }
      }
    }
  }
  
  .steps-section {
    margin-bottom: 30rpx;
    
    .steps-list {
      .step-item {
        display: flex;
        gap: 20rpx;
        margin-bottom: 20rpx;
        background-color: #fff;
        padding: 24rpx;
        border-radius: 16rpx;
        box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.05);
        
        &:last-child {
          margin-bottom: 0;
        }
        
        .step-number {
          width: 48rpx;
          height: 48rpx;
          background-color: #6edb5b;
          color: #fff;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28rpx;
          font-weight: bold;
          flex-shrink: 0;
        }
        
        .step-content {
          flex: 1;
          
          .step-text {
            font-size: 28rpx;
            color: #555;
            line-height: 1.7;
            margin-bottom: 16rpx;
            display: block;
          }
          
          .step-img {
            width: 100%;
            height: auto;
            border-radius: 8rpx;
            margin-top: 12rpx;
          }
        }
      }
    }
  }
}
</style>