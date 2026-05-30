// project1 - daily1/api/pay.js
import { request } from './request.js';

/**
 * 获取微信支付参数
 * @param {Number} orderId - 订单ID
 * @returns {Promise} 返回微信支付所需参数
 */
export const getWechatPayParams = (orderId) => {
  return request('/api/pay/wechat', {
    method: 'POST',
    data: { orderId }
  });
};