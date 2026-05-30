<template>
	<view class="card-container">
		<view class="listcard" @click="handleClick">
			<view class="listcard-image">
				<!-- 有图就显示图，没图就显示一个默认小方块 -->
				<image v-if="img" :src="img" mode="aspectFill" class="round-img"></image>
				<view v-else class="default-round-img"></view>
			</view>
			<view class="listcard-content">
				<view class="listcard-content_title">{{ title }}</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default{
		name:"list-card",
		props:{
			id: Number, // 接收菜谱ID
			title: String,
			desc: String,
			img: String,
			jumpType: {
				type: String,
				default: 'detail'
			}
		},
		methods:{
			handleClick() {
				if (this.jumpType === 'detail') {
				      uni.navigateTo({
				        url: `/pages/tabbar/recipe/detail/detail?id=${this.id}`
				      });
				    } else if (this.jumpType === 'cuisine') {
				      // 修正路径：指向正确的 category-detail 页面
				      uni.navigateTo({
				        url: `/subpackages/category-detail/category-detail?cuisine=${encodeURIComponent(this.title)}`
				      });
				    } else if (this.jumpType === 'category') {
				      uni.navigateTo({
				        url: `/subpackages/category-detail/category-detail?title=${encodeURIComponent(this.title)}&desc=${encodeURIComponent(this.desc)}`
				      });
				    }
				if (!this.title) return;
				
				if (this.jumpType === 'detail') {
					this.goDetail();
				} else if (this.jumpType === 'category') {
					this.goCategoryPage();
				}
			},
			goDetail() {
				// 优先用ID跳转（对接详情接口），没有ID就用标题
				const url = this.id 
					? `/subpackages/detail/detail?id=${this.id}` 
					: `/subpackages/detail/detail?title=${encodeURIComponent(this.title)}&desc=${encodeURIComponent(this.desc)}`;
				uni.navigateTo({ url });
			},
			goCategoryPage() {
				uni.navigateTo({
					url: `/subpackages/category-detail/category-detail?title=${encodeURIComponent(this.title)}&desc=${encodeURIComponent(this.desc)}`
				});
			}
		}
	}
</script>

<style lang="scss">
	body{
		background-color: black;
	}
	.card-container {
		width: 100%;
		display: flex;
		justify-content: center;
	}
	.listcard{
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 15px 10px;
		margin: 10px;
		border-radius: 12px;
		background-color: #fff;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
		box-sizing: border-box;
		width: 100%;
		max-width: 160px; /* 适配两列布局的卡片宽度 */
		
		/* 圆形图片样式 */
		.listcard-image{
			width: 120px;
			height: 120px;
			border-radius: 50%;
			overflow: hidden;
			margin-bottom: 12px;
			.round-img {
				width: 100%;
				height: 100%;
				border-radius: 50%;
			}
		}
		
		/* 居中文字样式 */
		.listcard-content{
			text-align: center;
			.listcard-content_title{
				font-size: 20px;
				color: #333; /* 黑色标题，贴近参考图；想改回绿色就换成 green */
				font-weight: bold;
				line-height: 1.4;
			}
		}
	}
	
	/* 无图时的默认圆形占位 */
	.default-round-img {
		width: 120px;
		height: 120px;
		background-color: #f5f5f5;
		border-radius: 50%;
	}
</style>