// 1. 基础配置
const BASE_URL = 'http://192.168.94.196:8080'; // 后端地址
const USE_MOCK = false; // 使用真实后端接口

// 2. 请求封装（集成token、统一错误处理）
export const request = (url, options = {}) => {
  // 获取本地token（登录后存储）
  const token = uni.getStorageSync('token') || '';
  
  // 合并默认配置
  const finalOptions = {
    url: BASE_URL + url,
    method: 'GET',
    timeout: 10000,
    header: {
      'Content-Type': 'application/json',
     // 'Authorization': token ? `Bearer ${token}` : ''
	  'Authorization': token || '' 
    },
    ...options
  };

  // 处理不同方法的参数
  if (finalOptions.method === 'GET') {
    // GET 请求：使用 params 拼接到 URL
    if (finalOptions.params) {
      const queryString = Object.keys(finalOptions.params)
        .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(finalOptions.params[key])}`)
        .join('&');
      if (queryString) {
        finalOptions.url = finalOptions.url + '?' + queryString;
      }
      delete finalOptions.params;
    }
    if (finalOptions.data) {
      delete finalOptions.data;
    }
  } else if (finalOptions.method === 'PUT' || finalOptions.method === 'DELETE') {
    // PUT/DELETE 请求：params 拼接到 URL
    if (finalOptions.params) {
      const queryString = Object.keys(finalOptions.params)
        .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(finalOptions.params[key])}`)
        .join('&');
      if (queryString) {
        finalOptions.url = finalOptions.url + '?' + queryString;
      }
      delete finalOptions.params;
    }
    // 如果有 data，转为 JSON 字符串
    if (finalOptions.data && typeof finalOptions.data === 'object') {
      finalOptions.data = JSON.stringify(finalOptions.data);
    }
  } else if (finalOptions.method === 'POST') {
    // POST 请求：data 转为 JSON 字符串
    if (finalOptions.data && typeof finalOptions.data === 'object') {
      finalOptions.data = JSON.stringify(finalOptions.data);
    }
  }

  // 模拟数据模式
  if (USE_MOCK) {
    return new Promise((resolve) => {
      // ========== 菜谱相关 ==========
      if (url === '/api/recipe/list') {
        resolve({
          code: 200,
          message: '成功',
          data: {
            list: [
              { id: 1, title: '番茄炒蛋', desc: '酸甜开胃，超级下饭', img: '/static/caipu/番茄炒蛋.png' },
              { id: 2, title: '红烧排骨', desc: '浓香入味，老少皆宜', img: '/static/caipu/排骨.png' },
              { id: 3, title: '清炒时蔬', desc: '清淡健康，营养丰富', img: '/static/caipu/清炒时蔬.png' },
              { id: 4, title: '酸辣土豆丝', desc: '爽脆可口，快手小炒', img: '/static/caipu/酸辣土豆丝.png' },
              { id: 5, title: '宫保鸡丁', desc: '川菜经典，麻辣鲜香', img: '/static/caipu/宫保鸡丁.png' }
            ]
          }
        });
      }

      if (url === '/api/recipe/detail') {
        const { id } = finalOptions.data;
        const recipeData = {
          1: {
            title: '番茄炒蛋',
            desc: '最简单的家常菜，酸甜开胃，新手也能做',
            image: '/static/caipu/番茄炒蛋.png',
            cookTime: 10,
            servings: 2,
            difficulty: '简单',
            ingredients: ['番茄 2个', '鸡蛋 3个', '盐 1勺', '糖 半勺'],
            steps: [
              { text: '番茄切块，鸡蛋打散备用' },
              { text: '热油下锅，炒散鸡蛋盛出' },
              { text: '炒番茄至出汁，加鸡蛋翻炒，加盐糖调味' }
            ]
          },
          2: {
            title: '红烧排骨',
            desc: '经典硬菜，酱香浓郁，软烂脱骨',
            image: '/static/caipu/排骨.png',
            cookTime: 40,
            servings: 4,
            difficulty: '中等',
            ingredients: ['排骨 500g', '冰糖 10g', '生抽 2勺', '老抽 1勺', '八角 1个'],
            steps: [
              { text: '排骨焯水去血沫' },
              { text: '炒糖色，下排骨翻炒上色' },
              { text: '加调料和开水，炖30分钟收汁' }
            ]
          }
        };
        resolve({
          code: 200,
          message: '成功',
          data: recipeData[id] || recipeData[1]
        });
      }
      
      // ========== 每日食谱相关接口 ==========
      if (url === '/api/dailyRecipe/save' && finalOptions.method === 'POST') {
        resolve({
          code: 200,
          message: '保存成功',
          data: {
            id: Date.now()
          }
        });
      }

      // ========== 农产品相关 ==========
      if (url === '/api/agriculture/list') {
        resolve({
          code: 200,
          message: '成功',
          data: {
            list: [
              { id: 1, title: '有机西芹', desc: '包邮·有机认证·当日采摘', price: 59.9, sales: 200, tag: '包邮', img: '/static/goods/g1.jpg' },
              { id: 2, title: '阳光葡萄', desc: '有机认证·顺丰包邮', price: 89.9, sales: 941, tag: '满2件9.5折', img: '/static/goods/g2.jpg' },
              { id: 3, title: '新鲜黑猪肉', desc: '新鲜到家·支持自提', price: 159.9, sales: 1000, tag: '', img: '/static/goods/g3.jpg' }
            ]
          }
        });
      }

      if (url === '/api/agriculture/detail') {
        const { id } = finalOptions.data;
        const agriData = {
          1: {
            title: '有机西芹', desc: '有机认证，无农药残留，当日采摘当日发货', price: 59.9, sales: 200, tag: '包邮', img: '/static/goods/g1.jpg',
            origin: '山东寿光', shelfLife: '7天', specification: '5斤装'
          },
          2: {
            title: '阳光葡萄', desc: '甜度18+，无籽提子，顺丰冷链包邮', price: 89.9, sales: 941, tag: '满2件9.5折', img: '/static/goods/g2.jpg',
            origin: '新疆吐鲁番', shelfLife: '5天', specification: '4斤装'
          },
          3: {
            title: '新鲜黑猪肉', desc: '散养1年以上，无瘦肉精，支持自提/配送', price: 159.9, sales: 1000, tag: '', img: '/static/goods/g3.jpg',
            origin: '东北黑土地', shelfLife: '3天', specification: '2斤装'
          }
        };
        resolve({
          code: 200,
          message: '成功',
          data: agriData[id] || agriData[1]
        });
      }

      if (url === '/api/agriculture/category') {
        const { type } = finalOptions.data;
        let categoryList = [];
        switch(type) {
          case 'veg':
            categoryList = [
              { id: 1, title: '有机西芹', desc: '包邮·有机认证·当日采摘', price: 59.9, sales: 200, tag: '包邮', img: '/static/goods/g1.jpg' },
              { id: 4, title: '有机生菜', desc: '新鲜脆嫩·无农药残留', price: 29.9, sales: 150, tag: '', img: '/static/goods/g4.jpg' }
            ];
            break;
          case 'fruit':
            categoryList = [
              { id: 2, title: '阳光葡萄', desc: '有机认证·顺丰包邮', price: 89.9, sales: 941, tag: '满2件9.5折', img: '/static/goods/g2.jpg' },
              { id: 5, title: '烟台红富士苹果', desc: '脆甜多汁·产地直供', price: 49.9, sales: 320, tag: '包邮', img: '/static/goods/g5.jpg' }
            ];
            break;
          case 'meat':
            categoryList = [
              { id: 3, title: '新鲜黑猪肉', desc: '散养1年·支持自提', price: 159.9, sales: 1000, tag: '', img: '/static/goods/g3.jpg' },
              { id: 6, title: '散养土鸡', desc: '现杀现发·顺丰冷链', price: 129.9, sales: 210, tag: '买2只减20', img: '/static/goods/g6.jpg' }
            ];
            break;
          case 'live':
            categoryList = [
              { id: 7, title: '直播专享-有机蔬菜套餐', desc: '直播间特价·限量50份', price: 99.9, sales: 86, tag: '直播专享', img: '/static/goods/g7.jpg' },
              { id: 8, title: '直播专享-水果礼盒', desc: '顺丰包邮·节日送礼首选', price: 199.9, sales: 43, tag: '直播专享', img: '/static/goods/g8.jpg' }
            ];
            break;
        }
        resolve({
          code: 200,
          message: '成功',
          data: { list: categoryList }
        });
      }

      if (url === '/api/agriculture/liveRoom') {
        const { roomId } = finalOptions.data;
        const liveRoomData = {
          1: { roomName: '有机蔬菜现摘直播', anchor: '农家阿姐', onlineCount: 1250, goodsList: [{ id: 1, title: '有机西芹', desc: '有机认证·当日采摘', price: 59.9, img: '/static/goods/g1.jpg' }] },
          2: { roomName: '阳光葡萄采摘现场', anchor: '果农小哥', onlineCount: 890, goodsList: [{ id: 2, title: '阳光葡萄', desc: '顺丰包邮·甜爆多汁', price: 89.9, img: '/static/goods/g2.jpg' }] },
          3: { roomName: '黑猪肉分割教学', anchor: '屠夫老李', onlineCount: 0, goodsList: [{ id: 3, title: '新鲜黑猪肉', desc: '新鲜到家·支持自提', price: 159.9, img: '/static/goods/g3.jpg' }] }
        };
        resolve({
          code: 200,
          message: '成功',
          data: liveRoomData[roomId] || liveRoomData[1]
        });
      }

      // ========== 用户相关接口 ==========
      if (url === '/api/wechat/login') {
        const { code } = finalOptions.data;
        resolve({
          code: 200,
          message: '登录成功',
          data: {
            token: `mock_token_${Date.now()}`,
            openid: `mock_openid_${code ? code.slice(-6) : '123456'}`
          }
        });
      }

      if (url === '/api/user/info') {
        const mockUser = uni.getStorageSync('mockUserInfo') || {
          nickName: '农产品用户',
          avatarUrl: 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42sKuL6V4b2f09JrVUa9eghAwwumExaqxK1tGT32UpGNgGm7X3qHia4B06icqicFicqic/640?wx_fmt=jpeg',
          phone: '',
          gender: 0,
          birthday: '',
          address: '',
          height: '',
          weight: '',
          diet: ''
        };
        resolve({
          code: 200,
          message: '成功',
          data: mockUser
        });
      }

      if (url === '/api/user/info' && finalOptions.method === 'PUT') {
        const oldUser = uni.getStorageSync('mockUserInfo') || {
          nickName: '农产品用户',
          avatarUrl: 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42sKuL6V4b2f09JrVUa9eghAwwumExaqxK1tGT32UpGNgGm7X3qHia4B06icqicFicqic/640?wx_fmt=jpeg'
        };
        const newUser = { ...oldUser, ...finalOptions.data };
        uni.setStorageSync('mockUserInfo', newUser);
        resolve({
          code: 200,
          message: '保存成功',
          data: newUser
        });
      }

      if (url === '/api/user/logout') {
        resolve({
          code: 200,
          message: '退出成功',
          data: {}
        });
      }

      // ========== 订单相关接口 ==========
      if (url === '/api/order/list') {
        const { status } = finalOptions.data || {};
        const allOrders = [
          { id: 1, orderNo: 'ORD20260312001', status: '待付款', goods: { title: '有机西芹', price: 59.9, pic: '/static/goods/g1.jpg', count: 1 }, totalAmount: 59.9 },
          { id: 2, orderNo: 'ORD20260312002', status: '待发货', goods: { title: '阳光葡萄', price: 89.9, pic: '/static/goods/g2.jpg', count: 2 }, totalAmount: 179.8 },
          { id: 3, orderNo: 'ORD20260312003', status: '已完成', goods: { title: '新鲜黑猪肉', price: 159.9, pic: '/static/goods/g3.jpg', count: 1 }, totalAmount: 159.9 },
          { id: 4, orderNo: 'ORD20260312004', status: '待收货', goods: { title: '有机生菜', price: 29.9, pic: '/static/goods/g4.jpg', count: 3 }, totalAmount: 89.7 }
        ];
        let filterOrders = allOrders;
        if (status === 'all') filterOrders = allOrders;
        if (status === 'pendingPay') filterOrders = allOrders.filter(o => o.status === '待付款');
        if (status === 'pendingSend') filterOrders = allOrders.filter(o => o.status === '待发货');
        if (status === 'pendingReceive') filterOrders = allOrders.filter(o => o.status === '待收货');
        if (status === 'finished') filterOrders = allOrders.filter(o => o.status === '已完成');
        
        resolve({
          code: 200,
          message: '成功',
          data: filterOrders
        });
      }

      if (url.match(/\/api\/order\/\d+/) && finalOptions.method === 'DELETE') {
        resolve({
          code: 200,
          message: '取消成功',
          data: {}
        });
      }

      if (url.match(/\/api\/order\/pay\/\d+/) && finalOptions.method === 'POST') {
        resolve({
          code: 200,
          message: '支付成功',
          data: { orderId: url.match(/\/order\/pay\/(\d+)/)[1] }
        });
      }

      // ========== 购物车相关接口 ==========
      if (url === '/api/cart/add' && finalOptions.method === 'POST') {
        const { goodsId, count = 1, title = '', pic = '', price = 0 } = finalOptions.data || {};
        
        if (!goodsId) {
          resolve({ code: 400, message: '商品ID不能为空', data: {} });
          return;
        }

        let cartList = uni.getStorageSync('mockCartList') || [];
        const existItem = cartList.find(item => item.id === goodsId);
        if (existItem) {
          existItem.count += count;
        } else {
          cartList.push({
            id: goodsId,
            title,
            pic,
            price,
            count
          });
        }
        uni.setStorageSync('mockCartList', cartList);
        resolve({
          code: 200,
          message: '加入成功',
          data: {}
        });
      }

      if (url === '/api/cart/list') {
        const cartList = uni.getStorageSync('mockCartList') || [
          { id: 1, title: '有机西芹', pic: '/static/goods/g1.jpg', price: 59.9, count: 1 },
          { id: 2, title: '阳光葡萄', pic: '/static/goods/g2.jpg', price: 89.9, count: 1 },
          { id: 3, title: '新鲜黑猪肉', pic: '/static/goods/g3.jpg', price: 159.9, count: 1 }
        ];
        resolve({
          code: 200,
          message: '成功',
          data: cartList
        });
      }

      if (url.match(/\/api\/cart\/\d+\/count/) && finalOptions.method === 'PUT') {
        const cartId = url.match(/\/cart\/(\d+)\/count/)[1];
        const { count } = finalOptions.data;
        let cartList = uni.getStorageSync('mockCartList') || [
          { id: 1, title: '有机西芹', pic: '/static/goods/g1.jpg', price: 59.9, count: 1 },
          { id: 2, title: '阳光葡萄', pic: '/static/goods/g2.jpg', price: 89.9, count: 1 },
          { id: 3, title: '新鲜黑猪肉', pic: '/static/goods/g3.jpg', price: 159.9, count: 1 }
        ];
        cartList = cartList.map(item => item.id == cartId ? { ...item, count } : item);
        uni.setStorageSync('mockCartList', cartList);
        resolve({
          code: 200,
          message: '修改成功',
          data: {}
        });
      }

      if (url.match(/\/api\/cart\/\d+/) && finalOptions.method === 'DELETE') {
        const cartId = url.match(/\/cart\/(\d+)/)[1];
        let cartList = uni.getStorageSync('mockCartList') || [
          { id: 1, title: '有机西芹', pic: '/static/goods/g1.jpg', price: 59.9, count: 1 },
          { id: 2, title: '阳光葡萄', pic: '/static/goods/g2.jpg', price: 89.9, count: 1 },
          { id: 3, title: '新鲜黑猪肉', pic: '/static/goods/g3.jpg', price: 159.9, count: 1 }
        ];
        cartList = cartList.filter(item => item.id != cartId);
        uni.setStorageSync('mockCartList', cartList);
        resolve({
          code: 200,
          message: '删除成功',
          data: {}
        });
      }

      if (url === '/api/cart/checkout' && finalOptions.method === 'POST') {
        const { cartIds } = finalOptions.data;
        resolve({
          code: 200,
          message: '结算成功',
          data: {
            orderId: `ORDER_${Date.now()}`,
            totalAmount: cartIds.length * 99.9
          }
        });
      }

      // ========== 微信支付接口 ==========
      if (url === '/api/pay/wechat' && finalOptions.method === 'POST') {
        const { orderId } = finalOptions.data;
        resolve({
          code: 200,
          message: '获取支付参数成功',
          data: {
            timeStamp: String(Math.floor(Date.now() / 1000)),
            nonceStr: Math.random().toString(36).substr(2, 15),
            package: `prepay_id=wx${Date.now()}`,
            signType: 'MD5',
            paySign: `mock_pay_sign_${orderId}`
          }
        });
      }

      // ========== 设置页面相关接口 ==========
      if (url === '/api/user/settings') {
        const mockSettings = uni.getStorageSync('mockUserSettings') || {
          notifySwitch: true,
          darkModeSwitch: false
        };
        resolve({
          code: 200,
          message: '成功',
          data: mockSettings
        });
      }

      if (url === '/api/user/settings/notify' && finalOptions.method === 'PUT') {
        const oldSettings = uni.getStorageSync('mockUserSettings') || {
          notifySwitch: true,
          darkModeSwitch: false
        };
        const newSettings = { ...oldSettings, ...finalOptions.data };
        uni.setStorageSync('mockUserSettings', newSettings);
        resolve({
          code: 200,
          message: '保存成功',
          data: newSettings
        });
      }

      if (url === '/api/user/settings/darkmode' && finalOptions.method === 'PUT') {
        const oldSettings = uni.getStorageSync('mockUserSettings') || {
          notifySwitch: true,
          darkModeSwitch: false
        };
        const newSettings = { ...oldSettings, ...finalOptions.data };
        uni.setStorageSync('mockUserSettings', newSettings);
        resolve({
          code: 200,
          message: '保存成功',
          data: newSettings
        });
      }

      if (url === '/api/system/cache/size') {
        resolve({
          code: 200,
          message: '成功',
          data: { size: '2.5MB' }
        });
      }

      if (url === '/api/system/cache/clear' && finalOptions.method === 'POST') {
        resolve({
          code: 200,
          message: '清除成功',
          data: {}
        });
      }

      if (url === '/api/system/help') {
        resolve({
          code: 200,
          message: '成功',
          data: { content: '帮助中心内容正在建设中，如有问题请联系客服：400-123-4567' }
        });
      }

      if (url === '/api/system/privacy') {
        resolve({
          code: 200,
          message: '成功',
          data: { content: '隐私政策内容正在建设中，我们承诺严格保护用户的个人信息安全，不会泄露任何个人数据给第三方。' }
        });
      }

      // 默认返回404
      resolve({
        code: 404,
        message: '接口未找到',
        data: {}
      });
    });
  } else {
    // ========== 真实请求逻辑 ==========
    return new Promise((resolve, reject) => {
      uni.request({
        ...finalOptions,
        success: (res) => {
          console.log(`[API] ${finalOptions.method} ${finalOptions.url}`, res.statusCode, res.data);
          
          if (res.statusCode === 401) {
            uni.removeStorageSync('token');
            uni.removeStorageSync('userInfo');
            uni.showToast({ title: '请先登录', icon: 'none' });
            setTimeout(() => {
              uni.navigateTo({ url: '/subpackages/login/login' });
            }, 1500);
            reject({ code: 401, message: '未登录' });
            return;
          }
          
          if (res.data && res.data.code === 200) {
            resolve(res.data);
          } else {
            uni.showToast({ title: res.data?.message || '请求失败', icon: 'none' });
            reject(res.data || { code: -1, message: '请求失败' });
          }
        },
        fail: (err) => {
          console.error(`[API] 网络错误 ${finalOptions.url}:`, err);
          uni.showToast({ title: '网络异常，请稍后重试', icon: 'none' });
          reject({ code: -1, message: '网络异常' });
        }
      });
    });
  }
};

// 5. 快捷请求方法
export const get = (url, params = {}) => request(url, { method: 'GET', params });
export const post = (url, data = {}) => request(url, { method: 'POST', data });
export const put = (url, data = {}, params = {}) => request(url, { method: 'PUT', data, params });
export const del = (url, params = {}) => request(url, { method: 'DELETE', params });