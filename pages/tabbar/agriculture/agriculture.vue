<template>
  <view class="nongchan">
    <!-- 顶部占位，解决靠上问题 -->
    <view class="top-placeholder"></view>
    
    <!-- 1. 搜索栏（增强版） -->
    <view class="search-bar">
      <view class="search-input-wrapper">
        <uni-icons type="search" size="18" color="#999" class="search-icon"></uni-icons>
        <input 
          class="search-input" 
          placeholder="搜索农产品，如：虾、苹果、猪肉..." 
          v-model="keyword"
          @confirm="doSearch"
          @input="onInputChange"
        />
        <text v-if="keyword" class="clear-btn" @click="clearSearch">✕</text>
      </view>
      <button class="search-btn" @click="doSearch" :disabled="searching">搜索</button>
    </view>

    <!-- 2. 轮播图 -->
    <swiper class="banner" indicator-dots autoplay circular>
      <swiper-item v-for="(b,i) in banners" :key="i">
        <image :src="b" mode="aspectFill" />
      </swiper-item>
    </swiper>

    <!-- 3. 宫格导航 -->
    <view class="grid-nav">
      <view class="grid-item" v-for="(g,i) in grids" :key="i" @tap="goToBuyPage(g.url)">
        <image :src="g.icon" mode="aspectFit" />
        <text>{{g.name}}</text>
      </view>
    </view>

    <!-- 4. 商品列表 -->
    <view class="goods-list">
      <!-- 搜索结果提示 -->
      <view class="search-result-info" v-if="isSearchMode">
        <text>找到 {{ filteredGoods.length }} 个相关商品</text>
        <text class="back-btn" @click="clearSearch">返回全部</text>
      </view>
      
      <view class="goods-card" 
            v-for="(item,index) in filteredGoods" 
            :key="item.id" 
            @tap="goToDetail(item)">
        <image :src="item.pic" mode="aspectFill" class="goods-pic" />
        <view class="goods-info">
          <text class="title">{{ item.title }}</text>
          <text class="desc">{{ item.desc }}</text>
          
          <!-- 高亮显示匹配的关键词 -->
          <view class="extra-info" v-if="item.origin">
            <text class="origin"> {{ item.origin }}</text>
            <text class="shelf-life" v-if="item.shelfLife">⏰ {{ item.shelfLife }}</text>
          </view>
          
          <view class="bottom">
            <text class="price">￥{{ item.price }}</text>
            <text class="sales">{{ item.sales }}人付款</text>
          </view>
          <view class="tag" v-if="item.tag">{{ item.tag }}</view>
        </view>
      </view>
    </view>
    
    <!-- 5. 加载状态 -->
    <view v-if="loading" class="loading-more">
      <text>加载中...</text>
    </view>
    <view v-else-if="goods.length === 0" class="empty-data">
      <text>暂无商品数据</text>
    </view>
    <view v-else-if="isSearchMode && filteredGoods.length === 0" class="empty-data">
      <text>未找到相关商品，试试其他关键词~</text>
    </view>
  </view>
</template>

<script>
import { getAgricultureList } from '@/api/agriculture.js';

