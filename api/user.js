// project1 - daily1/api/user.js
import { request } from './request.js';

// 用户名密码登录
export const login = (username, password) => {
  return request('/api/login', {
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
  return request('/api/logout', {
    method: 'POST'
  });
};