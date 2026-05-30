<template>
  <view class="order-list">
    <!-- 订单状态筛选 -->
    <view class="filter-tab">
      <view 
        class="tab-item" 
        :class="{active: activeTab === item.type}" 
        v-for="item in tabList" 
        :key="item.type" 
        @click="switchTab(item.type)"
      >
        <text>{{ item.name }}</text>
      </view>
    </view>

    <!-- 订单列表 -->
    <view class="order-content">
      <view v-if="loading" class="loading-tip">
        <text>加载中...</text>
      </view>
      
      <view v-else-if="orderList.length === 0" class="empty-tip">
        <text>暂无{{tabName}}订单</text>
        <text class="empty-tip-sub">快去逛逛吧~</text>
      </view>
      
      <view class="order-item" v-else v-for="order in orderList" :key="order.id">
        <view class="order-header">
          <text class="order-no">订单编号：{{order.orderNo}}</text>
          <text class="order-status" :style="{color: getStatusColor(order.status)}">
            {{getStatusText(order.status)}}
          </text>
        </view>
        
        <view class="order-goods-list">
          <view class="order-goods" v-for="(goodsItem, index) in order.orderItems" :key="index">
            <image :src="goodsItem.pic || '/static/goods/default.png'" mode="aspectFill" class="goods-pic"></image>
            <view class="goods-info">
              <text class="goods-title">{{ goodsItem.title }}</text>
              <text class="goods-price">￥{{ Number(goodsItem.price).toFixed(2) }}</text>
              <text class="goods-count">x{{ goodsItem.count }}</text>
            </view>
          </view>
        </view>
        
        <view class="order-amount">
          <text class="amount-text">共{{order.goodsCount}}件商品 合计：</text>
          <text class="amount-num">￥{{ Number(order.totalAmount).toFixed(2) }}</text>
        </view>
        
        <view class="order-opr">
          <!-- 待付款 pendingPay -->
          <template v-if="order.status === 'pendingPay'">
            <button class="opr-btn cancel" @click="cancelOrder(order.id)">取消订单</button>
            <button class="opr-btn pay" @click="payOrder(order.id)">立即支付</button>
          </template>
          
          <!-- 待发货 pendingSend -->
          <template v-else-if="order.status === 'pendingSend'">
            <button class="opr-btn contact" @click="contactSeller">联系卖家</button>
            <button class="opr-btn urge" @click="handleUrgeShip(order.id)">催发货</button>
          </template>
          
          <!-- 待收货 pendingReceive -->
          <template v-else-if="order.status === 'pendingReceive'">
            <button class="opr-btn confirm" @click="confirmReceive(order.id)">确认收货</button>
          </template>
          
          <!-- 已完成 finished - 根据是否已评价显示不同内容 -->
          <template v-else-if="order.status === 'finished'">
            <!-- 未评价：显示评价按钮 -->
            <button 
              v-if="!order.reviewed || order.reviewed === 0 || order.reviewed === false" 
              class="opr-btn review" 
              @click="addReview(order.id)"
            >
              评价
            </button>
            <!-- 已评价：显示"已评价"文字 -->
            <text v-else class="reviewed-text">已评价</text>
          </template>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getOrderList, cancelOrder, payOrder, confirmOrder, urgeShip } from '@/api/order.js';

