// api/daily.js  （兼容你现有 request.js）
import { get, post } from './request.js'

// 1. 保存用户信息
export function saveUserInfo(data) {
  return post('/api/daily-recipe/user-info', data)
}

// 2. 保存健康数据
export function saveHealthData(data) {
  return post('/api/daily-recipe/health-data', data)
}

// 3. 获取推荐食谱
export function getDailyRecipe(refresh = false) {
  return get('/api/daily-recipe/recommend', { refresh })
}