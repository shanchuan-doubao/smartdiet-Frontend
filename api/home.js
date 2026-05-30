// api/home.js
import { request } from './request.js';

/**
 * 获取菜谱列表（支持关键词搜索）
 * @param {string} keyword - 搜索关键词，可选
 * @returns {Promise}
 */
export const getRecipeList = (keyword = '') => {
  // 如果有 keyword，拼接到 URL 上
  const url = keyword ? `/api/recipe/list?keyword=${encodeURIComponent(keyword)}` : '/api/recipe/list';
  console.log('请求URL:', url); 
  return request(url);
};

/**
 * 获取分类列表
 * @returns {Promise}
 */
export const getCategoryList = () => {
  return request('/api/category/list');
};