export default {
  data() {
    return {
      activeTab: 'all',
      tabList: [
        {type: 'all', name: '全部', code: null},
        {type: 'pendingPay', name: '待付款', code: 'pendingPay'},
        {type: 'pendingSend', name: '待发货', code: 'pendingSend'},
        {type: 'pendingReceive', name: '待收货', code: 'pendingReceive'},
        {type: 'finished', name: '已完成', code: 'finished'}
      ],
      orderList: [],
      tabName: '全部',
      loading: false
    };
  },
  
  onLoad(options) {
    if (options && options.status) {
      this.activeTab = options.status;
    }
    this.updateTabName();
    
    // 监听刷新订单列表事件（从其他页面触发）
    uni.$on('refreshOrderList', (data) => {
      console.log('收到刷新订单列表事件', data);
      if (data && data.status) {
        // 切换到指定标签页
        this.activeTab = data.status;
        this.updateTabName();
      }
      // 刷新订单列表
      this.fetchOrderList();
    });
  },
  
  onShow() {
    // 检查是否有从支付页面传来的待切换状态
    const targetStatus = uni.getStorageSync('targetOrderStatus');
    if (targetStatus) {
      console.log('切换到目标标签:', targetStatus);
      this.activeTab = targetStatus;
      this.updateTabName();
      // 清除缓存
      uni.removeStorageSync('targetOrderStatus');
    }
    this.fetchOrderList();
  },
  
  onUnload() {
    // 页面卸载时移除事件监听
    uni.$off('refreshOrderList');
  },
  
  onPullDownRefresh() {
    this.fetchOrderList().then(() => {
      uni.stopPullDownRefresh();
    });
  },
  
  methods: {
    async fetchOrderList() {
      this.loading = true;
      try {
        let statusParam = null;
        if (this.activeTab !== 'all') {
          const tab = this.tabList.find(item => item.type === this.activeTab);
          statusParam = tab ? tab.code : null;
        }
        
        console.log('请求参数 status:', statusParam);
        
        const res = await getOrderList(statusParam);
        console.log('订单列表返回数据：', res);
        
        if (res.code === 200) {
          let orders = res.data || [];
          this.orderList = orders.map(order => {
            const orderItems = order.orderItems || [];
            const processedItems = orderItems.map(item => ({
              id: item.id,
              pic: item.pic || '/static/goods/default.png',
              title: item.title || '商品',
              price: Number(item.price) || 0,
              count: item.count || 1
            }));
            
            return {
              id: order.id,
              orderNo: order.orderNo,
              status: order.status,
              orderItems: processedItems,
              goodsCount: processedItems.length,
              totalAmount: Number(order.totalAmount) || 0,
              reviewed: order.reviewed || 0
            };
          });
          
          console.log(`加载成功，共 ${this.orderList.length} 个订单`);
        } else {
          throw new Error(res.message || '数据格式错误');
        }
      } catch (err) {
        console.error('获取订单失败：', err);
        uni.showToast({ title: err.message || '加载失败', icon: 'none' });
        this.orderList = [];
      } finally {
        this.loading = false;
      }
    },
    
    getStatusText(status) {
      const statusMap = {
        'pendingPay': '待付款',
        'pendingSend': '待发货',
        'pendingReceive': '待收货',
        'finished': '已完成',
        'cancelled': '已取消'
      };
      return statusMap[status] || status;
    },
    
    getStatusColor(status) {
      const colorMap = {
        'pendingPay': '#ff6b6b',
        'pendingSend': '#ffa500',
        'pendingReceive': '#4caf50',
        'finished': '#999',
        'cancelled': '#ccc'
      };
      return colorMap[status] || '#666';
    },
    
    switchTab(type) {
      if (this.activeTab === type) return;
      this.activeTab = type;
      this.updateTabName();
      this.fetchOrderList();
    },
    
    updateTabName() {
      const tab = this.tabList.find(item => item.type === this.activeTab);
      this.tabName = tab ? tab.name : '全部';
    },
    
    async cancelOrder(id) {
      uni.showModal({
        title: '提示',
        content: '确定取消该订单吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
              uni.showLoading({ title: '处理中...' });
              await cancelOrder(id);
              uni.showToast({ title: '订单已取消', icon: 'success' });
              await this.fetchOrderList();
            } catch (err) {
              console.error('取消订单失败：', err);
              uni.showToast({ title: err.message || '取消失败', icon: 'none' });
            } finally {
              uni.hideLoading();
            }
          }
        }
      });
    },
    
    async payOrder(id) {
      try {
        uni.showLoading({ title: '发起支付...' });
        const res = await payOrder(id);
        if (res.code === 200) {
          uni.showToast({ title: '支付成功', icon: 'success' });
          await this.fetchOrderList();
        } else {
          uni.showToast({ title: res.message || '支付失败', icon: 'none' });
        }
      } catch (err) {
        console.error('支付失败：', err);
        uni.showToast({ title: err.message || '支付失败', icon: 'none' });
      } finally {
        uni.hideLoading();
      }
    },
    
    async confirmReceive(id) {
      uni.showModal({
        title: '确认收货',
        content: '请确认已收到商品且无质量问题',
        confirmText: '确认收货',
        cancelText: '再等等',
        success: async (res) => {
          if (res.confirm) {
            try {
              uni.showLoading({ title: '确认中...' });
              const result = await confirmOrder(id);
              if (result.code === 200) {
                uni.showToast({ title: '确认收货成功', icon: 'success' });
                await this.fetchOrderList();
              } else {
                throw new Error(result.message || '操作失败');
              }
            } catch (err) {
              console.error('确认收货失败：', err);
              uni.showToast({ title: err.message || '操作失败，请稍后重试', icon: 'none' });
            } finally {
              uni.hideLoading();
            }
          }
        }
      });
    },
    
    async handleUrgeShip(orderId) {
      console.log('=== 催发货按钮被点击 ===');
      console.log('订单ID:', orderId);
      
      uni.showModal({
        title: '催发货',
        content: '确认提醒卖家尽快发货吗？',
        confirmText: '确认',
        cancelText: '取消',
        success: async (res) => {
          if (res.confirm) {
            try {
              uni.showLoading({ title: '处理中...' });
              const result = await urgeShip(orderId);
              console.log('催发货结果:', result);
              
              if (result.code === 200) {
                uni.showToast({ 
                  title: result.message || '已提醒卖家，请耐心等待', 
                  icon: 'success' 
                });
                await this.fetchOrderList();
              } else {
                throw new Error(result.message || '操作失败');
              }
            } catch (err) {
              console.error('催发货失败:', err);
              uni.showToast({ 
                title: err.message || '操作失败，请稍后重试', 
                icon: 'none' 
              });
            } finally {
              uni.hideLoading();
            }
          }
        }
      });
    },
    
    contactSeller() {
      uni.showModal({
        title: '联系客服',
        content: '是否拨打客服电话 400-123-4567？',
        confirmText: '拨打',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            uni.makePhoneCall({
              phoneNumber: '400-123-4567',
              fail: (err) => {
                console.error('拨打电话失败：', err);
                uni.showToast({ title: '拨打电话失败', icon: 'none' });
              }
            });
          }
        }
      });
    },
    
    addReview(orderId) {
      uni.navigateTo({
        url: `/subpackages/review/addReview?orderId=${orderId}`
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.order-list {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 20rpx;
}

.filter-tab {
  display: flex;
  background: #fff;
  border-radius: 16rpx;
  padding: 8rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  position: sticky;
  top: 0;
  z-index: 10;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 16rpx 10rpx;
  border-radius: 12rpx;
  font-size: 28rpx;
  color: #666;
  transition: all 0.3s;
  
  &.active {
    background: linear-gradient(135deg, #5cb85c, #4cae4c);
    color: #fff;
    font-weight: 500;
    box-shadow: 0 4rpx 12rpx rgba(92, 184, 92, 0.3);
  }
}

.order-content {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.loading-tip, .empty-tip {
  text-align: center;
  padding: 100rpx 0;
  font-size: 28rpx;
  color: #999;
}

.empty-tip-sub {
  display: block;
  font-size: 24rpx;
  color: #ccc;
  margin-top: 20rpx;
}

.order-item {
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.order-no {
  font-size: 28rpx;
  color: #666;
}

.order-status {
  font-size: 28rpx;
  font-weight: 500;
}

.order-goods-list {
  margin-bottom: 20rpx;
}

.order-goods {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-bottom: 20rpx;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.goods-pic {
  width: 120rpx;
  height: 120rpx;
  border-radius: 12rpx;
  background-color: #f5f5f5;
}

.goods-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.goods-title {
  font-size: 28rpx;
  color: #333;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.goods-price {
  font-size: 32rpx;
  color: #ff6b6b;
  font-weight: bold;
}

.goods-count {
  font-size: 24rpx;
  color: #999;
}

.order-amount {
  text-align: right;
  margin-bottom: 24rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid #f0f0f0;
}

.amount-text {
  font-size: 26rpx;
  color: #666;
}

.amount-num {
  font-size: 32rpx;
  color: #ff6b6b;
  font-weight: bold;
}

.order-opr {
  display: flex;
  justify-content: flex-end;
  gap: 20rpx;
  align-items: center;
}

.opr-btn {
  border: none;
  border-radius: 40rpx;
  padding: 16rpx 32rpx;
  font-size: 26rpx;
  background: #fff;
  transition: all 0.2s;
  
  &:active {
    opacity: 0.7;
  }
  
  &.cancel {
    background: #f5f5f5;
    color: #666;
    border: 1rpx solid #e0e0e0;
  }
  
  &.pay {
    background: linear-gradient(135deg, #5cb85c, #4cae4c);
    color: #fff;
  }
  
  &.confirm {
    background: linear-gradient(135deg, #4caf50, #45a049);
    color: #fff;
  }
  
  &.contact {
    background: #fff;
    color: #ff9800;
    border: 1rpx solid #ff9800;
  }
  
  &.urge {
    background: #fff;
    color: #2196f3;
    border: 1rpx solid #2196f3;
  }
  
  &.review {
    background: #fff;
    color: #ff9800;
    border: 1rpx solid #ff9800;
  }
}

.reviewed-text {
  font-size: 26rpx;
  color: #999;
  padding: 16rpx 32rpx;
  background: #f5f5f5;
  border-radius: 40rpx;
}
</style>