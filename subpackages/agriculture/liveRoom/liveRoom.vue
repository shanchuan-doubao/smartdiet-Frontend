<template>
  <view class="live-room">
    <!-- 直播画面：动态显示当前直播的封面/标题 -->
    <view class="live-screen">
      <image :src="liveInfo.roomCover" mode="aspectFill" class="bg-pic" />
      <view class="float-info">
        <view class="live-tag" v-if="liveInfo.liveStatus === 'live'">直播中</view>
        <text class="live-title">{{ liveInfo.roomName }}</text>
        <text class="anchor-info">{{ liveInfo.anchor }} · {{ formatViewerCount(liveInfo.viewerCount) }}人观看</text>
      </view>
    </view>

    <!-- 直播商品：动态渲染当前直播的专属商品（购买链接） -->
    <view class="goods-list">
      <view v-if="loading" class="loading-tip">
        <text>加载商品中...</text>
      </view>
      <view v-else-if="goodsList.length === 0" class="empty-tip">
        暂无直播商品
      </view>
      <view class="goods-card" 
            v-for="item in goodsList" 
            :key="item.id" 
            @tap="goToDetail(item)">
        <image :src="item.pic" mode="aspectFill" class="goods-pic" />
        <view class="goods-info">
          <text class="title">{{ item.title }}</text>
          <text class="desc">{{ item.desc }}</text>
          <text class="price">￥{{ item.price }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getLiveRoomList } from '@/api/agriculture.js';
import { getAgricultureList } from '@/api/agriculture.js';

export default {
  data() {
    return {
      loading: true,
      liveInfo: {
        id: null,
        roomName: '直播间加载中...',
        anchor: '未知主播',
        roomCover: '/static/live/cover1.jpg',
        liveStatus: 'live',
        viewerCount: 0,
        goodsList: ''
      },
      goodsList: []
    }
  },
  onLoad(options) {
    console.log('直播间参数：', options);
    
    // 获取传递的直播间ID
    const roomId = options.roomId;
    if (roomId) {
      this.loadLiveRoom(roomId);
    } else {
      // 尝试从事件通道获取数据（兼容旧方式）
      const eventChannel = this.getOpenerEventChannel();
      if (eventChannel) {
        eventChannel.on('sendLiveData', (data) => {
          const liveItem = data.data;
          console.log('事件通道数据：', liveItem);
          this.loadLiveRoom(liveItem.id);
        });
      } else {
        uni.showToast({ title: '参数错误', icon: 'none' });
        setTimeout(() => uni.navigateBack(), 1500);
      }
    }
  },
  methods: {
    async loadLiveRoom(roomId) {
      uni.showLoading({ title: '加载直播间...' });
      this.loading = true;
      
      try {
        // 调用接口获取所有直播间列表
        const res = await getLiveRoomList();
        console.log('直播间列表返回：', res);
        
        if (res.code === 200 && res.data && res.data.list) {
          // 查找匹配的直播间
          const liveRoom = res.data.list.find(item => item.id == roomId);
          
          if (liveRoom) {
            this.liveInfo = liveRoom;
            console.log('找到直播间：', this.liveInfo);
            // 加载商品列表
            await this.loadGoodsList();
          } else {
            throw new Error('未找到直播间');
          }
        } else {
          throw new Error('数据格式错误');
        }
        
      } catch (err) {
        console.error('加载失败：', err);
        uni.showToast({ title: '加载失败，使用演示数据', icon: 'none' });
        // 使用模拟数据
        this.useMockData(roomId);
      } finally {
        uni.hideLoading();
        this.loading = false;
      }
    },
    
    async loadGoodsList() {
      try {
        // 解析商品ID列表
        let goodsIds = [];
        if (this.liveInfo.goodsList) {
          if (typeof this.liveInfo.goodsList === 'string') {
            goodsIds = JSON.parse(this.liveInfo.goodsList);
          } else if (Array.isArray(this.liveInfo.goodsList)) {
            goodsIds = this.liveInfo.goodsList;
          }
        }
        
        console.log('商品ID列表：', goodsIds);
        
        if (goodsIds.length === 0) {
          this.goodsList = [];
          return;
        }
        
        // 获取所有农产品
        const res = await getAgricultureList();
        console.log('农产品列表返回：', res);
        
        if (res.code === 200 && res.data && res.data.list) {
          // 过滤出直播间商品
          this.goodsList = res.data.list
            .filter(item => goodsIds.includes(item.id))
            .map(item => ({
              id: item.id,
              pic: item.img || '/static/goods/default.jpg',
              title: item.title,
              desc: this.formatGoodsDesc(item),
              price: item.price
            }));
          
          console.log(`加载商品成功，共 ${this.goodsList.length} 件`);
        } else {
          // 使用模拟商品数据
          this.goodsList = goodsIds.map(id => this.getMockGoods(id));
        }
        
      } catch (err) {
        console.error('加载商品失败：', err);
        // 使用模拟商品数据
        let goodsIds = [];
        if (this.liveInfo.goodsList) {
          if (typeof this.liveInfo.goodsList === 'string') {
            goodsIds = JSON.parse(this.liveInfo.goodsList);
          }
        }
        this.goodsList = goodsIds.map(id => this.getMockGoods(id));
      }
    },
    
    formatGoodsDesc(good) {
      if (good.category === 'veg') {
        return `产地：${good.origin || '未知'} · 保质期：${good.shelfLife || '请查看包装'}`;
      } else if (good.category === 'fruit') {
        return `产地：${good.origin || '未知'} · 新鲜采摘`;
      } else if (good.category === 'meat') {
        return `产地：${good.origin || '未知'} · 冷链配送`;
      }
      return good.description || '优质农产品';
    },
    
    getMockGoods(id) {
      const mockMap = {
        1: { id: 1, pic: '/static/goods/g1.jpg', title: '有机蔬菜礼盒', price: 68, desc: '新鲜采摘，有机认证' },
        2: { id: 2, pic: '/static/goods/g2.jpg', title: '烟台红富士苹果', price: 49.9, desc: '脆甜多汁，一箱10斤' },
        3: { id: 3, pic: '/static/goods/g3.jpg', title: '农家土鸡蛋', price: 35, desc: '散养土鸡，营养丰富' },
        4: { id: 4, pic: '/static/goods/g4.jpg', title: '新鲜草莓', price: 88, desc: '丹东草莓，香甜可口' },
        5: { id: 5, pic: '/static/goods/g5.jpg', title: '山东大花生', price: 25, desc: '颗粒饱满，香脆可口' },
        6: { id: 6, pic: '/static/goods/g6.jpg', title: '红薯粉条', price: 18, desc: '纯手工制作，劲道爽滑' },
        7: { id: 7, pic: '/static/goods/g7.jpg', title: '有机黄瓜', price: 12.9, desc: '新鲜脆嫩，现摘现发' },
        8: { id: 8, pic: '/static/goods/g8.jpg', title: '普罗旺斯西红柿', price: 15.8, desc: '沙瓤多汁，儿时味道' },
        9: { id: 9, pic: '/static/goods/g9.jpg', title: '贝贝南瓜', price: 22, desc: '粉糯香甜，营养健康' },
        10: { id: 10, pic: '/static/goods/g10.jpg', title: '秋月梨', price: 39.9, desc: '汁多味甜，润肺止咳' }
      };
      return mockMap[id] || { id, pic: '/static/goods/default.jpg', title: `商品${id}`, price: 0, desc: '直播间专享商品' };
    },
    
    useMockData(roomId) {
      const mockData = {
        2: { id: 2, anchor: '农家阿姐', roomName: '有机蔬菜现摘直播', roomCover: '/static/live/cover1.jpg', liveStatus: 'live', viewerCount: 1234, goodsList: '[7,8,9]' },
        3: { id: 3, anchor: '果农老王', roomName: '烟台水果专场', roomCover: '/static/live/cover2.jpg', liveStatus: 'live', viewerCount: 2456, goodsList: '[4,7,10]' },
        4: { id: 4, anchor: '乡村小芳', roomName: '山东特产大集', roomCover: '/static/live/cover3.jpg', liveStatus: 'live', viewerCount: 3456, goodsList: '[5,8,11]' }
      };
      this.liveInfo = mockData[roomId] || mockData[2];
      this.loadGoodsList();
    },
    
    formatViewerCount(count) {
      if (count >= 10000) {
        return (count / 10000).toFixed(1) + 'w';
      }
      return count.toString();
    },
    
    goToDetail(item) {
      uni.navigateTo({
        url: `/subpackages/agriculture/goodsDetail/goodsDetail?id=${item.id}`
      });
    }
  }
}
</script>

