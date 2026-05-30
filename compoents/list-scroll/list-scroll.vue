<template>
	<view class="scroll">
		<scroll-view class="list-scroll" scroll-y>
			<slot></slot>
		</scroll-view>
	</view>
</template>

<script>
	export default{
		name:"list-scroll"
	}
</script>

<style lang="scss">
	.scroll {
		/* 让 .scroll 占满父容器（list-scroll）的 flex: 1 空间 */
		height: 100%;
		background-color: #f5f5f5;
	}
	.list-scroll {
		height: 100%;
		background-color: #f5f5f5;
	}
</style>