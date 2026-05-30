<template>
  <view class="order-confirm">
    <!-- 收货地址 -->
    <view class="address-section" @click="selectAddress">
      <view class="address-info" v-if="selectedAddress && selectedAddress.name">
        <view class="address-header">
          <text class="name">{{ selectedAddress.name }}</text>
          <text class="phone">{{ selectedAddress.phone }}</text>
          <text class="default-tag" v-if="selectedAddress.isDefault">默认</text>
        </view>
        <text class="address-detail">{{ getFullAddress(selectedAddress) }}</text>
      </view>
      <view class="address-empty" v-else>
        <text>请选择收货地址</text>
        <text class="arrow">›</text>
      </view>
    </view>

    <!-- 商品列表 -->
    <view class="goods-section">
      <view class="section-title">
        <text>商品清单</text>
      </view>
      <view class="goods-item" v-for="(item, index) in cartList" :key="index">
        <image :src="item.pic || '/static/goods/default.jpg'" mode="aspectFill" class="goods-pic"></image>
        <view class="goods-info">
          <text class="goods-title">{{ item.title }}</text>
          <view class="goods-price-box">
            <text class="goods-price">￥{{ item.price }}</text>
            <text class="goods-count">x{{ item.count }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 订单信息 -->
    <view class="order-info">
      <view class="info-row">
        <text class="label">订单编号</text>
        <text class="value">{{ orderInfo.orderNo || '待生成' }}</text>
      </view>
      <view class="info-row">
        <text class="label">创建时间</text>
        <text class="value">{{ orderInfo.createTime || getCurrentTime() }}</text>
      </view>
    </view>

    <!-- 底部结算 -->
    <view class="footer">
      <view class="total-price">
        <text class="label">实付金额</text>
        <text class="price">￥{{ totalPrice.toFixed(2) }}</text>
      </view>
      <button class="pay-btn" @click="handleCreateOrder" :disabled="creating || created">
        {{ creating ? '创建中...' : (created ? '已创建' : '提交订单') }}
      </button>
    </view>
  </view>
</template>

<script>
import { createOrder } from '@/api/order.js';
import { getCartList, deleteCartItem } from '@/api/cart.js';

// 全局锁，防止多个页面实例同时创建订单
let globalOrderLock = false;

export default {
  data() {
    return {
      orderId: '',
      cartList: [],
      orderInfo: {
        orderNo: '',
        createTime: ''
      },
      selectedAddress: null,
      addressList: [],
      totalPrice: 0,
      creating: false,
      created: false,
      createTime: 0,
      pageInstanceId: Math.random().toString(36).substr(2, 9),
      submitToken: null
    }
  },
  
  onLoad(options) {
    console.log('订单确认页参数:', options);
    console.log('页面实例ID:', this.pageInstanceId);
    
    this.submitToken = Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    console.log('提交令牌:', this.submitToken);
    
    if (options.orderId) {
      this.orderId = options.orderId;
    }
    
    this.loadLocalOrderData();
    this.loadUserAddress();
  },
  
  onShow() {
    this.checkSelectedAddress();
  },
  
  onUnload() {
    console.log('页面卸载，实例ID:', this.pageInstanceId);
    this.creating = false;
    this.created = false;
    const pages = getCurrentPages();
    const confirmPages = pages.filter(page => page.route === 'pages/tabbar/mine/orderConfirm/orderConfirm');
    if (confirmPages.length <= 1) {
      globalOrderLock = false;
      console.log('全局锁已释放');
    }
  },
  
  methods: {
    isAddressValid() {
      if (!this.selectedAddress) return false;
      if (!this.selectedAddress.name || this.selectedAddress.name.trim() === '') return false;
      if (!this.selectedAddress.phone || this.selectedAddress.phone.trim() === '') return false;
      const address = this.selectedAddress.detail || this.selectedAddress.address;
      if (!address || address.trim() === '') return false;
      return true;
    },
    
    checkSelectedAddress() {
      const selectedAddress = uni.getStorageSync('selectedAddress');
      if (selectedAddress && selectedAddress.name) {
        if (this.isAddressValidForObject(selectedAddress)) {
          this.selectedAddress = selectedAddress;
          console.log('地址已更新:', this.selectedAddress);
        } else {
          console.log('地址信息不完整:', selectedAddress);
          uni.showToast({
            title: '地址信息不完整，请重新选择',
            icon: 'none'
          });
        }
        uni.removeStorageSync('selectedAddress');
        this.updateOrderAddress(this.selectedAddress);
      }
    },
    
    isAddressValidForObject(address) {
      if (!address) return false;
      if (!address.name || address.name.trim() === '') return false;
      if (!address.phone || address.phone.trim() === '') return false;
      const detail = address.detail || address.address;
      if (!detail || detail.trim() === '') return false;
      return true;
    },
    
    updateOrderAddress(address) {
      const orderData = uni.getStorageSync('orderConfirmData');
      if (orderData && address) {
        orderData.addressInfo = address;
        uni.setStorageSync('orderConfirmData', orderData);
      }
    },
    
    getFullAddress(address) {
      if (!address) return '';
      const province = address.province || '';
      const city = address.city || '';
      const district = address.district || '';
      const detail = address.detail || address.address || '';
      return `${province} ${city} ${district} ${detail}`.trim();
    },
    
    generateOrderDataHash() {
      const goodsStr = JSON.stringify(this.cartList.map(item => ({
        id: item.goodsId || item.id,
        count: item.count
      })).sort((a, b) => a.id - b.id));
      const addressStr = this.selectedAddress && this.isAddressValid() ? 
        `${this.selectedAddress.name}_${this.selectedAddress.phone}_${this.selectedAddress.detail || this.selectedAddress.address}` : '';
      return `${goodsStr}_${addressStr}`;
    },
    
    checkDuplicateOrder() {
      const orderHash = this.generateOrderDataHash();
      const lastOrderHash = uni.getStorageSync('lastOrderHash');
      const lastOrderTime = uni.getStorageSync('lastOrderTime');
      
      if (lastOrderHash === orderHash && lastOrderTime && (Date.now() - lastOrderTime) < 10000) {
        console.log('检测到重复订单创建，已阻止');
        return true;
      }
      return false;
    },
    
    saveOrderHash() {
      const orderHash = this.generateOrderDataHash();
      uni.setStorageSync('lastOrderHash', orderHash);
      uni.setStorageSync('lastOrderTime', Date.now());
      console.log('保存订单哈希:', orderHash);
    },
    
   loadLocalOrderData() {
     try {
       let orderData = uni.getStorageSync('orderConfirmData');
       console.log('读取到的订单数据:', orderData);
       
       if (!orderData) {
         orderData = uni.getStorageSync('tempOrderData');
         console.log('尝试从 tempOrderData 读取:', orderData);
       }
       
       if (orderData) {
         if (orderData.items && orderData.items.length > 0) {
           this.cartList = orderData.items.map(item => ({
             id: item.id,
             goodsId: item.goodsId || item.id,
             title: item.title,
             price: item.price,
             count: item.count,
             pic: item.pic,
             originalId: item.id
           }));
           
           console.log('商品列表加载完成:', this.cartList.map(c => ({ 
             id: c.id, 
             goodsId: c.goodsId, 
             title: c.title 
           })));
           
         } else if (orderData.goodsId) {
           this.cartList = [{
             id: orderData.goodsId,
             goodsId: orderData.goodsId,
             title: orderData.title,
             price: orderData.price,
             count: orderData.count,
             pic: orderData.pic
           }];
         } else {
           console.warn('未知的订单数据格式:', orderData);
           uni.showToast({
             title: '订单数据格式错误',
             icon: 'none'
           });
           return;
         }
         
         this.orderInfo = {
           orderNo: orderData.orderNo || this.generateOrderNo(),
           createTime: orderData.createTime || this.getCurrentTime(),
           totalAmount: orderData.totalAmount || 0
         };
         
         this.calcTotalPrice();
         
         if (orderData.addressInfo && this.isAddressValidForObject(orderData.addressInfo)) {
           this.selectedAddress = orderData.addressInfo;
         }
         
         console.log('订单确认页数据加载完成，商品数量:', this.cartList.length);
         
       } else {
         console.warn('未找到订单数据');
         this.rebuildFromParams();
       }
     } catch (error) {
       console.error('加载本地订单数据失败:', error);
       uni.showToast({
         title: '订单数据加载失败',
         icon: 'none'
       });
     }
   },
    
    rebuildFromParams() {
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      const options = currentPage.options;
      
      console.log('尝试从 URL 参数重建:', options);
      
      if (options.goodsId && options.count) {
        uni.showLoading({ title: '加载商品信息...' });
        
        const goodsId = options.goodsId;
        const cartList = uni.getStorageSync('cartList') || [];
        const goods = cartList.find(item => item.id == goodsId || item.goodsId == goodsId);
        
        if (goods) {
          this.cartList = [{
            ...goods,
            count: parseInt(options.count)
          }];
          this.calcTotalPrice();
          this.orderInfo = {
            orderNo: this.generateOrderNo(),
            createTime: this.getCurrentTime()
          };
        } else {
          this.cartList = [{
            id: goodsId,
            goodsId: goodsId,
            title: '商品',
            price: 0,
            count: parseInt(options.count),
            pic: '/static/goods/default.jpg'
          }];
        }
        
        uni.hideLoading();
      }
    },
    
    generateOrderNo() {
      const now = new Date();
      const timestamp = now.getFullYear().toString() +
        (now.getMonth() + 1).toString().padStart(2, '0') +
        now.getDate().toString().padStart(2, '0') +
        now.getHours().toString().padStart(2, '0') +
        now.getMinutes().toString().padStart(2, '0') +
        now.getSeconds().toString().padStart(2, '0') +
        Math.floor(Math.random() * 10000).toString().padStart(4, '0');
      return `ORD${timestamp}`;
    },
    
    getCurrentTime() {
      const now = new Date();
      return `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    },
    
    async loadUserAddress() {
      try {
        const addressList = uni.getStorageSync('addressList') || [];
        this.addressList = addressList;
        
        const orderData = uni.getStorageSync('orderConfirmData');
        if (orderData && orderData.addressInfo && this.isAddressValidForObject(orderData.addressInfo)) {
          this.selectedAddress = orderData.addressInfo;
          console.log('从订单数据加载地址:', this.selectedAddress);
          return;
        }
        
        if (addressList.length > 0) {
          const defaultAddress = addressList.find(addr => addr.isDefault);
          if (defaultAddress && this.isAddressValidForObject(defaultAddress)) {
            this.selectedAddress = defaultAddress;
          } else {
            const firstValid = addressList.find(addr => this.isAddressValidForObject(addr));
            if (firstValid) {
              this.selectedAddress = firstValid;
            } else {
              this.selectedAddress = addressList[0];
            }
          }
          console.log('从地址列表加载地址:', this.selectedAddress);
        }
      } catch (error) {
        console.error('加载地址失败:', error);
      }
    },
    
    selectAddress() {
      const tempData = {
        items: this.cartList,
        totalPrice: this.totalPrice,
        orderInfo: this.orderInfo
      };
      uni.setStorageSync('tempOrderConfirmData', tempData);
      
      uni.navigateTo({
        url: '/subpackages/mine/address/addressList?from=orderConfirm&forceSelect=true'
      });
    },
    
    calcTotalPrice() {
      let total = 0;
      if (this.cartList && this.cartList.length > 0) {
        this.cartList.forEach(item => {
          total += (parseFloat(item.price) || 0) * (parseInt(item.count) || 1);
        });
      }
      this.totalPrice = total;
      console.log('计算总金额:', this.totalPrice);
    },
    
    // 清空购物车中已购买的商品（调用后端API）
    async clearPurchasedCart() {
      try {
        console.log('=== 开始清空购物车 ===');
        
        // 从后端获取当前购物车数据
        const cartRes = await getCartList();
        console.log('获取购物车响应:', cartRes);
        
        if (cartRes.code !== 200 || !cartRes.data) {
          console.log('获取购物车失败，跳过清空');
          return;
        }
        
        let cartList = Array.isArray(cartRes.data) ? cartRes.data : (cartRes.data.list || []);
        console.log('当前后端购物车商品:', cartList);
        
        if (cartList.length === 0) {
          console.log('购物车已空');
          return;
        }
        
        // 获取订单中所有商品的 goodsId
        const boughtGoodsIds = this.cartList.map(item => String(item.goodsId || item.id));
        console.log('订单商品ID:', boughtGoodsIds);
        
        // 找出需要删除的购物车记录
        const toDelete = cartList.filter(cartItem => {
          const cartGoodsId = String(cartItem.goodsId);
          return boughtGoodsIds.includes(cartGoodsId);
        });
        
        console.log('需要删除的购物车记录:', toDelete.map(item => ({ id: item.id, title: item.title })));
        
        // 逐个调用后端API删除
        let deleteCount = 0;
        for (let item of toDelete) {
          try {
            const deleteRes = await deleteCartItem(item.id);
            if (deleteRes.code === 200) {
              deleteCount++;
              console.log('删除购物车商品成功:', item.id, item.title);
            } else {
              console.error('删除购物车商品失败:', item.id, deleteRes.message);
            }
          } catch (err) {
            console.error('删除购物车商品异常:', item.id, err);
          }
        }
        
        console.log(`清空购物车完成，共删除 ${deleteCount} 件商品`);
        
        // 触发购物车页面刷新
        uni.$emit('updateCartCount');
        
        // 刷新本地购物车存储
        const localCart = uni.getStorageSync('cartList') || [];
        const newLocalCart = localCart.filter(item => {
          const itemGoodsId = String(item.goodsId || item.id);
          return !boughtGoodsIds.includes(itemGoodsId);
        });
        uni.setStorageSync('cartList', newLocalCart);
        
        // 如果有购物车页面打开，直接刷新
        const pages = getCurrentPages();
        for (let i = 0; i < pages.length; i++) {
          if (pages[i].route === 'pages/tabbar/mine/cart/cart') {
            if (pages[i].loadCartData) pages[i].loadCartData();
            break;
          }
        }
        
      } catch (error) {
        console.error('清空购物车失败:', error);
      }
    },
    
    async handleCreateOrder() {
      console.log('=== 开始创建订单流程 ===');
      
      if (globalOrderLock) {
        console.log('全局锁已锁定');
        uni.showToast({ title: '订单正在创建中', icon: 'none' });
        return;
      }
      
      if (this.creating || this.created) {
        console.log('页面锁已锁定或已创建');
        uni.showToast({ title: '请勿重复提交', icon: 'none' });
        return;
      }
      
      if (this.checkDuplicateOrder()) {
        console.log('检测到重复订单');
        uni.showToast({ title: '订单已存在，请勿重复提交', icon: 'none' });
        return;
      }
      
      if (!this.isAddressValid()) {
        console.log('地址无效');
        uni.showToast({ title: '请完善收货地址信息', icon: 'none', duration: 2000 });
        setTimeout(() => { this.selectAddress(); }, 1500);
        return;
      }
      
      if (this.cartList.length === 0) {
        uni.showToast({ title: '订单商品不存在', icon: 'none' });
        return;
      }
      
      const lastToken = uni.getStorageSync('lastSubmitToken');
      if (lastToken === this.submitToken) {
        console.log('检测到重复提交令牌');
        uni.showToast({ title: '订单正在处理中', icon: 'none' });
        return;
      }
      
      globalOrderLock = true;
      this.creating = true;
      this.createTime = Date.now();
      uni.setStorageSync('lastSubmitToken', this.submitToken);
      
      uni.showLoading({ title: '创建订单中...', mask: true });
      
      try {
        let fullAddress = '';
        if (this.selectedAddress.province) {
          fullAddress = `${this.selectedAddress.province}${this.selectedAddress.city || ''}${this.selectedAddress.district || ''}`;
        }
        const detail = this.selectedAddress.detail || this.selectedAddress.address || '';
        fullAddress += detail;
        
        const addressInfo = {
          name: this.selectedAddress.name.trim(),
          phone: this.selectedAddress.phone.trim(),
          address: fullAddress.trim()
        };
        
        const items = this.cartList.map(item => ({
          goodsId: parseInt(item.goodsId || item.id),
          title: String(item.title).trim(),
          price: parseFloat(item.price),
          count: parseInt(item.count),
          pic: String(item.pic || '/static/goods/default.jpg')
        }));
        
        const orderData = { items, addressInfo };
        
        console.log('创建订单请求:', orderData);
        
        const createRes = await createOrder(orderData);
        console.log('创建订单响应:', createRes);
        
        if (createRes.code !== 200) {
          throw new Error(createRes.message || '创建订单失败');
        }
        
        const orderId = createRes.data.id;
        console.log('订单创建成功，ID:', orderId);
        
        this.saveOrderHash();
        this.created = true;
        
        uni.showToast({ title: '订单创建成功', icon: 'success', duration: 1500 });
        
        // ========== 清空购物车（调用后端API） ==========
        await this.clearPurchasedCart();
        // ============================================
        
        uni.removeStorageSync('orderConfirmData');
        uni.removeStorageSync('tempOrderConfirmData');
        
        uni.setStorageSync('targetOrderStatus', 'pendingPay');
        
        setTimeout(() => {
          globalOrderLock = false;
          this.creating = false;
          
          uni.navigateBack({
            delta: 1,
            success: () => {
              uni.$emit('refreshOrderList', { status: 'pendingPay' });
            },
            fail: (err) => {
              console.error('返回失败:', err);
              uni.reLaunch({ url: '/subpackages/mine/orderList/orderList' });
            }
          });
        }, 1500);
        
      } catch (error) {
        console.error('创建订单失败:', error);
        uni.showToast({ title: error.message || '创建订单失败', icon: 'none' });
        globalOrderLock = false;
        this.creating = false;
      } finally {
        uni.hideLoading();
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.order-confirm {
  min-height: 100vh;
  background-color: #f8f8f8;
  padding-bottom: 120rpx;
}

.address-section {
  background: white;
  margin: 20rpx;
  padding: 30rpx;
  border-radius: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
  
  .address-info {
    .address-header {
      display: flex;
      align-items: center;
      gap: 20rpx;
      margin-bottom: 15rpx;
      
      .name {
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
      }
      
      .phone {
        font-size: 28rpx;
        color: #666;
      }
      
      .default-tag {
        background: #57b867;
        color: white;
        font-size: 22rpx;
        padding: 4rpx 12rpx;
        border-radius: 20rpx;
      }
    }
    
    .address-detail {
      font-size: 28rpx;
      color: #666;
      line-height: 1.5;
    }
  }
  
  .address-empty {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 28rpx;
    color: #999;
    
    .arrow {
      font-size: 36rpx;
      color: #ccc;
    }
  }
}

.goods-section {
  background: white;
  margin: 20rpx;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
  
  .section-title {
    padding: 25rpx 30rpx;
    font-size: 30rpx;
    font-weight: bold;
    color: #333;
    border-bottom: 1rpx solid #f0f0f0;
  }
  
  .goods-item {
    display: flex;
    padding: 25rpx 30rpx;
    border-bottom: 1rpx solid #f5f5f5;
    
    &:last-child {
      border-bottom: none;
    }
    
    .goods-pic {
      width: 160rpx;
      height: 160rpx;
      border-radius: 15rpx;
      margin-right: 25rpx;
      background-color: #f5f5f5;
    }
    
    .goods-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      
      .goods-title {
        font-size: 28rpx;
        color: #333;
        line-height: 1.4;
      }
      
      .goods-price-box {
        display: flex;
        justify-content: space-between;
        align-items: center;
        
        .goods-price {
          font-size: 32rpx;
          color: #e03e2d;
          font-weight: bold;
        }
        
        .goods-count {
          font-size: 26rpx;
          color: #999;
        }
      }
    }
  }
}

.order-info {
  background: white;
  margin: 20rpx;
  padding: 30rpx;
  border-radius: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
  
  .info-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 20rpx;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    .label {
      font-size: 28rpx;
      color: #999;
    }
    
    .value {
      font-size: 28rpx;
      color: #333;
    }
  }
}

.footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  padding: 20rpx 30rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.05);
  
  .total-price {
    .label {
      font-size: 28rpx;
      color: #666;
      margin-right: 15rpx;
    }
    
    .price {
      font-size: 40rpx;
      color: #e03e2d;
      font-weight: bold;
    }
  }
  
  .pay-btn {
    background: linear-gradient(135deg, #57b867 0%, #3d8b40 100%);
    color: white;
    border: none;
    border-radius: 50rpx;
    padding: 20rpx 60rpx;
    font-size: 30rpx;
    
    &[disabled] {
      opacity: 0.6;
    }
    
    &:active {
      transform: scale(0.98);
    }
  }
}
</style>