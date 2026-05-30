<template>
	<view class="home">
		<image class="page-bg" src="/static/beijing.png" mode="aspectFill"></image>
		<navbar></navbar>
		<!-- 修复1：添加 activeIndex 绑定 -->
		<tab :activeIndex="activeTab" @tab="tab" @search="onSearch"></tab>
		
		<!-- 菜谱首页内容（跳转到详情页） -->
		<view class="grid-container" v-if="activeTab === 0">
			<list-card 
				v-for="item in recipeList" 
				:key="item.id"
				:id="item.id"
				:title="item.title" 
				:desc="item.description"  
				:img="item.img"
				:cookTime="item.cookTime"
				:ingredients="item.ingredients"
				jumpType="detail"
			/>
		</view>
		
		<!-- 分类页面内容 - 动态从 description 提取菜系 -->
		<view class="grid-container" v-else-if="activeTab === 1">
			<list-card 
				v-for="item in cuisineList" 
				:key="item.name"
				:title="item.name" 
				:desc="item.desc" 
				:img="item.img" 
				jumpType="cuisine"
				:extraData="{ cuisine: item.name }"
			/>
		</view>

		<!-- 排行页面内容 -->
		<view class="grid-container" v-else-if="activeTab === 2">
		  <list-card title="1. 番茄炒蛋" desc="本周热门排行第1名" img="https://ts1.tc.mm.bing.net/th/id/OIP-C.6xIQstlmL2psOv300xNy_wHaFi?rs=1&pid=ImgDetMain&o=7&rm=3" jumpType="detail" :id="13" />
		  <list-card title="2. 红烧肉" desc="本周热门排行第2名" img="https://ts3.tc.mm.bing.net/th/id/OIP-C.hYbUdtANnvVsZaai-lgF4QHaEJ?rs=1&pid=ImgDetMain&o=7&rm=3" jumpType="detail" :id="14" />
		  <list-card title="3. 宫保鸡丁" desc="本周热门排行第3名" img="https://ts1.tc.mm.bing.net/th/id/OIP-C.Pw0Q3_ZOxZUXwFawaiZYMwHaE8?rs=1&pid=ImgDetMain&o=7&rm=3" jumpType="detail" :id="15" />
		  <list-card title="4. 酸辣土豆丝" desc="本周热门排行第4名" img="https://ts4.tc.mm.bing.net/th/id/OIP-C.EugbfyNfkF-yqiAI6Txt3QHaEJ?rs=1&pid=ImgDetMain&o=7&rm=3" jumpType="detail" :id="16" />
		  <list-card title="5. 锅包肉" desc="本周热门排行第5名" img="https://ts3.tc.mm.bing.net/th/id/OIP-C.QwZMpipnC-q91qoclblQNwHaE0?rs=1&pid=ImgDetMain&o=7&rm=3" jumpType="detail" :id="113" />
		  <list-card title="6. 麻婆豆腐" desc="本周热门排行第6名" img="https://ts1.tc.mm.bing.net/th/id/OIP-C.dYaoSnHXHs_GDLh9tYjAJQHaE9?rs=1&pid=ImgDetMain&o=7&rm=3" jumpType="detail" :id="18" />
		  <list-card title="7. 糖醋排骨" desc="本周热门排行第7名" img="https://ts4.tc.mm.bing.net/th/id/OIP-C.h0epb0K-FYJluw0Ej7ul9AHaE8?rs=1&pid=ImgDetMain&o=7&rm=3" jumpType="detail" :id="19" />
		  <list-card title="8. 鱼香肉丝" desc="本周热门排行第8名" img="https://ts4.tc.mm.bing.net/th/id/OIP-C.RpF_MLTsx6Yr2Q7Qob88RAHaEJ?rs=1&pid=ImgDetMain&o=7&rm=3" jumpType="detail" :id="20" />
		  <list-card title="9. 水煮鱼" desc="本周热门排行第9名" img="https://materials.cdn.bcebos.com/images/39543727/af4f4dbdda7be557b5fccd4f27126ca0.jpeg" jumpType="detail" :id="26" />
		  <list-card title="10. 小鸡炖蘑菇" desc="本周热门排行第10名" img="https://ts4.tc.mm.bing.net/th/id/OIP-C.5ONaSBnAsgDpmAEthF78zwHaEe?rs=1&pid=ImgDetMain&o=7&rm=3" jumpType="detail" :id="114" />
		</view>
		
	
		
	</view>
</template>

