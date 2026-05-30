<template>
  <view class="address-list">
    <view class="address-list-content">
      <view 
        class="address-card" 
        v-for="(item, index) in addressList" 
        :key="item.id"
        @click="selectAddress(item)"
      >
        <view class="address-info">
          <view class="user-info">
            <text class="name">{{ item.name || '未填写' }}</text>
            <text class="phone">{{ item.phone || '未填写' }}</text>
          </view>
          <view class="address-detail">
            <text class="tag" v-if="item.isDefault">默认</text>
            <text class="full-address">
              {{ formatAddress(item) }}
            </text>
          </view>
        </view>
        <view class="edit-btn" @click.stop="editAddress(item)">
          <text>编辑</text>
        </view>
      </view>
      
      <view class="empty-state" v-if="addressList.length === 0">
        <text class="empty-icon"></text>
        <text class="empty-text">暂无收货地址</text>
        <text class="empty-tip">点击下方按钮添加新地址</text>
      </view>
    </view>
    
    <view class="add-btn-wrapper">
      <button class="add-btn" @click="addAddress">+ 新增地址</button>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      addressList: []
    }
  },
  
  onShow() {
    this.loadAddressList();
  },
  
  methods: {
    loadAddressList() {
      this.addressList = uni.getStorageSync('addressList') || [];
      console.log('=== 加载地址列表 ===');
      console.log('地址数量:', this.addressList.length);
      console.log('地址数据:', JSON.stringify(this.addressList, null, 2));
    },
    
    // 格式化地址显示
    formatAddress(item) {
      const parts = [];
      if (item.province && item.province.trim()) parts.push(item.province);
      if (item.city && item.city.trim()) parts.push(item.city);
      if (item.district && item.district.trim()) parts.push(item.district);
      if (item.detail && item.detail.trim()) parts.push(item.detail);
      
      const result = parts.join(' ');
      return result || '地址信息不完整';
    },
    
    // 选择地址 - 返回订单确认页
    selectAddress(item) {
      console.log('=== 选择地址 ===');
      console.log('选中的地址:', JSON.stringify(item, null, 2));
      
      // 确保地址数据完整
      const addressToSave = {
        id: item.id,
        name: item.name || '',
        phone: item.phone || '',
        province: item.province || '',
        city: item.city || '',
        district: item.district || '',
        detail: item.detail || item.address || '',
        isDefault: item.isDefault || false
      };
      
      console.log('保存到 storage 的地址:', addressToSave);
      
      // 方法1：使用本地存储传递数据
      uni.setStorageSync('selectedAddress', addressToSave);
      
      // 方法2：获取上一页实例直接赋值
      const pages = getCurrentPages();
      const prevPage = pages[pages.length - 2];
      
      console.log('上一页路由:', prevPage ? prevPage.route : '不存在');
      
      if (prevPage && prevPage.$vm) {
        // 直接设置选中地址
        prevPage.$vm.selectedAddress = addressToSave;
        console.log('已设置上一页的地址:', prevPage.$vm.selectedAddress);
        
        // 更新订单数据中的地址
        const orderData = uni.getStorageSync('orderConfirmData');
        if (orderData && prevPage.$vm.updateOrderAddress) {
          prevPage.$vm.updateOrderAddress(addressToSave);
          console.log('已更新订单数据中的地址');
        }
      } else {
        console.warn('未找到上一页实例');
      }
      
      // 返回上一页
      setTimeout(() => {
        uni.navigateBack();
      }, 100);
    },
    
    editAddress(item) {
      console.log('编辑地址:', item);
      uni.navigateTo({
        url: `/subpackages/mine/address/editAddress?id=${item.id}&from=orderConfirm`
      });
    },
    
    addAddress() {
      console.log('新增地址');
      uni.navigateTo({
        url: '/subpackages/mine/address/editAddress?from=orderConfirm'
      });
    }
  }
}
</script>

<style scoped>
.address-list {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 120rpx;
}

.address-list-content {
  padding: 20rpx;
}

.address-card {
  background-color: white;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.address-info {
  flex: 1;
}

.user-info {
  margin-bottom: 15rpx;
}

.name {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-right: 20rpx;
}

.phone {
  font-size: 28rpx;
  color: #666;
}

.address-detail {
  display: flex;
  align-items: flex-start;
  gap: 15rpx;
}

.tag {
  background-color: #57b867;
  color: white;
  font-size: 22rpx;
  padding: 4rpx 12rpx;
  border-radius: 20rpx;
  white-space: nowrap;
}

.full-address {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
  flex: 1;
  word-break: break-all;
}

.edit-btn {
  padding: 10rpx 20rpx;
  color: #57b867;
  font-size: 28rpx;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 200rpx 0;
}

.empty-icon {
  font-size: 100rpx;
  margin-bottom: 30rpx;
}

.empty-text {
  font-size: 32rpx;
  color: #999;
  margin-bottom: 15rpx;
}

.empty-tip {
  font-size: 26rpx;
  color: #ccc;
}

.add-btn-wrapper {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 30rpx;
  background-color: white;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.add-btn {
  background: linear-gradient(135deg, #57b867 0%, #3d8b40 100%);
  color: white;
  border: none;
  border-radius: 50rpx;
  font-size: 32rpx;
  padding: 25rpx;
}

.add-btn:active {
  transform: scale(0.98);
  opacity: 0.9;
}
</style>