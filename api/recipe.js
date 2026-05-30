// project1 - daily1/api/recipe.js
import { request } from './request.js';

/**
 * 获取菜谱列表
 * @returns {Promise} 返回菜谱列表数据
 */
export const getRecipeList = () => {
  return request('/api/recipe/list', { 
    method: 'GET' 
  });
};

/**
 * 获取菜谱详情
 * @param {Number} id 菜谱ID
 * @returns {Promise} 返回菜谱详情数据
 */
export const getRecipeDetail = (id) => {
  return request('/api/recipe/detail', { 
    method: 'GET', 
    params: { id } 
  });
};

/**
 * 保存每日食谱（如果后端有这个接口）
 * @param {Object} data 食谱数据
 * @returns {Promise} 返回保存结果
 */
export const saveDailyRecipe = (data) => {
  return request('/api/dailyRecipe/save', {
    method: 'POST',
    data
  });
};