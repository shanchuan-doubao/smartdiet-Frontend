<script>
	    import '@/api/pay.js';
	    import '@/api/cart.js';
	    import '@/api/home.js';
	    import '@/api/user.js';
	    import '@/api/order.js';
	    import '@/api/detail.js';
	    import '@/api/recipe.js';
	    import '@/api/setting.js';
	    import '@/api/agriculture.js';
	import axios from'axios';
	export default {
		onLaunch: function() {
			console.log('App Launch')
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style lang="scss">
	/*每个页面公共css */
	page{
		font-family: 'MyFont',sans-serif;
	}
</style>