<script>
	import navbar from '@/compoents/navbar/navbar.vue'
	import tab from '@/compoents/tab/tab.vue'
	import listScroll from '@/compoents/list-scroll/list-scroll.vue'
	import listCard from '@/compoents/list-card/list-card.vue'
	import { getRecipeList } from '@/api/home.js';
	
	export default {
		components: { navbar, tab, listScroll, listCard },
		data() {
			return {
				activeTab: 0,
				allRecipeList: [], 
				recipeList: [],
				cuisineList: []  // 新增：菜系列表
			}
		},
		onLoad() {
			this.loadRecipeList();
			// ======================= 自动发送定位 =======================
			            this.sendLocation();
			        },
			       
		methods: {
			 async sendLocation() {
			                try {
			                    console.log("✅ 首页加载 —— 开始获取定位")
			                    
			                    const res = await uni.getLocation({
			                        type: "gcj02"
			                    });
			                    
			                    const latitude = res.latitude;
			                    const longitude = res.longitude;
			                    
			                    console.log("✅ 定位成功：", latitude, longitude);
			                    
			                    // 🔥 从本地缓存获取Token（和你登录时存的key一致）
			                    const token = uni.getStorageSync('token') || '';
			                    
			                    // 发送给后端，带上Token
			                    uni.request({
			                        url: "http://192.168.94.196:8080/api/saveLocation",
			                        method: "POST",
			                        // 🔥 关键：请求头携带Token
			                        header: {
			                            'Authorization': token, // 后端通常用这个key，也可能是'token'
			                            'Content-Type': 'application/json'
			                        },
			                        data: {
			                            latitude: latitude,
			                            longitude: longitude
			                        },
			                        success: (resp) => {
			                            console.log("✅ 定位已发送到后端！", resp.data);
			                        },
			                        fail: (err) => {
			                            console.log("❌ 发送失败：", err);
			                        }
			                    });
			                    
			                } catch (e) {
			                    console.log("❌ 定位失败：", e);
			                }
			            },

		     // 从 description 中提取菜系
		     extractCuisine(description) {
		       if (!description) return '其他';
		       const match = description.match(/^([^：:]+)[：:]/);
		       return match ? match[1] : '其他';
		     },
		     
		     // 获取所有菜系（去重）
		     getAllCuisines(recipeList) {
		       const cuisines = new Set();
		       recipeList.forEach(item => {
		         const cuisine = this.extractCuisine(item.description);
		         cuisines.add(cuisine);
		       });
		       return Array.from(cuisines).sort();
		     },
		     
		     // 获取菜系描述（从第一个菜品提取）
		     getCuisineDesc(cuisine) {
		       const recipe = this.allRecipeList.find(item => 
		         this.extractCuisine(item.description) === cuisine
		       );
		       if (recipe && recipe.description) {
		         const match = recipe.description.match(/^[^：:]+[：:](.+)/);
		         if (match) return match[1];
		       }
		       return '经典菜系，值得品尝';
		     },
		     
		     // 获取菜系图片
		     getCuisineImg(cuisine) {
		       const imgMap = {
		         '鲁菜': 'https://ts1.tc.mm.bing.net/th/id/R-C.d34d63d781313c23200a0913a804cf47?rik=AmHO3SdIOISHhw&riu=http%3a%2f%2fn.sinaimg.cn%2fsinacn10109%2f699%2fw2048h1051%2f20191220%2f9831-ikyziqw6661259.jpg&ehk=H94v0AspLn5muoGgtL2XUmJZ9%2fXgkfvaxCORXH518nw%3d&risl=&pid=ImgRaw&r=0',
		         '川菜': 'https://ts1.tc.mm.bing.net/th/id/R-C.bb11853e16ebe68e1f87d8880887691d?rik=KltJdT6yIRnxOg&riu=http%3a%2f%2fn.sinaimg.cn%2fsinacn%2fw500h333%2f20180107%2f17f4-fyqincv1404213.jpg&ehk=%2fyDNYMseC99UjQrPWTY%2faLNKuaYLBSyO4EpHM0QnOQ8%3d&risl=&pid=ImgRaw&r=0',
		         '粤菜': 'https://ts4.tc.mm.bing.net/th/id/OIP-C.fGNGQyuHwzaCHRMb-gNjbgHaE7?rs=1&pid=ImgDetMain&o=7&rm=3',
		         '苏菜': 'https://ts3.tc.mm.bing.net/th/id/OIP-C.3ETpg4tXx6Hn5n4gDsRmDAHaFk?rs=1&pid=ImgDetMain&o=7&rm=3',
		         '闽菜': 'https://ts4.tc.mm.bing.net/th/id/OIP-C.W4xHAcxMKqXk0ZSxGN9NwgHaFL?rs=1&pid=ImgDetMain&o=7&rm=3',
		         '浙菜': 'https://ts4.tc.mm.bing.net/th/id/OIP-C.YVu03UeeV_YmeSQh7UUs-QHaFj?rs=1&pid=ImgDetMain&o=7&rm=3',
				 '东北菜': 'https://ts1.tc.mm.bing.net/th/id/R-C.c7b2aa6e0d4591e4bbff15152785b55f?rik=mEZdwjnVWsXRCw&riu=http%3a%2f%2fn.sinaimg.cn%2fsinacn%2fw425h283%2f20180119%2ffb5b-fyqtwzu8121758.jpg&ehk=gAOcMwPvwEy3Fy20isYSIM4pgHJHMtMaR%2feOqnT8EEQ%3d&risl=&pid=ImgRaw&r=0',
				 '云南菜': 'https://d.ifengimg.com/q100/img1.ugc.ifeng.com/newugc/20210526/9/wemedia/747198f998b4ab8352522bb851bb4768e2660e2b_size235_w2040_h1080.jpg',
				 '其他': 'https://img95.699pic.com/photo/60022/3686.jpg_wh300.jpg!/fh/300/quality/90',
				 '新疆菜': 'https://www.butiao.com/static/images/2024/01/02/e8b65f66ffb342ab890c61b2d0476857~noop_qkohfy3bxpx.jpg',
				 '贵州菜': 'https://ugc-img.ifengimg.com/img/2021/9/1/5698eeec-1561-40ff-bd1e-2a8366a99f29_w1080_h707.jpeg',
				 '陕西菜': 'https://ts3.tc.mm.bing.net/th/id/OIP-C.nqEbVXg7QASpB3QTdufEHwHaFW?rs=1&pid=ImgDetMain&o=7&rm=3',
		         '湘菜': 'https://ts1.tc.mm.bing.net/th/id/OIP-C.pFigWE-K5vKEluQn0j5s1QHaFl?rs=1&pid=ImgDetMain&o=7&rm=3',
		         '徽菜': 'https://ts4.tc.mm.bing.net/th/id/OIP-C.aBLFihUELtR1KIqZsqB1CwHaE8?rs=1&pid=ImgDetMain&o=7&rm=3',
		         '湖北菜': 'https://ts3.tc.mm.bing.net/th/id/OIP-C.Oao3lwiqVPRT_JbnIn03pgHaE-?rs=1&pid=ImgDetMain&o=7&rm=3',
		         '广西菜': 'https://ts4.tc.mm.bing.net/th/id/OIP-C.2NjIj5Z0MQV2Eby3Sg7WJwHaFj?rs=1&pid=ImgDetMain&o=7&rm=3'
		       };
		       return imgMap[cuisine] || '/static/菜系/default.png';
		     },
		     
		     // 随机排序函数
		     shuffleArray(arr) {
		       const newArr = [...arr];
		       for (let i = newArr.length - 1; i > 0; i--) {
		         const j = Math.floor(Math.random() * (i + 1));
		         [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
		       }
		       return newArr;
		     },
		 
		     // 加载菜谱数据
		     async loadRecipeList(keyword = '') {
				 console.log('loadRecipeList 收到的 keyword:', keyword); 
		       uni.showLoading({ title: '加载中...' });
		       try {
		         const res = await getRecipeList(keyword);
		         if (res.code === 200 && res.data?.list) {
		           const list = res.data.list;
		           if (keyword) {
		             this.recipeList = list;
		           } else {
		             this.allRecipeList = list;
		             this.recipeList = this.shuffleArray(list);
		             // 生成菜系列表
		             const cuisines = this.getAllCuisines(list);
		             this.cuisineList = cuisines.map(name => ({
		               name: name,
		               desc: this.getCuisineDesc(name),
		               img: this.getCuisineImg(name)
		             }));
		             console.log('菜系列表:', this.cuisineList);
		           }
		         } else {
		           this.recipeList = [];
		           if (!keyword) this.allRecipeList = [];
		         }
		       } catch (err) {
		         console.error('接口请求错误：', err);
		         uni.showToast({ title: '加载失败', icon: 'none' });
		       } finally {
		         uni.hideLoading();
		       }
		     },
		 
		     // 处理搜索事件
		     onSearch(res) {
				 console.log('onSearch 收到:', res);
		       const keyword = (res.keyword || '').trim();
		       if (keyword === '') {
		         if (this.allRecipeList.length) {
		           this.recipeList = this.shuffleArray(this.allRecipeList);
		         } else {
		           this.loadRecipeList('');
		         }
		       } else {
		         this.loadRecipeList(keyword);
		       }
		     },
		 
		     // tab 切换事件
		     tab(item, index) {
		       console.log('tab 切换:', item, index);
		       this.activeTab = index;
		     }
		}
	}
</script>

<style lang="scss">
	page {
		height: 100vh;
		margin: 0;
		padding: 0;
		position: relative; 
		z-index: 1;
	}
	.home {
		height: 100vh;
		display: flex;
		flex-direction: column;
		position: relative; 
		z-index: 2;
		background-color: rgba(255, 255, 255, 0.85);
	}
	
	.page-bg {
		position: fixed; 
		top: 0;
		left: 0;
		width: 100vw;
		height: 100vh;
		z-index: 0;
		opacity: 0.9;
	}

	navbar, tab {
		flex-shrink: 0;
	}

	.grid-container {
		flex: 1;
		overflow: auto;
		display: grid;
		grid-template-columns: repeat(2, 1fr); 
		gap: 12px;
		padding: 12px;
		position: relative;
		z-index: 3; 
	}

	.food-scroll {
		flex: 1;
		overflow: auto;
		display: grid;
		position: relative;
		z-index: 3;
	}
	.food-category {
		margin-bottom: 20px;
		.category-title {
			display: block;
			font-size: 16px;
			font-weight: bold;
			color: #1B9939;
			margin: 10px 12px;
		}
		.small-grid {
			padding: 0 12px;
			margin-bottom: 10px;
		}
	}
</style>