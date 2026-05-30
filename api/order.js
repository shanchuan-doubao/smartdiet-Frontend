// project1 - daily1/api/order.js
import { request } from './request.js';

/**
 * 获取订单列表
 * @param {String} status - 订单状态（可选：all, pendingPay, pendingSend, pendingReceive, finished）
 * @returns {Promise} 返回订单列表
 */
export const getOrderList = (status = 'all') => {
  const params = {};
  if (status && status !== 'all') {
    params.status = status;
  }
  
  return request('/api/order/list', {
    method: 'GET',
    params: params
  });
};

/**
 * 取消订单
 * @param {Number} id - 订单ID
 * @returns {Promise}
 */
export const cancelOrder = (id) => {
  return request(`/api/order/${id}`, {
    method: 'DELETE'
  });
};

/**
 * 支付订单（支付成功回调）
 * @param {Number} id - 订单ID
 * @returns {Promise}
 */
export const payOrder = (id) => {
  return request(`/api/order/pay/${id}`, {
    method: 'POST'
  });
};

/**
 * 催发货 
 * @param {Number} orderId - 订单ID
 * @returns {Promise}
 */
export const urgeShip = (orderId) => {
  return request(`/api/order/urge/${orderId}`, {
    method: 'POST'
  });
};

/**
 * 确认收货
 * @param {Number} id - 订单ID
 * @returns {Promise}
 */
export const confirmOrder = (id) => {
  return request(`/api/order/confirm/${id}`, {
    method: 'POST'
  });
};

/**
 * 检查订单是否已评价
 * @param {Number} orderId - 订单ID
 * @returns {Promise}
 */
export const checkReviewed = (orderId) => {
  return request(`/api/review/check/${orderId}`, {
    method: 'GET'
  });
};

/**
 * 提交评价
 * @param {Object} data - 评价数据 {orderId, rating, content}
 * @returns {Promise}
 */
export const addReview = (data) => {
  return request('/api/review/add', {
    method: 'POST',
    data: data
  });
};

/**
 * 创建订单（立即购买）
 * @param {Object} orderData - 订单数据 { items, addressInfo }
 * @returns {Promise}
 */
export const createOrder = (orderData) => {
  return request('/api/order/create', {
    method: 'POST',
    data: orderData
  });
};

/**
 * 获取订单详情
 * @param {String|Number} orderId - 订单ID
 * @returns {Promise} 返回订单详情，包含商品列表、地址信息等
 */
export const getOrderDetail = (orderId) => {
  return request(`/api/order/detail/${orderId}`, {
    method: 'GET'
  });
};