export default {
  data() {
    return {
      loading: false,
      keyword: '',           // 搜索关键词
      searching: false,      // 是否正在搜索
      isSearchMode: false,   // 是否处于搜索模式
      allGoods: [],          // 所有商品原始数据
      goods: [],             // 显示的商品列表
      banners: [
        'https://img95.699pic.com/desgin_photo/40176/0568_list.jpg!/fw/431/clip/0x300a0a0',
        'https://ts2.tc.mm.bing.net/th/id/OIP-C.OXueH_kyu3vKdbVCbvqrigAAAA?rs=1&pid=ImgDetMain&o=7&rm=3',
        'https://imgs.699pic.com/images/401/767/270.jpg!list1x.v2'
      ],
      grids: [
        { name: '有机蔬菜', icon: '/static/icon/veg.png', url: '/subpackages/agriculture/buyVeg/buyVeg' },
        { name: '当季水果', icon: '/static/icon/fruit.png', url: '/subpackages/agriculture/buyFruit/buyFruit' },
        { name: '新鲜肉类', icon: '/static/icon/meat.png', url: '/subpackages/agriculture/buyMeat/buyMeat' },
        { name: '热门直播', icon: '/static/icon/live.png', url: '/subpackages/agriculture/buyLive/buyLive' }
      ]
    }
  },
  
  computed: {
    // 过滤后的商品（根据关键词搜索）
    filteredGoods() {
      if (!this.isSearchMode || !this.keyword.trim()) {
        return this.goods;
      }
      
      const kw = this.keyword.trim().toLowerCase();
      return this.goods.filter(item => {
        // 搜索标题
        if (item.title && item.title.toLowerCase().includes(kw)) return true;
        // 搜索描述
        if (item.desc && item.desc.toLowerCase().includes(kw)) return true;
        // 搜索产地
        if (item.origin && item.origin.toLowerCase().includes(kw)) return true;
        // 搜索分类
        if (item.category && item.category.toLowerCase().includes(kw)) return true;
        // 搜索标签
        if (item.tag && item.tag.toLowerCase().includes(kw)) return true;
        return false;
      });
    }
  },
  
  onLoad() {
    this.loadAgricultureList();
  },
  
  methods: {
    // 输入变化时处理
    onInputChange(e) {
      if (e.detail.value === '') {
        // 清空搜索框时退出搜索模式
        this.isSearchMode = false;
      }
    },
    
    // 执行搜索
    doSearch() {
      if (!this.keyword.trim()) {
        uni.showToast({
          title: '请输入搜索关键词',
          icon: 'none'
        });
        return;
      }
      
      this.searching = true;
      this.isSearchMode = true;
      
      uni.showToast({
        title: `搜索 "${this.keyword}"`,
        icon: 'none',
        duration: 1000
      });
      
      this.searching = false;
    },
    
    // 清除搜索
    clearSearch() {
      this.keyword = '';
      this.isSearchMode = false;
      // 重新加载全部商品
      if (this.allGoods.length > 0) {
        this.goods = [...this.allGoods];
      }
    },
    
    async loadAgricultureList() {
      this.loading = true;
      uni.showLoading({ title: '加载商品中...' });
      
      try {
        const res = await getAgricultureList();
        console.log('接口返回数据：', res);
        
        if (res && res.code === 200 && res.data && res.data.list) {
          // 保存原始数据
          this.allGoods = res.data.list.map(item => this.formatGoodsItem(item));
          this.goods = [...this.allGoods];
          
          console.log('商品数据加载成功，共', this.goods.length, '条');
          uni.showToast({
            title: `加载成功 ${this.goods.length} 件商品`,
            icon: 'success',
            duration: 1500
          });
        } else {
          throw new Error('接口返回数据格式错误');
        }
        
      } catch (err) {
        console.error('加载农产品接口失败：', err);
        uni.showToast({
          title: '加载失败，显示默认数据',
          icon: 'none',
          duration: 2000
        });
        
        // 默认数据
        const defaultGoods = [
          { id: 1, title: '有机西芹', desc: '产地：山东寿光 · 保质期：7天', price: 59.9, sales: 200, tag: '有机认证', pic: 'https://www.linhaiyuanfang.com/static/upload/image/20231026/1698308156103009.jpg', origin: '山东寿光', shelfLife: '7天', stock: 100, category: 'veg' },
          { id: 2, title: '有机生菜', desc: '产地：山东寿光 · 保质期：5天', price: 39.9, sales: 150, tag: '新鲜直达', pic: '/static/goods/g2.jpg', origin: '山东寿光', shelfLife: '5天', stock: 80, category: 'veg' },
          { id: 3, title: '红富士苹果', desc: '产地：山东烟台 · 保质期：15天', price: 29.9, sales: 300, tag: '当季新鲜', pic: '/static/goods/g3.jpg', origin: '山东烟台', shelfLife: '15天', stock: 200, category: 'fruit' },
          { id: 4, title: '大葱', desc: '产地：山东青岛 · 冷链配送', price: 159.9, sales: 450, tag: '新鲜直送', pic: '/static/goods/g4.jpg', origin: '山东青岛', shelfLife: '3天', stock: 30, category: 'meat' },
          { id: 5, title: '樱桃', desc: '产地：山东青岛 · 鲜活直达', price: 89.9, sales: 320, tag: '海鲜推荐', pic: '/static/goods/g5.jpg', origin: '山东青岛', shelfLife: '2天', stock: 50, category: 'seafood' },
          { id: 6, title: '梨', desc: '产地：江苏盱眙 · 麻辣鲜香', price: 69.9, sales: 580, tag: '爆款', pic: '/static/goods/g6.jpg', origin: '江苏盱眙', shelfLife: '3天', stock: 100, category: 'seafood' }
        ];
        
        this.allGoods = defaultGoods;
        this.goods = [...defaultGoods];
      } finally {
        this.loading = false;
        uni.hideLoading();
      }
    },
    
    // 格式化商品数据
    formatGoodsItem(item) {
      let desc = '';
      if (item.category === 'veg') {
        desc = `产地：${item.origin || '未知'} · 保质期：${item.shelfLife || '请查看包装'}`;
      } else if (item.category === 'fruit') {
        desc = `产地：${item.origin || '未知'} · 新鲜采摘 · 保质期：${item.shelfLife || '请查看包装'}`;
      } else if (item.category === 'meat') {
        desc = `产地：${item.origin || '未知'} · 新鲜直达 · 冷链配送`;
      } else {
        desc = `产地：${item.origin || '未知'} · 优质农产品`;
      }
      
      let tag = '';
      if (item.stock > 0 && item.stock < 50) {
        tag = '库存紧张';
      } else if (item.price > 100) {
        tag = '精品推荐';
      } else if (item.category === 'veg') {
        tag = '有机认证';
      } else if (item.category === 'fruit') {
        tag = '当季新鲜';
      } else if (item.category === 'meat') {
        tag = '新鲜直送';
      }
      
      const randomSales = Math.floor(Math.random() * 500) + 50;
      
      return {
        id: item.id,
        title: item.title,
        desc: desc,
        price: item.price || 0,
        sales: item.sales || randomSales,
        tag: item.tag || tag,
        pic: item.img || '/static/goods/default.png',
        origin: item.origin,
        shelfLife: item.shelfLife,
        stock: item.stock,
        category: item.category,
        createTime: item.createTime
      };
    },
    
    goToBuyPage(url) {
      uni.navigateTo({ url });
    },
    
    goToDetail(item) {
      uni.navigateTo({
        url: `/subpackages/agriculture/goodsDetail/goodsDetail?id=${item.id}`
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.nongchan {
  min-height: 100vh;
  padding-bottom: 50rpx;
  background: #f8fff8;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cpath d='M10,10 L20,5 L30,10 L25,20 L15,20 Z' fill='%23e8f5e8' fill-opacity='0.4'/%3E%3Cpath d='M50,30 L60,20 L70,30 L65,40 L55,40 Z' fill='%23e8f5e8' fill-opacity='0.4'/%3E%3Cpath d='M80,10 L90,5 L100,10 L95,20 L85,20 Z' fill='%23e8f5e8' fill-opacity='0.4'/%3E%3Cpath d='M30,60 C40,50 60,50 70,60 C80,70 60,80 50,75 C40,70 20,70 30,60 Z' fill='%23e8f5e8' fill-opacity='0.3'/%3E%3Cpath d='M10,80 C20,70 40,70 50,80 C60,90 40,100 30,95 C20,90 0,90 10,80 Z' fill='%23e8f5e8' fill-opacity='0.3'/%3E%3C/svg%3E");
  background-size: 200rpx 200rpx;
}

/* 顶部占位，解决内容靠上问题 */
.top-placeholder {
  height: 50rpx;
}

/* 搜索栏 */
.search-bar {
  display: flex;
  align-items: center;
  padding: 20rpx 30rpx;
  gap: 20rpx;
  background: transparent;
  
  .search-input-wrapper {
    flex: 1;
    position: relative;
    display: flex;
    align-items: center;
    background: #ffffff;
    border-radius: 32rpx;
    padding: 0 30rpx;
    box-shadow: 0 4rpx 12rpx rgba(87, 184, 103, 0.08);
    
    .search-icon {
      margin-right: 10rpx;
    }
    
    .search-input {
      flex: 1;
      height: 64rpx;
      font-size: 28rpx;
      color: #555;
    }
    
    .clear-btn {
      width: 40rpx;
      height: 40rpx;
      line-height: 40rpx;
      text-align: center;
      background: #ddd;
      color: #fff;
      border-radius: 50%;
      font-size: 24rpx;
    }
  }
  
  .search-btn {
    background: linear-gradient(135deg, #57b867 0%, #3d8b40 100%);
    color: #fff;
    font-size: 28rpx;
    padding: 0 30rpx;
    height: 64rpx;
    line-height: 64rpx;
    border-radius: 32rpx;
    
    &[disabled] {
      opacity: 0.6;
    }
  }
}

/* 搜索结果提示 */
.search-result-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  font-size: 26rpx;
  color: #666;
  
  .back-btn {
    color: #57b867;
    font-weight: bold;
  }
}

/* 轮播图 */
.banner {
  height: 320rpx;
  margin: 20rpx 30rpx;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 6rpx 20rpx rgba(87, 184, 103, 0.1);
  
  image {
    width: 100%;
    height: 100%;
  }
}

/* 宫格导航 */
.grid-nav {
  display: flex;
  justify-content: space-around;
  padding: 30rpx 20rpx;
  background: #ffffff;
  margin: 0 30rpx;
  border-radius: 20rpx;
  box-shadow: 0 6rpx 20rpx rgba(87, 184, 103, 0.08);
  
  .grid-item {
    text-align: center;
    
    image {
      width: 80rpx;
      height: 80rpx;
    }
    
    text {
      display: block;
      font-size: 26rpx;
      margin-top: 10rpx;
      color: #333;
    }
  }
}

/* 商品列表 */
.goods-list {
  padding: 0 30rpx;
  margin-top: 30rpx;
  
  .goods-card {
    display: flex;
    background: #ffffff;
    border-radius: 20rpx;
    margin-bottom: 25rpx;
    overflow: hidden;
    box-shadow: 0 6rpx 20rpx rgba(87, 184, 103, 0.08);
    
    .goods-pic {
      width: 220rpx;
      height: 220rpx;
      flex-shrink: 0;
    }
    
    .goods-info {
      flex: 1;
      padding: 25rpx;
      position: relative;
      
      .title {
        font-size: 32rpx;
        color: #222;
        font-weight: 600;
      }
      
      .desc {
        font-size: 26rpx;
        color: #777;
        margin-top: 10rpx;
      }
      
      .extra-info {
        margin-top: 10rpx;
        display: flex;
        gap: 20rpx;
        
        .origin, .shelf-life {
          font-size: 22rpx;
          color: #999;
        }
      }
      
      .bottom {
        margin-top: 25rpx;
        display: flex;
        align-items: center;
        
        .price {
          color: #57b867;
          font-size: 34rpx;
          font-weight: bold;
        }
        
        .sales {
          margin-left: 20rpx;
          font-size: 24rpx;
          color: #999;
        }
      }
      
      .tag {
        position: absolute;
        right: 15rpx;
        top: 15rpx;
        background: #57b867;
        color: #fff;
        font-size: 22rpx;
        padding: 6rpx 12rpx;
        border-radius: 12rpx;
      }
    }
  }
}

.loading-more, .empty-data {
  text-align: center;
  padding: 60rpx 0;
  font-size: 28rpx;
  color: #999;
}
</style>