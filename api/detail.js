// api/detail.js
import { request } from './request.js';

/**
 * 获取菜谱详情
 * @param {Number} id 菜谱ID
 * @returns {Promise}
 */
export const getRecipeDetail = (id) => {
  return request('/api/recipe/detail', {
    method: 'GET',
    data: { id }
  });
};