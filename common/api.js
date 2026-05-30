// api/user.js
import { request } from './request.js';

// 微信登录
export const wechatLogin = (code) => {
  return request('/api/wechat/login', {
    method: 'POST',
    data: { code }
  });
};

// 普通用户名密码登录
export const userLogin = (username, password) => {
  return request('/api/user/login', {
    method: 'POST',
    data: { username, password }
  });
};

// 获取用户信息
export const getUserInfo = () => {
  return request('/api/user/info', {
    method: 'GET'
  });
};

// 更新用户信息
export const updateUserInfo = (userInfo) => {
  return request('/api/user/info', {
    method: 'PUT',
    data: userInfo
  });
};

// 退出登录
export const logout = () => {
  return request('/api/user/logout', {
    method: 'POST'
  });
};