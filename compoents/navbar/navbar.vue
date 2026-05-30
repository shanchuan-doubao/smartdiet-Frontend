<template>
	<view class="navbar">
		<!-- 仅保留高度占位，无任何可视元素 -->
		<view :style="{height: statusBarHeight + navBarHeight + 'px'}"></view>
	</view>
</template>

<script>
	export default{
		name:"navbar",
		data(){
			return{
				statusBarHeight:20,
				navBarHeight:45,
			};
		},
		created() {
			// 获取系统状态栏高度（仅用于占位，无UI）
			const info = uni.getSystemInfoSync()
			this.statusBarHeight = info.statusBarHeight
			
			// 小程序适配导航栏高度
			// #ifndef H5 ||APP-PLUS||MP-ALIPAY
			const menuButtonInfo = uni.getMenuButtonBoundingClientRect()
			this.navBarHeight = (menuButtonInfo.bottom - info.statusBarHeight)+(menuButtonInfo.top - info.statusBarHeight)
			// #endif
		}
	}
</script>

<style lang="scss">
	.navbar {
		// 完全清空样式，仅保留高度占位
		padding: 7px;
		background-color:#26fe00;
		width: 100%;
	}
</style>