// project1 - daily1/api/setting.js
import { request } from './request.js';

/**
 * 获取用户设置
 * @returns {Promise} 返回用户设置信息
 */
export const getUserSettings = () => {
  return request('/api/user/settings', {
    method: 'GET'
  });
};

/**
 * 更新消息通知设置
 * @param {Boolean} notifySwitch - 通知开关
 * @returns {Promise} 返回更新后的设置
 */
export const updateNotifySwitch = (notifySwitch) => {
  return request('/api/user/settings/notify', {
    method: 'PUT',
    data: { notifySwitch }
  });
};

/**
 * 更新深色模式设置
 * @param {Boolean} darkModeSwitch - 深色模式开关
 * @returns {Promise} 返回更新后的设置
 */
export const updateDarkModeSwitch = (darkModeSwitch) => {
  return request('/api/user/settings/darkmode', {
    method: 'PUT',
    data: { darkModeSwitch }
  });
};

/**
 * 获取缓存大小
 * @returns {Promise} 返回缓存大小信息
 */
export const getCacheSize = () => {
  return request('/api/system/cache/size', {
    method: 'GET'
  });
};

/**
 * 清除缓存
 * @returns {Promise}
 */
export const clearCache = () => {
  return request('/api/system/cache/clear', {
    method: 'POST'
  });
};

/**
 * 获取帮助中心内容
 * @returns {Promise} 返回帮助中心内容
 */
export const getHelpContent = () => {
  return request('/api/system/help', {
    method: 'GET'
  });
};

/**
 * 获取隐私政策内容
 * @returns {Promise} 返回隐私政策内容
 */
export const getPrivacyContent = () => {
  return request('/api/system/privacy', {
    method: 'GET'
  });
};