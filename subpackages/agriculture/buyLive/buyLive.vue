<template>
  <view class="container">
    <view class="live-list">
      <view class="live-card" v-for="item in liveList" :key="item.id" @tap="goToLiveRoom(item)">
        <view class="cover-wrapper">
          <image class="live-cover" :src="item.cover" mode="aspectFill" />
          <view class="live-tag" v-if="item.isLiving">直播中</view>
        </view>
        <view class="live-info">
          <text class="live-title">{{ item.title }}</text>
          <text class="anchor-name">主播：{{ item.anchor }}</text>
          <text class="watch-count">{{ formatWatchCount(item.watchCount) }}人观看</text>
        </view>
      </view>
    </view>
    
    <!-- 空状态 -->
    <view v-if="!loading && liveList.length === 0" class="empty-state">
      <image src="/static/empty.png" mode="aspectFit" />
      <text>暂无直播</text>
    </view>
  </view>
</template>

<script>
import { getLiveRoomList } from '@/api/agriculture.js';

export default {
  data() {
    return {
      liveList: [],
      loading: false
    }
  },
  onLoad() {
    this.loadLiveData();
  },
  methods: {
    async loadLiveData() {
      this.loading = true;
      uni.showLoading({ title: '加载直播列表...' });
      
      try {
        // 调用直播间接口
        const res = await getLiveRoomList();
        console.log('直播间列表返回：', res);
        
        if (res.code === 200 && res.data && res.data.list) {
          this.liveList = res.data.list.map(item => ({
            ...item,
            // 统一图片路径（和直播间保持一致）
            cover: item.roomCover || `/static/live/cover${Math.floor(Math.random() * 3) + 1}.jpg`,
            title: item.roomName || item.title,
            watchCount: item.viewerCount || item.watchCount || Math.floor(Math.random() * 1000) + 100,
            isLiving: item.liveStatus === 'live'
          }));
        } else {
          throw new Error('数据格式错误');
        }
      } catch (err) {
        console.error('加载直播列表失败：', err);
        uni.showToast({ title: '加载失败，显示本地数据', icon: 'none' });
        
        //  兜底数据：图片路径和直播间完全一致
        this.liveList = [
          {
            id: 2,
            cover: 'https://pic.nximg.cn/file/20250411/8731193_081056364108_2.jpg',
            title: '有机蔬菜现摘直播',
            anchor: '农家阿姐',
            isLiving: true,
            watchCount: 1250,
            goodsList: [7,8,9]
          },
          {
            id: 3,
            cover: 'https://img95.699pic.com/desgin_photo/40176/0568_list.jpg!/fw/431/clip/0x300a0a0',
            title: '烟台水果专场',
            anchor: '果农老王',
            isLiving: true,
            watchCount: 890,
            goodsList: [4,7,10]
          },
          {
            id: 4,
            cover: 'https://preview.qiantucdn.com/auto_machine/20240619/c1be40be-d7d3-4b18-8796-a71b233827da.jpg!w1024_new_small_1',
            title: '山东特产大集',
            anchor: '乡村小芳',
            isLiving: false,
            watchCount: 0,
            goodsList: [5,8,11]
          }
        ];
      } finally {
        this.loading = false;
        uni.hideLoading();
      }
    },
    
    // 格式化观看人数
    formatWatchCount(count) {
      if (!count && count !== 0) return '0';
      if (count >= 10000) {
        return (count / 10000).toFixed(1) + 'w';
      }
      return count.toString();
    },
    
    // 跳转直播间
    goToLiveRoom(item) {
      uni.navigateTo({
        url: `/subpackages/agriculture/liveRoom/liveRoom?roomId=${item.id}`,
        success: (res) => {
          res.eventChannel.emit('sendLiveData', { data: item });
        },
        fail: (err) => {
          console.error('跳转失败：', err);
          uni.showToast({ title: '页面跳转失败', icon: 'none' });
        }
      });
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  background-color: #f5f5f5;
  min-height: 100vh;
  padding: 20rpx;
  padding-bottom: 50rpx;
}

.live-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.live-card {
  width: 48%;
  background: #fff;
  border-radius: 12rpx;
  margin-bottom: 20rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
  
  .cover-wrapper {
    position: relative;
    width: 100%;
    height: 220rpx;
  }
  
  .live-cover {
    width: 100%;
    height: 100%;
  }
  
  .live-tag {
    position: absolute;
    top: 10rpx;
    left: 10rpx;
    background: #e03e2d;
    color: #fff;
    font-size: 22rpx;
    padding: 4rpx 12rpx;
    border-radius: 4rpx;
    z-index: 1;
  }
  
  .live-info {
    padding: 16rpx;
    
    .live-title {
      font-size: 28rpx;
      color: #333;
      font-weight: 500;
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    
    .anchor-name {
      font-size: 24rpx;
      color: #666;
      margin-top: 8rpx;
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    
    .watch-count {
      font-size: 22rpx;
      color: #999;
      margin-top: 8rpx;
      display: block;
    }
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 200rpx;
  
  image {
    width: 200rpx;
    height: 200rpx;
    margin-bottom: 30rpx;
  }
  
  text {
    color: #999;
    font-size: 28rpx;
  }
}
</style>