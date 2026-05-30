// api/cart.js
import { request } from './request.js';

/**
 * 加入购物车
 * @param {Object} data - 购物车商品数据
 * @param {Number} data.goodsId - 商品ID
 * @param {Number} data.count - 数量（默认1）
 * @returns {Promise}
 */
export const addToCart = (data) => {
  return request('/api/cart/add', {
    method: 'POST',
    data: {
      goodsId: data.goodsId,
      count: data.count || 1
    }
  });
};

/**
 * 获取购物车列表
 * @returns {Promise} 返回购物车商品列表
 */
export const getCartList = () => {
  return request('/api/cart/list', {
    method: 'GET'
  });
};

/**
 * 更新购物车商品数量
 * @param {Number} id - 购物车记录ID
 * @param {Number} count - 新数量
 * @returns {Promise}
 */
export const updateCartCount = (id, count) => {
  return request(`/api/cart/${id}/count`, {
    method: 'PUT',
    params: { count }
  });
};

/**
 * 删除购物车商品
 * @param {Number} id - 购物车记录ID
 * @returns {Promise}
 */
export const deleteCartItem = (id) => {
  return request(`/api/cart/${id}`, {
    method: 'DELETE'
  });
};

/**
 * 购物车结算
 * @param {Array} cartIds - 选中的购物车记录ID数组
 * @returns {Promise} 返回订单信息
 */
export const checkout = (cartIds) => {
  return request('/api/cart/checkout', {
    method: 'POST',
    data: { cartIds }
  });
};

/**
 * 购物车结算并跳转 ⭐ 新增辅助方法
 * @param {Array} selectedGoods - 选中的商品列表
 * @param {Object} address - 收货地址
 * @returns {Promise}
 */
export const checkoutAndSave = async (selectedGoods, address) => {
  try {
    // 计算总金额
    const totalAmount = selectedGoods.reduce((sum, item) => {
      return sum + (Number(item.price) * Number(item.count));
    }, 0);
    
    // 创建订单数据
    const orderData = {
      items: selectedGoods.map(item => ({
        goodsId: item.id,
        title: item.title,
        price: item.price,
        count: item.count,
        pic: item.pic
      })),
      addressInfo: address
    };
    
    // 调用创建订单API
    const res = await request('/api/order/create', {
      method: 'POST',
      data: orderData
    });
    
    if (res.code === 200 && res.data) {
      const orderId = res.data.orderId;
      
      // 保存订单临时数据到本地存储，供订单确认页使用
      uni.setStorageSync(`order_${orderId}`, {
        items: selectedGoods,
        addressInfo: address,
        totalAmount: totalAmount,
        createTime: Date.now()
      });
      
      return {
        success: true,
        orderId: orderId,
        data: res.data
      };
    } else {
      throw new Error(res.message || '创建订单失败');
    }
  } catch (err) {
    console.error('结算失败:', err);
    return {
      success: false,
      error: err.message || '结算失败，请重试'
    };
  }
};