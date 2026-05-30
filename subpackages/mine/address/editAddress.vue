<template>
  <view class="edit-address">
    <view class="form-item">
      <text class="label">收货人</text>
      <input 
        class="input" 
        v-model="form.name" 
        placeholder="请输入收货人姓名" 
        maxlength="20"
      />
    </view>
    
    <view class="form-item">
      <text class="label">联系电话</text>
      <input 
        class="input" 
        v-model="form.phone" 
        placeholder="请输入手机号码" 
        type="number"
        maxlength="11"
      />
    </view>
    
    <!-- 省份选择 -->
    <view class="form-item" @click="openProvincePicker">
      <text class="label">所在省份</text>
      <view class="picker-value" :class="{ placeholder: !form.province }">
        {{ form.province || '请选择省份' }}
      </view>
      <view class="arrow">›</view>
    </view>
    
    <!-- 城市选择 - 根据省份显示 -->
    <view class="form-item" @click="openCityPicker" :class="{ disabled: !form.province }">
      <text class="label">所在城市</text>
      <view class="picker-value" :class="{ placeholder: !form.city, disabled: !form.province }">
        {{ form.city || (form.province ? '请选择城市' : '请先选择省份') }}
      </view>
      <view class="arrow" v-if="form.province">›</view>
    </view>
    
    <!-- 区/县 - 手动输入 -->
    <view class="form-item">
      <text class="label">区/县</text>
      <input 
        class="input" 
        v-model="form.district" 
        placeholder="请输入区/县（如：南山区、海淀区）" 
        maxlength="30"
      />
      <text class="input-tip">例：南山区、朝阳区、浦东新区</text>
    </view>
    
    <view class="form-item">
      <text class="label">详细地址</text>
      <textarea 
        class="textarea" 
        v-model="form.detail" 
        placeholder="请输入详细地址，如街道、小区、门牌号"
        maxlength="100"
      />
    </view>
    
    <view class="form-item">
      <label class="checkbox-label">
        <checkbox :checked="form.isDefault" @click="toggleDefault" color="#57b867" />
        <text>设为默认地址</text>
      </label>
    </view>
    
    <button class="save-btn" @click="saveAddress">保存地址</button>
    
    <button class="delete-btn" v-if="form.id" @click="deleteAddress">删除地址</button>
    
    <!-- 省份选择弹窗 -->
    <view class="picker-mask" v-if="provincePickerVisible" @click="closeProvincePicker">
      <view class="picker-container" @click.stop>
        <view class="picker-header">
          <text class="picker-cancel" @click="closeProvincePicker">取消</text>
          <text class="picker-title">选择省份</text>
          <text class="picker-confirm" @click="confirmProvince">确定</text>
        </view>
        
        <scroll-view class="picker-scroll" scroll-y>
          <view 
            class="picker-option" 
            v-for="(item, index) in provinceList" 
            :key="index"
            :class="{ active: tempProvince === item.name }"
            @click="selectProvince(item.name)"
          >
            <text>{{ item.name }}</text>
            <text class="check-icon" v-if="tempProvince === item.name">✓</text>
          </view>
        </scroll-view>
      </view>
    </view>
    
    <!-- 城市选择弹窗 -->
    <view class="picker-mask" v-if="cityPickerVisible" @click="closeCityPicker">
      <view class="picker-container" @click.stop>
        <view class="picker-header">
          <text class="picker-cancel" @click="closeCityPicker">取消</text>
          <text class="picker-title">选择城市 - {{ form.province }}</text>
          <text class="picker-confirm" @click="confirmCity">确定</text>
        </view>
        
        <scroll-view class="picker-scroll" scroll-y>
          <view 
            class="picker-option" 
            v-for="(item, index) in currentCities" 
            :key="index"
            :class="{ active: tempCity === item.name }"
            @click="selectCity(item.name)"
          >
            <text>{{ item.name }}</text>
            <text class="check-icon" v-if="tempCity === item.name">✓</text>
          </view>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      form: {
        id: '',
        name: '',
        phone: '',
        province: '',
        city: '',
        district: '',
        detail: '',
        isDefault: false
      },
      
      provincePickerVisible: false,
      cityPickerVisible: false,
      
      tempProvince: '',
      tempCity: '',
      
      provinceList: [],
      currentCities: [],
      
      provinceMap: {}
    }
  },
  
  onLoad(options) {
    this.initRegionData();
    if (options.id) {
      this.loadAddress(options.id);
    }
  },
  
  methods: {
    initRegionData() {
      // 省份及对应城市数据
      const regionData = [
        { name: '北京市', cities: ['北京市'] },
        { name: '天津市', cities: ['天津市'] },
        { name: '上海市', cities: ['上海市'] },
        { name: '重庆市', cities: ['重庆市'] },
        { name: '河北省', cities: ['石家庄市', '唐山市', '秦皇岛市', '邯郸市', '邢台市', '保定市', '张家口市', '承德市', '沧州市', '廊坊市', '衡水市'] },
        { name: '山西省', cities: ['太原市', '大同市', '阳泉市', '长治市', '晋城市', '朔州市', '晋中市', '运城市', '忻州市', '临汾市', '吕梁市'] },
        { name: '辽宁省', cities: ['沈阳市', '大连市', '鞍山市', '抚顺市', '本溪市', '丹东市', '锦州市', '营口市', '阜新市', '辽阳市', '盘锦市', '铁岭市', '朝阳市', '葫芦岛市'] },
        { name: '吉林省', cities: ['长春市', '吉林市', '四平市', '辽源市', '通化市', '白山市', '松原市', '白城市', '延边朝鲜族自治州'] },
        { name: '黑龙江省', cities: ['哈尔滨市', '齐齐哈尔市', '鸡西市', '鹤岗市', '双鸭山市', '大庆市', '伊春市', '佳木斯市', '七台河市', '牡丹江市', '黑河市', '绥化市', '大兴安岭地区'] },
        { name: '江苏省', cities: ['南京市', '无锡市', '徐州市', '常州市', '苏州市', '南通市', '连云港市', '淮安市', '盐城市', '扬州市', '镇江市', '泰州市', '宿迁市'] },
        { name: '浙江省', cities: ['杭州市', '宁波市', '温州市', '嘉兴市', '湖州市', '绍兴市', '金华市', '衢州市', '舟山市', '台州市', '丽水市'] },
        { name: '安徽省', cities: ['合肥市', '芜湖市', '蚌埠市', '淮南市', '马鞍山市', '淮北市', '铜陵市', '安庆市', '黄山市', '滁州市', '阜阳市', '宿州市', '六安市', '亳州市', '池州市', '宣城市'] },
        { name: '福建省', cities: ['福州市', '厦门市', '莆田市', '三明市', '泉州市', '漳州市', '南平市', '龙岩市', '宁德市'] },
        { name: '江西省', cities: ['南昌市', '景德镇市', '萍乡市', '九江市', '新余市', '鹰潭市', '赣州市', '吉安市', '宜春市', '抚州市', '上饶市'] },
        { name: '山东省', cities: ['济南市', '青岛市', '淄博市', '枣庄市', '东营市', '烟台市', '潍坊市', '济宁市', '泰安市', '威海市', '日照市', '临沂市', '德州市', '聊城市', '滨州市', '菏泽市'] },
        { name: '河南省', cities: ['郑州市', '开封市', '洛阳市', '平顶山市', '安阳市', '鹤壁市', '新乡市', '焦作市', '濮阳市', '许昌市', '漯河市', '三门峡市', '南阳市', '商丘市', '信阳市', '周口市', '驻马店市'] },
        { name: '湖北省', cities: ['武汉市', '黄石市', '十堰市', '宜昌市', '襄阳市', '鄂州市', '荆门市', '孝感市', '荆州市', '黄冈市', '咸宁市', '随州市', '恩施土家族苗族自治州'] },
        { name: '湖南省', cities: ['长沙市', '株洲市', '湘潭市', '衡阳市', '邵阳市', '岳阳市', '常德市', '张家界市', '益阳市', '郴州市', '永州市', '怀化市', '娄底市', '湘西土家族苗族自治州'] },
        { name: '广东省', cities: ['广州市', '韶关市', '深圳市', '珠海市', '汕头市', '佛山市', '江门市', '湛江市', '茂名市', '肇庆市', '惠州市', '梅州市', '汕尾市', '河源市', '阳江市', '清远市', '东莞市', '中山市', '潮州市', '揭阳市', '云浮市'] },
        { name: '海南省', cities: ['海口市', '三亚市', '三沙市', '儋州市'] },
        { name: '四川省', cities: ['成都市', '自贡市', '攀枝花市', '泸州市', '德阳市', '绵阳市', '广元市', '遂宁市', '内江市', '乐山市', '南充市', '眉山市', '宜宾市', '广安市', '达州市', '雅安市', '巴中市', '资阳市', '阿坝藏族羌族自治州', '甘孜藏族自治州', '凉山彝族自治州'] },
        { name: '贵州省', cities: ['贵阳市', '六盘水市', '遵义市', '安顺市', '毕节市', '铜仁市', '黔西南布依族苗族自治州', '黔东南苗族侗族自治州', '黔南布依族苗族自治州'] },
        { name: '云南省', cities: ['昆明市', '曲靖市', '玉溪市', '保山市', '昭通市', '丽江市', '普洱市', '临沧市', '楚雄彝族自治州', '红河哈尼族彝族自治州', '文山壮族苗族自治州', '西双版纳傣族自治州', '大理白族自治州', '德宏傣族景颇族自治州', '怒江傈僳族自治州', '迪庆藏族自治州'] },
        { name: '西藏自治区', cities: ['拉萨市', '日喀则市', '昌都市', '林芝市', '山南市', '那曲市', '阿里地区'] },
        { name: '陕西省', cities: ['西安市', '铜川市', '宝鸡市', '咸阳市', '渭南市', '延安市', '汉中市', '榆林市', '安康市', '商洛市'] },
        { name: '甘肃省', cities: ['兰州市', '嘉峪关市', '金昌市', '白银市', '天水市', '武威市', '张掖市', '平凉市', '酒泉市', '庆阳市', '定西市', '陇南市', '临夏回族自治州', '甘南藏族自治州'] },
        { name: '青海省', cities: ['西宁市', '海东市', '海北藏族自治州', '黄南藏族自治州', '海南藏族自治州', '果洛藏族自治州', '玉树藏族自治州', '海西蒙古族藏族自治州'] },
        { name: '宁夏回族自治区', cities: ['银川市', '石嘴山市', '吴忠市', '固原市', '中卫市'] },
        { name: '新疆维吾尔自治区', cities: ['乌鲁木齐市', '克拉玛依市', '吐鲁番市', '哈密市', '昌吉回族自治州', '博尔塔拉蒙古自治州', '巴音郭楞蒙古自治州', '阿克苏地区', '克孜勒苏柯尔克孜自治州', '喀什地区', '和田地区', '伊犁哈萨克自治州', '塔城地区', '阿勒泰地区'] },
        { name: '内蒙古自治区', cities: ['呼和浩特市', '包头市', '乌海市', '赤峰市', '通辽市', '鄂尔多斯市', '呼伦贝尔市', '巴彦淖尔市', '乌兰察布市', '兴安盟', '锡林郭勒盟', '阿拉善盟'] },
        { name: '广西壮族自治区', cities: ['南宁市', '柳州市', '桂林市', '梧州市', '北海市', '防城港市', '钦州市', '贵港市', '玉林市', '百色市', '贺州市', '河池市', '来宾市', '崇左市'] },
        { name: '香港特别行政区', cities: ['香港岛', '九龙', '新界'] },
        { name: '澳门特别行政区', cities: ['澳门半岛', '氹仔岛', '路环岛'] },
        { name: '台湾省', cities: ['台北市', '高雄市', '新北市', '台中市', '台南市', '桃园市', '基隆市', '新竹市', '嘉义市'] }
      ];
      
      this.provinceList = regionData;
      
      // 构建省份到城市的映射
      for (let item of regionData) {
        this.provinceMap[item.name] = item.cities.map(city => ({ name: city }));
      }
    },
    
    // 打开省份选择器
    openProvincePicker() {
      this.tempProvince = this.form.province;
      this.provincePickerVisible = true;
    },
    
    // 关闭省份选择器
    closeProvincePicker() {
      this.provincePickerVisible = false;
    },
    
    // 选择省份
    selectProvince(provinceName) {
      this.tempProvince = provinceName;
    },
    
    // 确认省份
    confirmProvince() {
      if (this.tempProvince) {
        this.form.province = this.tempProvince;
        // 清空之前选择的城市
        this.form.city = '';
        this.tempCity = '';
        // 更新当前城市列表
        this.currentCities = this.provinceMap[this.form.province] || [];
      }
      this.closeProvincePicker();
    },
    
    // 打开城市选择器
    openCityPicker() {
      if (!this.form.province) {
        uni.showToast({ title: '请先选择省份', icon: 'none' });
        return;
      }
      this.tempCity = this.form.city;
      this.currentCities = this.provinceMap[this.form.province] || [];
      this.cityPickerVisible = true;
    },
    
    // 关闭城市选择器
    closeCityPicker() {
      this.cityPickerVisible = false;
    },
    
    // 选择城市
    selectCity(cityName) {
      this.tempCity = cityName;
    },
    
    // 确认城市
    confirmCity() {
      if (this.tempCity) {
        this.form.city = this.tempCity;
      }
      this.closeCityPicker();
    },
    
    loadAddress(id) {
      const addresses = uni.getStorageSync('addressList') || [];
      const address = addresses.find(item => item.id == id);
      if (address) {
        this.form = { ...address };
      }
    },
    
    toggleDefault() {
      this.form.isDefault = !this.form.isDefault;
    },
    
    saveAddress() {
      if (!this.form.name) {
        uni.showToast({ title: '请输入收货人姓名', icon: 'none' });
        return;
      }
      if (!this.form.phone) {
        uni.showToast({ title: '请输入手机号码', icon: 'none' });
        return;
      }
      const phoneReg = /^1[3-9]\d{9}$/;
      if (!phoneReg.test(this.form.phone)) {
        uni.showToast({ title: '请输入正确的11位手机号码', icon: 'none' });
        return;
      }
      if (!this.form.province) {
        uni.showToast({ title: '请选择省份', icon: 'none' });
        return;
      }
      if (!this.form.city) {
        uni.showToast({ title: '请选择城市', icon: 'none' });
        return;
      }
      if (!this.form.district) {
        uni.showToast({ title: '请输入区/县', icon: 'none' });
        return;
      }
      if (!this.form.detail) {
        uni.showToast({ title: '请输入详细地址', icon: 'none' });
        return;
      }
      
      let addresses = uni.getStorageSync('addressList') || [];
      
      if (this.form.isDefault) {
        addresses.forEach(item => {
          item.isDefault = false;
        });
      }
      
      let savedAddress = null;
      
      if (this.form.id) {
        const index = addresses.findIndex(item => item.id == this.form.id);
        if (index !== -1) {
          addresses[index] = { ...this.form };
          savedAddress = addresses[index];
          uni.showToast({ title: '修改成功', icon: 'success' });
        }
      } else {
        this.form.id = Date.now().toString();
        if (addresses.length === 0) {
          this.form.isDefault = true;
        }
        addresses.push(this.form);
        savedAddress = this.form;
        uni.showToast({ title: '添加成功', icon: 'success' });
      }
      
      uni.setStorageSync('addressList', addresses);
      
      const pages = getCurrentPages();
      const prevPage = pages[pages.length - 2];
      
      setTimeout(() => {
        if (prevPage && prevPage.$vm) {
          prevPage.$vm.selectedAddress = savedAddress;
        }
        uni.navigateBack();
      }, 1500);
    },
    
    deleteAddress() {
      uni.showModal({
        title: '提示',
        content: '确定要删除这个地址吗？',
        success: (res) => {
          if (res.confirm) {
            let addresses = uni.getStorageSync('addressList') || [];
            const index = addresses.findIndex(item => item.id == this.form.id);
            if (index !== -1) {
              addresses.splice(index, 1);
              if (this.form.isDefault && addresses.length > 0) {
                addresses[0].isDefault = true;
              }
              uni.setStorageSync('addressList', addresses);
              uni.showToast({ title: '删除成功', icon: 'success' });
              setTimeout(() => {
                uni.navigateBack();
              }, 1500);
            }
          }
        }
      });
    }
  }
}
</script>