<style lang="scss" scoped>
.live-room {
  background-color: #f5f5f5;
  min-height: 100vh;
  padding-bottom: 50rpx;
}

.live-screen {
  width: 100%;
  height: 400rpx;
  position: relative;
}

.bg-pic {
  width: 100%;
  height: 100%;
}

.float-info {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx;
  background: linear-gradient(transparent, rgba(0,0,0,0.8));
}

.live-tag {
  display: inline-block;
  background: #e03e2d;
  color: #fff;
  font-size: 24rpx;
  padding: 6rpx 12rpx;
  border-radius: 6rpx;
  margin-bottom: 10rpx;
}

.live-title {
  display: block;
  color: #fff;
  font-size: 30rpx;
  font-weight: bold;
}

.anchor-info {
  color: #ccc;
  font-size: 24rpx;
  margin-top: 5rpx;
}

.goods-list {
  padding: 20rpx;
}

.loading-tip {
  text-align: center;
  padding: 40rpx 0;
  color: #999;
  font-size: 28rpx;
}

.empty-tip {
  text-align: center;
  font-size: 28rpx;
  color: #999;
  padding: 40rpx 0;
}

.goods-card {
  display: flex;
  background: #fff;
  border-radius: 12rpx;
  margin-bottom: 20rpx;
  overflow: hidden;
  
  &:active {
    background-color: #f8f8f8;
  }
}

.goods-pic {
  width: 220rpx;
  height: 220rpx;
  flex-shrink: 0;
}

.goods-info {
  flex: 1;
  padding: 20rpx;
}

.title {
  font-size: 30rpx;
  color: #333;
  font-weight: 500;
}

.desc {
  font-size: 24rpx;
  color: #666;
  margin-top: 8rpx;
}

.price {
  color: #e03e2d;
  font-size: 32rpx;
  font-weight: bold;
  margin-top: 10rpx;
  display: block;
}
</style>