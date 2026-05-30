<template>
	<view class="tab">
		<!-- 顶部占位，解决靠上问题 -->
		<view class="top-placeholder"></view>
		
		<!-- 搜索栏 -->
		<view class="search-bar">
			<view class="search-input-wrapper">
				<uni-icons type="search" size="18" color="#999"></uni-icons>
				<input 
					class="search-input" 
					placeholder="请输入菜名" 
					v-model="searchKeyword"
					@confirm="doSearch"
					confirm-type="search"
				/>
				<text v-if="searchKeyword" class="clear-btn" @click="clearSearch">✕</text>
			</view>
			<button class="search-btn" @click="doSearch">搜索</button>
		</view>

		<!-- 搜索提示 -->
		<view class="search-result-info" v-if="isSearchMode">
			<text>🔍 搜索：{{ searchKeyword }}</text>
			<text class="back-btn" @click="clearSearch">返回全部</text>
		</view>

		<!-- 标签栏 -->
		<scroll-view class="tab-scroll" scroll-x>
			<view class="tab-scroll_box">
				<view 
					v-for="(item,index) in list" 
					:key="index" 
					class="tab-scroll_item"
					:class="{active: currentActive === index}" 
					@click="clickTab(item,index)"
				>
					<text v-if="item.icon" class="tab-icon">{{item.icon}}</text>
					{{item.name}}
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
export default{
	name:"tab",
	props: {
		activeIndex: { type: Number, default: 0 }
	},
	data(){
		return{
			list: [
				{ name: '推荐', icon: '🌟' },
				{ name: '菜系', icon: '🍽️' },
				{ name: '排行', icon: '📊' }
			],
			searchKeyword: '',
			isSearchMode: false,
			currentActive: 0  // 内部维护当前选中索引
		};
	},
	watch: {
		// 监听父组件传入的 activeIndex 变化
		activeIndex: {
			handler(val) {
				this.currentActive = val;
			},
			immediate: true
		}
	},
	methods: {
		// 执行搜索
		doSearch() {
			if (!this.searchKeyword.trim()) {
				uni.showToast({ title: '请输入菜名', icon: 'none' })
				return
			}
			this.isSearchMode = true
			// 把关键词传给父组件
			this.$emit('search', { keyword: this.searchKeyword })
		},
		
		// 清除搜索
		clearSearch() {
			this.searchKeyword = ''
			this.isSearchMode = false
			// 通知父组件重新加载全部数据
			this.$emit('search', { keyword: '' })
		},
		
		// 点击标签
		clickTab(item, index) {
			this.currentActive = index  // 更新内部状态
			this.clearSearch()
			this.$emit('tab', item, index)
		}
	}
}
</script>

<style lang="scss" scoped>
.tab {
	width: 100%;
	background-color: #fff;
	padding: 10px 12px;
	box-sizing: border-box;
	
	/* 顶部占位 */
	.top-placeholder {
		height: 38rpx;  /* 约1cm */
	}
	
	.search-bar {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-bottom: 12px;		
		.search-input-wrapper {
			flex: 1;
			display: flex;
			align-items: center;
			background-color: #f8f8f8;
			border-radius: 20px;
			padding: 8px 14px;
			border: 1px solid #e5e5e5;			
			.search-input {
				flex: 1;
				margin-left: 8px;
				font-size: 14px;
				color: #333;
				background-color: transparent;				
				&::placeholder {
					color: #999;
				}
			}			
			.clear-btn {
				width: 18px;
				height: 18px;
				line-height: 18px;
				text-align: center;
				background: #ccc;
				color: #fff;
				border-radius: 50%;
				font-size: 12px;
				margin-left: 8px;
			}
		}		
		.search-btn {
			background: linear-gradient(135deg, #b5f07d, #8bc34a);
			color: #333;
			font-size: 14px;
			padding: 8px 16px;
			border-radius: 20px;
			border: none;
		}
	}	
	.search-result-info {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 10px 0;
		font-size: 12px;
		color: #666;		
		.back-btn {
			color: #8bc34a;
			font-weight: bold;
			padding: 6px 12px;
			background: #e8f5e8;
			border-radius: 20px;
		}
	}
	.tab-scroll {
		overflow: hidden;
		white-space: nowrap;		
		.tab-scroll_box {
			display: inline-flex;
			align-items: center;
			gap: 10px;			
			.tab-scroll_item {
				display: inline-flex;
				align-items: center;
				padding: 8px 16px;
				background-color: #D6F0C5;
				border-radius: 20px;
				font-size: 14px;
				color: #666;
				white-space: nowrap;
				.tab-icon { margin-right: 4px; }
				&.active {
					background-color: #b5f07d;
					color: #333;
					font-weight: 500;
				}
			}
		}
	}
}
</style>