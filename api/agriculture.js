import { request } from './request.js';

/**
 * 获取农产品列表
 * @returns {Promise}
 */
export const getAgricultureList = () => {
  return request('/api/agriculture/list', { method: 'GET' });
};

/**
 * 获取商品详情
 * @param {Number|String} id - 商品ID
 * @returns {Promise}
 */
export const getAgricultureDetail = (id) => {
  return request('/api/agriculture/detail', { 
    method: 'GET', 
    params: { id }
  });
};

// 别名，保持兼容性
export const getGoodsDetail = getAgricultureDetail;

/**
 * 获取分类商品
 * @param {String} type - 商品类型 (veg, fruit, meat, other)
 * @returns {Promise}
 */
export const getCategoryGoods = (type) => {
  return request('/api/agriculture/category', { 
    method: 'GET',
    params: { type }
  });
};

/**
 * 获取直播间列表
 * @returns {Promise}
 */
export const getLiveRoomList = () => {
  return request('/api/liveRoom/list', { method: 'GET' });
};

/**
 * 获取单个直播间详情
 * @param {Number|String} roomId - 直播间ID
 * @returns {Promise}
 */
export const getLiveRoom = (roomId) => {
  return request('/api/agriculture/liveRoom', {
    method: 'GET',
    params: { roomId }
  });
};