<style scoped>
.edit-address {
  min-height: 100vh;
  background-color: #f8f8f8;
  padding: 30rpx;
  padding-bottom: 60rpx;
}

.form-item {
  background-color: white;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  position: relative;
}

.form-item.disabled {
  opacity: 0.6;
}

.label {
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
  display: block;
  margin-bottom: 20rpx;
}

.input {
  width: 100%;
  font-size: 28rpx;
  color: #666;
  border-bottom: 1rpx solid #f0f0f0;
  padding: 20rpx 0;
}

.input-tip {
  display: block;
  font-size: 22rpx;
  color: #999;
  margin-top: 10rpx;
}

.picker-value {
  width: 100%;
  font-size: 28rpx;
  color: #333;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.picker-value.placeholder {
  color: #ccc;
}

.picker-value.disabled {
  color: #ccc;
}

.arrow {
  position: absolute;
  right: 30rpx;
  top: 50%;
  transform: translateY(-50%);
  font-size: 40rpx;
  color: #ccc;
}

.textarea {
  width: 100%;
  font-size: 28rpx;
  color: #666;
  min-height: 150rpx;
  padding: 20rpx 0;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 15rpx;
  font-size: 28rpx;
  color: #333;
}

.save-btn {
  margin-top: 40rpx;
  background: linear-gradient(135deg, #57b867 0%, #3d8b40 100%);
  color: white;
  border: none;
  border-radius: 50rpx;
  font-size: 32rpx;
  padding: 30rpx;
}

.save-btn:active {
  transform: scale(0.98);
}

.delete-btn {
  margin-top: 30rpx;
  background-color: white;
  color: #ff6b6b;
  border: 1rpx solid #ff6b6b;
  border-radius: 50rpx;
  font-size: 32rpx;
  padding: 30rpx;
}

.delete-btn:active {
  transform: scale(0.98);
}

.picker-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 999;
}

.picker-container {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: white;
  border-top-left-radius: 20rpx;
  border-top-right-radius: 20rpx;
  max-height: 70vh;
}

.picker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #eee;
}

.picker-cancel {
  font-size: 28rpx;
  color: #999;
}

.picker-title {
  font-size: 30rpx;
  color: #333;
  font-weight: bold;
}

.picker-confirm {
  font-size: 28rpx;
  color: #57b867;
  font-weight: bold;
}

.picker-scroll {
  max-height: 500rpx;
  padding: 20rpx 0;
}

.picker-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 25rpx 40rpx;
  border-bottom: 1rpx solid #f5f5f5;
  font-size: 28rpx;
  color: #333;
}

.picker-option.active {
  background-color: #e8f5e8;
  color: #57b867;
}

.picker-option .check-icon {
  color: #57b867;
  font-size: 32rpx;
  font-weight: bold;
}
</style>