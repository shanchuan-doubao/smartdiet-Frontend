<template>
  <view class="container" style="background: url(/static/beijing.png) center center / cover no-repeat;">
    <!-- 顶部切换tab -->
    <view class="top-tabs">
      <view 
        class="tab-item" 
        :class="{ active: currentPage === 'healthData' }"
        @click="switchPage('healthData')"
      >
        健康数据
      </view>
      <view 
        class="tab-item" 
        :class="{ active: currentPage === 'recipe' }"
        @click="switchPage('recipe')"
      >
        智能食谱
      </view>
    </view>

    <!-- 健康数据页面 -->
    <view class="health-data-page" v-if="currentPage === 'healthData'">
      <view class="header">
        <view class="title-wrap">
          <view class="title-click" @click="toggleModule">
            <text class="main-title">{{ currentModule === 'oxygen' ? '血氧饱和度' : '心率' }}</text>
            <text class="arrow">▼</text>
          </view>
          <picker 
            mode="date" 
            :value="selectedDate" 
            @change="onDateChange" 
            start="2020-01-01" 
            end="2030-12-31"
          >
            <view class="date-picker">
              <text>{{ formatDate(selectedDate) }}</text>
              <text class="arrow">▼</text>
            </view>
          </picker>
        </view>
        <view class="more-btn">⋮</view>
      </view>

      <view class="tabs">
        <view 
          class="tab-item" 
          :class="{ active: currentTab === 'day' }"
          @click="switchTab('day')"
        >
          日
        </view>
        <view 
          class="tab-item" 
          :class="{ active: currentTab === 'week' }"
          @click="switchTab('week')"
        >
          周
        </view>
        <view 
          class="tab-item" 
          :class="{ active: currentTab === 'month' }"
          @click="switchTab('month')"
        >
          月
        </view>
      </view>

     <view class="chart-area" v-if="currentModule === 'oxygen'">
       <qiun-data-charts 
         type="line" 
         :chartData="oxygenChartData" 
         :opts="currentTab === 'month' ? scrollableOpts : baseOpts"
         :ontouch="currentTab === 'month'"
         canvas2d 
       />
     </view>
      
      <view class="current-step" v-if="currentModule === 'oxygen' || currentModule === 'heartRate'">
        <text class="step-title">今日步数</text>
        <text class="step-num">{{ healthData.step.current }}</text>
        <text class="step-unit">步</text>
      </view>

      <view class="environmental-data" v-if="currentModule === 'oxygen' || currentModule === 'heartRate'">
        <view class="env-item">
          <text class="env-label">温度</text>
          <text class="env-value">{{ healthData.temperature.current }}°C</text>
        </view>
        <view class="env-item">
          <text class="env-label">湿度</text>
          <text class="env-value">{{ healthData.humidity.current }}%</text>
        </view>
        <view class="env-item">
          <text class="env-label">气压</text>
          <text class="env-value">101.3 kPa</text>
        </view>
      </view>

      <view class="heart-rate-module" v-if="currentModule === 'heartRate'">
        <view class="current-heart-rate">
          <text class="rate">{{ healthData.heartRate.current }}</text>
          <text class="unit">次/分</text>
          <text class="time">{{ formatDate(selectedDate) }} {{ currentTime }}</text>
        </view>

        <view class="chart-area">
          <qiun-data-charts 
            type="line" 
            :chartData="heartChartData" 
            :opts="currentTab === 'month' ? scrollableOpts : baseOpts"
            :ontouch="currentTab === 'month'"
            canvas2d 
          />
        </view>

        <view class="overview-card">
          <view class="card-title">
            <view class="icon"></view>
            <text>{{ currentTab === 'day' ? '今日概览' : currentTab === 'week' ? '本周概览' : '本月概览' }}</text>
          </view>
          <view class="overview-grid">
            <view class="overview-item">
              <text class="value">{{ getHeartRateRange() }}</text>
              <text class="label">{{ currentTab === 'day' ? '心率范围 次/分' : currentTab === 'week' ? '周内心率范围 次/分' : '月内心率范围 次/分' }}</text>
            </view>
            <view class="overview-item">
              <text class="value">{{ getHeartRateAvg() }}</text>
              <text class="label">{{ currentTab === 'day' ? '平均心率 次/分' : currentTab === 'week' ? '周平均心率 次/分' : '月平均心率 次/分' }}</text>
            </view>
            <view class="overview-item" v-if="currentTab === 'day'">
              <text class="value">--</text>
              <text class="label">静息心率 次/分</text>
            </view>
            <view class="overview-item" v-if="currentTab === 'day'">
              <text class="value">--</text>
              <text class="label">睡眠平均心率 次/分</text>
            </view>
          </view>
        </view>

        <view class="range-card">
          <view class="card-title">
            <view class="icon range-icon"></view>
            <text>心率区间</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 智能食谱页面 -->
    <view class="daily-recipe-page" v-if="currentPage === 'recipe'">
      <view class="title">智能健康食谱生成</view>

      <view class="card">
        <text class="card-title">你的身体信息</text>

        <view class="item">
          <text>身高 (cm)</text>
          <input 
            type="number" 
            v-model="userInfo.height" 
            placeholder="请输入身高"
            class="input"
            @input="saveUserInfoToStorage"
          />
        </view>

        <view class="item">
          <text>体重 (kg)</text>
          <input 
            type="number" 
            v-model="userInfo.weight" 
            placeholder="请输入体重"
            class="input"
            @input="saveUserInfoToStorage"
          />
        </view>

        <view class="item">
          <text>年龄</text>
          <input 
            type="number" 
            v-model="userInfo.age" 
            placeholder="请输入年龄"
            class="input"
            @input="saveUserInfoToStorage"
          />
        </view>

        <view class="item">
          <text>性别</text>
          <picker 
            mode="selector" 
            :range="genderList" 
            :value="userInfo.genderIndex"
            @change="onGenderChange"
            class="picker"
          >
            <text class="picker-text">{{ genderList[userInfo.genderIndex] }}</text>
          </picker>
        </view>
        
        <view class="item">
          <text>忌口</text>
          <input 
            type="text" 
            v-model="userInfo.allergies" 
            placeholder="请输入忌口"
            class="input"
            @input="saveUserInfoToStorage"
          />
        </view>
        
        <view class="item">
          <text>偏好</text>
          <input 
            type="text" 
            v-model="userInfo.favoriteCuisine" 
            placeholder="请输入偏好"
            class="input"
            @input="saveUserInfoToStorage"
          />
        </view>
        
        <view class="item">
          <text>目标</text>
          <picker 
            mode="selector" 
            :range="aimList" 
            :value="userInfo.aimIndex"
            @change="onAimChange"
            class="picker"
          >
            <text class="picker-text">{{ aimList[userInfo.aimIndex] }}</text>
          </picker>
        </view>

        <button @click="generateRecipe" class="calc-btn">计算BMI & 生成食谱</button>
        <button @click="resetUserInfo" class="reset-btn">重置</button>
      </view>

      <view class="card bmi-card" v-if="bmi > 0">
        <text class="bmi-title">你的BMI指数</text>
        <text class="bmi-value">{{ bmi.toFixed(1) }}</text>
        <text class="bmi-desc">{{ bmiDesc }}</text>
      </view>

      <view class="card recipe-card" v-if="recipeData.breakfast.name">
        <text class="recipe-title">今日推荐食谱（总卡路里：{{ totalCalorie }} kcal）</text>

        <view class="meal-item" @click="goToDetail(recipeData.breakfast)">
          <text class="meal-name">早餐</text>
          <text class="food">{{ recipeData.breakfast.name }}</text>
          <text class="calorie">{{ recipeData.breakfast.calorie }} kcal</text>
        </view>

        <view class="meal-item" @click="goToDetail(recipeData.lunch)">
          <text class="meal-name">午餐</text>
          <text class="food">{{ recipeData.lunch.name }}</text>
          <text class="calorie">{{ recipeData.lunch.calorie }} kcal</text>
        </view>

        <view class="meal-item" @click="goToDetail(recipeData.dinner)">
          <text class="meal-name">晚餐</text>
          <text class="food">{{ recipeData.dinner.name }}</text>
          <text class="calorie">{{ recipeData.dinner.calorie }} kcal</text>
        </view>
        <view class="meal-item" @click="goToDetail(recipeData.fruit)">
          <text class="meal-name">水果</text>
          <text class="food">{{ recipeData.fruit.name || '暂无推荐' }}</text>
          <text class="calorie">{{ recipeData.fruit.calorie || 0 }} kcal</text>
        </view>

        <button @click="saveRecipe" class="save-btn">保存今日食谱</button>
      </view>
    </view>
  </view>
</template>

<script>
import { saveUserInfo, saveHealthData, getDailyRecipe } from '@/api/daily.js';
import { getRecipeList } from '@/api/home.js';

export default {
  data() {
    return {
      currentPage: 'healthData',
      oxygenChartData: {},
      heartChartData: {},
      currentModule: 'oxygen',
      selectedDate: new Date().toISOString().split('T')[0],
      currentTab: 'day',
      currentTime: `${new Date().getHours().toString().padStart(2, '0')}:${new Date().getMinutes().toString().padStart(2, '0')}`,
      
      healthData: {
        oxygen: {
          current: 97,
          day: Array(24).fill(null),
          week: [97, 98, 96, 97, 98, 96, 97],
          month: Array(30).fill(97)
        },
        heartRate: {
          current: 72,
          day: Array(24).fill(null),
          week: [68, 70, 72, 71, 73, 69, 70],
          month: Array(30).fill(70)
        },
        step: {
          current: 10,
          day: Array(24).fill(null)
        },
        temperature: {
          current: 25,
          day: Array(24).fill(null)
        },
        humidity: {
          current: 60,
          day: Array(24).fill(null)
        }
      },
      
      userInfo: {
        height: '',
        weight: '',
        age: '',
        genderIndex: 0,
        gender: '男',
        allergies: '',
        favoriteCuisine: '',
        aimIndex: 0,
        aim: '增肌',
      },
      genderList: ['男', '女'],
      aimList: ['增肌', '减脂', '维持健康'],
      bmi: 0,
      bmiDesc: '',
      recipeData: {
        breakfast: { name: '', calorie: 0, id: null },
        lunch: { name: '', calorie: 0, id: null },
        dinner: { name: '', calorie: 0, id: null },
        fruit: { name: '', calorie: 0, id: null } 
      },
      
      allRecipeList: [],
      recipeNameToIdMap: {},
      isMapLoaded: false,
      
      timeUpdater: null,
      deviceId: '',
      
      // 小时数据收集器 - 用于合并同一小时内的所有数据
      hourDataCollector: {},
      // 累积超时时间（毫秒）- 3秒无新数据则发送
      accumulateTimeout: 3000,
      // 最大等待时间（毫秒）- 10分钟后强制发送
      maxWaitTime: 600000,
      
      debugStats: {
        totalReceived: 0,
        parsedHeartRate: 0,
        parsedSPO2: 0,
        parsedStep: 0,
        parsedTemperature: 0,
        parsedHumidity: 0,
        totalSent: 0,
        mergedCount: 0
      },
	  baseOpts: { color: ['#52c41a'] },
	  scrollableOpts: {
	    color: ['#52c41a'],
	    enableScroll: true,
	    xAxis: { itemCount: 7, scrollShow: true }
	  }
    };
	
  },
  
  onLoad() {
    this.getDeviceId();
    this.loadRecipeMap();
    this.loadUserInfoFromStorage();
    
    this.bluetoothDataUpdate = (rawData) => {
      console.log("=== 收到蓝牙原始数据：", rawData);
      
      this.debugStats.totalReceived++;
      
      const parsedData = this.parseBluetoothData(rawData);
      console.log("解析后的数据：", parsedData);
      
      if (!parsedData) {
        console.log("无法解析蓝牙数据，跳过处理");
        return;
      }
      
      const now = new Date();
      const hour = now.getHours();
      
      // 更新UI显示
      this.updateUIDisplay(parsedData, hour, now);
      
      // 收集小时数据（合并到同一行）
      this.collectHourlyData(parsedData, now);
    };

    uni.$on("bluetoothDataUpdate", this.bluetoothDataUpdate);
    this.startTimer();
  },

  onUnload() {
    uni.$off("bluetoothDataUpdate", this.bluetoothDataUpdate);
    this.stopTimer();
    
    // 清理所有小时收集器的定时器
    for (const key in this.hourDataCollector) {
      if (this.hourDataCollector[key].timer) {
        clearTimeout(this.hourDataCollector[key].timer);
      }
    }
  },

  computed: {
    totalCalorie() {
      return (this.recipeData.breakfast?.calorie || 0) + 
             (this.recipeData.lunch?.calorie || 0) + 
             (this.recipeData.dinner?.calorie || 0) + 
             (this.recipeData.fruit?.calorie || 0);
    }
  },
  
  onReady() {
    this.refreshAllCharts();
  },
  
  methods: {
    // ========== 更新UI显示 ==========
    updateUIDisplay(parsedData, hour, now) {
      // 更新心率显示
      if (parsedData.heartRate !== undefined && parsedData.heartRate !== null) {
        const hr = parsedData.heartRate;
        if (hr >= 30 && hr <= 200) {
          this.healthData.heartRate.current = hr;
          this.healthData.heartRate.day.splice(hour, 1, hr);
          console.log("✓ UI更新心率:", hr);
          this.debugStats.parsedHeartRate++;
        }
      }

      // 更新血氧显示
      if (parsedData.spo2 !== undefined && parsedData.spo2 !== null) {
        const spo2 = parsedData.spo2;
        if (spo2 >= 70 && spo2 <= 100) {
          this.healthData.oxygen.current = spo2;
          this.healthData.oxygen.day.splice(hour, 1, spo2);
          console.log("✓ UI更新血氧:", spo2);
          this.debugStats.parsedSPO2++;
        }
      }
      
      // 更新步数显示
      if (parsedData.step !== undefined && parsedData.step !== null) {
        const step = parsedData.step;
        if (step >= 0 && step <= 100000) {
          this.healthData.step.current = step;
          console.log("✓ UI更新步数:", step);
          this.debugStats.parsedStep++;
          if (this.currentTab === 'day') {
            this.healthData.step.day.splice(hour, 1, step);
          }
        }
      }

      // 更新温度显示
      if (parsedData.temperature !== undefined && parsedData.temperature !== null) {
        const temp = parsedData.temperature;
        if (temp >= -20 && temp <= 50) {
          this.healthData.temperature.current = temp;
          this.healthData.temperature.day.splice(hour, 1, temp);
          console.log("✓ UI更新温度:", temp);
          this.debugStats.parsedTemperature++;
        }
      }

      // 更新湿度显示
      if (parsedData.humidity !== undefined && parsedData.humidity !== null) {
        const hum = parsedData.humidity;
        if (hum >= 0 && hum <= 100) {
          this.healthData.humidity.current = hum;
          this.healthData.humidity.day.splice(hour, 1, hum);
          console.log("✓ UI更新湿度:", hum);
          this.debugStats.parsedHumidity++;
        }
      }

      // 刷新图表
      this.refreshAllCharts();
    },
    
    // ========== 小时数据收集器（合并数据到同一行） ==========
    collectHourlyData(parsedData, now) {
      const hour = now.getHours();
      const dateStr = now.toISOString().split('T')[0];
      const hourKey = `${dateStr}_${hour}`;
      
      // 初始化当前小时的数据收集器
      if (!this.hourDataCollector[hourKey]) {
        this.hourDataCollector[hourKey] = {
          heartRate: null,
          spo2: null,
          stepCount: null,
          temperature: null,
          humidity: null,
          pressure: 101.3,
          startTime: now,
          timer: null,
          dataCount: 0
        };
        
        // 设置最大等待定时器（10分钟后强制发送）
        this.hourDataCollector[hourKey].timer = setTimeout(() => {
          console.log(`⏰ 小时 ${hourKey} 数据收集超时，强制发送`);
          this.flushHourData(hourKey);
        }, this.maxWaitTime);
      }
      
      const hourData = this.hourDataCollector[hourKey];
      let hasUpdate = false;
      
      // 更新心率数据
      if (parsedData.heartRate !== undefined && parsedData.heartRate !== null) {
        const hr = parsedData.heartRate;
        if (hr >= 30 && hr <= 200) {
          hourData.heartRate = hr;
          hasUpdate = true;
        }
      }
      
      // 更新血氧数据
      if (parsedData.spo2 !== undefined && parsedData.spo2 !== null) {
        const spo2 = parsedData.spo2;
        if (spo2 >= 70 && spo2 <= 100) {
          hourData.spo2 = spo2;
          hasUpdate = true;
        }
      }
      
      // 更新步数数据
      if (parsedData.step !== undefined && parsedData.step !== null) {
		  this.healthData.step.current = parsedData.step;
        const step = parsedData.step;
        if (step >= 0 && step <= 100000) {
          hourData.stepCount = step;
          hasUpdate = true;
        }
      }
      
      // 更新温度数据
      if (parsedData.temperature !== undefined && parsedData.temperature !== null) {
        const temp = parsedData.temperature;
        if (temp >= -20 && temp <= 50) {
          hourData.temperature = temp;
          hasUpdate = true;
        }
      }
      
      // 更新湿度数据
      if (parsedData.humidity !== undefined && parsedData.humidity !== null) {
        const hum = parsedData.humidity;
        if (hum >= 0 && hum <= 100) {
          hourData.humidity = hum;
          hasUpdate = true;
        }
      }
      
      // 统计已收集的数据类型数量
      let collectedCount = 0;
      if (hourData.heartRate !== null) collectedCount++;
      if (hourData.spo2 !== null) collectedCount++;
      if (hourData.stepCount !== null) collectedCount++;
      if (hourData.temperature !== null) collectedCount++;
      if (hourData.humidity !== null) collectedCount++;
      hourData.dataCount = collectedCount;
      
      // 检查是否收集到了所有5个数据字段
      const hasAllFields = hourData.heartRate !== null && 
                           hourData.spo2 !== null && 
                           hourData.stepCount !== null &&
                           hourData.temperature !== null && 
                           hourData.humidity !== null;
      
      // 如果收集到了所有字段，立即发送
      if (hasAllFields && hasUpdate) {
        console.log(` 小时 ${hourKey} 已收集全部5项数据，立即发送`);
        this.flushHourData(hourKey);
      } else if (hasUpdate) {
        console.log(` 小时 ${hourKey} 当前收集进度: ${collectedCount}/5`);
        
        // 重置累积定时器（3秒无新数据则发送当前累积的数据）
        this.resetHourTimer(hourKey);
      }
    },
    
    // 重置小时定时器
    resetHourTimer(hourKey) {
      const hourData = this.hourDataCollector[hourKey];
      if (!hourData) return;
      
      if (hourData.timer) {
        clearTimeout(hourData.timer);
      }
      
      // 设置新的定时器，3秒后发送当前累积的数据
      hourData.timer = setTimeout(() => {
        console.log(`⏰ 小时 ${hourKey} 累积超时（3秒无新数据），发送当前数据`);
        this.flushHourData(hourKey);
      }, this.accumulateTimeout);
    },
    
  // 发送小时数据 - 修改为驼峰命名
  flushHourData(hourKey) {
    const hourData = this.hourDataCollector[hourKey];
    if (!hourData) return;
    
    // 清除定时器
    if (hourData.timer) {
      clearTimeout(hourData.timer);
    }
    
    // 检查是否有任何有效数据
    const hasAnyData = hourData.heartRate !== null || 
                       hourData.spo2 !== null || 
                       hourData.stepCount !== null ||
                       hourData.temperature !== null || 
                       hourData.humidity !== null;
    
    if (!hasAnyData) {
      console.log(`小时 ${hourKey} 无有效数据，跳过发送`);
      delete this.hourDataCollector[hourKey];
      return;
    }
    
    // 格式化时间
    const timeStr = `${hourData.startTime.getHours().toString().padStart(2, '0')}:${hourData.startTime.getMinutes().toString().padStart(2, '0')}:${hourData.startTime.getSeconds().toString().padStart(2, '0')}`;
    
    // 使用驼峰命名，与后端 HealthDataRequest 字段名一致
    const finalSendData = {
      date: hourData.startTime.toISOString().split('T')[0],
      time: timeStr,
      deviceId: this.deviceId,
      heartRate: hourData.heartRate,      // 驼峰命名
      spo2: hourData.spo2,
      stepCount: hourData.stepCount,      // 驼峰命名
      temperature: hourData.temperature,
      humidity: hourData.humidity,
      pressure: hourData.pressure || 101.3
    };
    
    // 移除 null 或 undefined 的字段
    Object.keys(finalSendData).forEach(key => {
      if (finalSendData[key] === null || finalSendData[key] === undefined) {
        delete finalSendData[key];
      }
    });
    
    console.log(' 发送完整小时数据:', JSON.stringify(finalSendData, null, 2));
    console.log(' 数据详情:', {
      heartRate: hourData.heartRate,
      spo2: hourData.spo2,
      stepCount: hourData.stepCount,
      temperature: hourData.temperature,
      humidity: hourData.humidity
    });
    
    this.debugStats.totalSent++;
    this.debugStats.mergedCount++;
    
    // 发送到后端
    saveHealthData(finalSendData)
      .then(res => {
        console.log('✅ 数据保存成功', res);
      })
      .catch(err => {
        console.error('❌ 数据保存失败', err);
        
        if (err.statusCode === 500) {
          uni.showToast({
            title: '服务器内部错误，请稍后再试',
            icon: 'none',
            duration: 2000
          });
        } else if (err.statusCode === 400) {
          uni.showToast({
            title: '数据格式错误',
            icon: 'none',
            duration: 2000
          });
        } else {
          uni.showToast({
            title: '数据同步失败',
            icon: 'none',
            duration: 2000
          });
        }
      });
    
    // 清理
    delete this.hourDataCollector[hourKey];
  },
    
    // ========== 蓝牙数据解析（增强版） ==========
    parseBluetoothData(rawData) {
      if (!rawData) {
        console.log("蓝牙数据为空");
        return null;
      }
      
      const result = {};
      
      // 处理对象类型数据
      if (typeof rawData === 'object') {
        // 心率解析
        const heartRateFields = ['heartRate', 'heart_rate', 'hr', 'HeartRate', 'HR', 'pulse', 'Pulse', 'bpm', 'BPM'];
        for (const field of heartRateFields) {
          if (rawData.hasOwnProperty(field) && rawData[field] !== undefined && rawData[field] !== null) {
            const value = this.extractNumber(rawData[field]);
            if (value !== null) {
              result.heartRate = value;
              break;
            }
          }
        }
        
        // 血氧解析
        const spo2Fields = ['spo2', 'SpO2', 'oxygen', 'o2', 'O2', 'saturation', 'Saturation', 'bloodOxygen'];
        for (const field of spo2Fields) {
          if (rawData.hasOwnProperty(field) && rawData[field] !== undefined && rawData[field] !== null) {
            const value = this.extractNumber(rawData[field]);
            if (value !== null) {
              result.spo2 = value;
              break;
            }
          }
        }
        
        // 步数解析
        const stepFields = ['step', 'stepCount', 'steps', 'Step', 'Steps', 'StepCount', 'todaySteps', 'step_count', 'currentStep'];
        for (const field of stepFields) {
          if (rawData.hasOwnProperty(field) && rawData[field] !== undefined && rawData[field] !== null) {
            const value = this.extractNumber(rawData[field]);
            if (value !== null) {
              result.step = value;
              console.log(`✓ 解析到步数(${field}):`, value);
              break;
            }
          }
        }
        
        // 温度解析
        const tempFields = ['temperature', 'temp', 'Temperature', 'Temp', 'T', 'currentTemp', 'temperature_c', 'temp_c'];
        for (const field of tempFields) {
          if (rawData.hasOwnProperty(field) && rawData[field] !== undefined && rawData[field] !== null) {
            const value = this.extractNumber(rawData[field]);
            if (value !== null) {
              result.temperature = value;
              break;
            }
          }
        }
        
        // 湿度解析
        const humFields = ['humidity', 'hum', 'Humidity', 'Hum', 'H', 'currentHum', 'relativeHumidity'];
        for (const field of humFields) {
          if (rawData.hasOwnProperty(field) && rawData[field] !== undefined && rawData[field] !== null) {
            const value = this.extractNumber(rawData[field]);
            if (value !== null) {
              result.humidity = value;
              break;
            }
          }
        }
        
        console.log("=== 解析结果 ===");
        console.log("心率:", result.heartRate);
        console.log("血氧:", result.spo2);
        console.log("步数:", result.step);
        console.log("温度:", result.temperature);
        console.log("湿度:", result.humidity);
        
        return Object.keys(result).length > 0 ? result : null;
      }
      
      // 处理字符串类型数据
      if (typeof rawData === 'string') {
        let cleanData = rawData.replace(/\n/g, ' ').replace(/\r/g, ' ').replace(/\s+/g, ' ').trim();
        
        // 解析步数
        const stepPatterns = [
			/AutoSend:\s*Step\s*:?\s*([0-9]+)/i, 
            /Step\s*today\s*:?\s*([0-9]+)/i, 
            /Step\s*:?\s*([0-9]+)/i
        ];
        
        for (const pattern of stepPatterns) {
          const match = cleanData.match(pattern);
          if (match && match[1]) {
            const stepValue = parseInt(match[1]);
            if (!isNaN(stepValue)) {
              result.step = stepValue;
              break;
            }
          }
        }
        
        // 解析心率
        const hrPatterns = [
          /HR\s*:?\s*([0-9]+)/i,
          /Heart\s*Rate\s*:?\s*([0-9]+)/i,
          /Pulse\s*:?\s*([0-9]+)/i,
          /心率[：:]\s*([0-9]+)/,
          /heart\s*rate[：:]\s*([0-9]+)/i
        ];
        
        for (const pattern of hrPatterns) {
          const match = cleanData.match(pattern);
          if (match && match[1]) {
            const hrValue = parseInt(match[1]);
            if (!isNaN(hrValue)) {
              result.heartRate = hrValue;
              break;
            }
          }
        }
        
        // 解析血氧
        const spo2Patterns = [
          /SpO2\s*:?\s*([0-9]+)/i,
          /O2\s*:?\s*([0-9]+)/i,
          /血氧[：:]\s*([0-9]+)/,
          /oxygen[：:]\s*([0-9]+)/i
        ];
        
        for (const pattern of spo2Patterns) {
          const match = cleanData.match(pattern);
          if (match && match[1]) {
            const spo2Value = parseInt(match[1]);
            if (!isNaN(spo2Value)) {
              result.spo2 = spo2Value;
              break;
            }
          }
        }
        
        // 解析温度
        const tempPatterns = [
          /温度[：:]\s*([0-9.]+)/,
          /temperature[：:]\s*([0-9.]+)/i,
          /temp[：:]\s*([0-9.]+)/i
        ];
        
        for (const pattern of tempPatterns) {
          const match = cleanData.match(pattern);
          if (match && match[1]) {
            const tempValue = parseFloat(match[1]);
            if (!isNaN(tempValue)) {
              result.temperature = tempValue;
              break;
            }
          }
        }
        
        // 解析湿度
        const humPatterns = [
          /湿度[：:]\s*([0-9.]+)/,
          /humidity[：:]\s*([0-9.]+)/i,
          /hum[：:]\s*([0-9.]+)/i
        ];
        
        for (const pattern of humPatterns) {
          const match = cleanData.match(pattern);
          if (match && match[1]) {
            const humValue = parseFloat(match[1]);
            if (!isNaN(humValue)) {
              result.humidity = humValue;
              break;
            }
          }
        }
        
        console.log("=== 解析结果 ===");
        console.log("心率:", result.heartRate);
        console.log("血氧:", result.spo2);
        console.log("步数:", result.step);
        console.log("温度:", result.temperature);
        console.log("湿度:", result.humidity);
        
        return Object.keys(result).length > 0 ? result : null;
      }
      
      return null;
    },
    
    extractNumber(value) {
      if (value === null || value === undefined) return null;
      if (typeof value === 'number') return value;
      if (typeof value === 'string') {
        const num = parseFloat(value);
        return isNaN(num) ? null : num;
      }
      return null;
    },
    
    getDeviceId() {
      try {
        if (uni.getSystemInfoSync) {
          const systemInfo = uni.getSystemInfoSync();
          this.deviceId = systemInfo.deviceId || systemInfo.model + '_' + Date.now();
        }
        if (!this.deviceId) {
          this.deviceId = 'device_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
          uni.setStorageSync('deviceId', this.deviceId);
        }
        console.log('获取到的设备ID:', this.deviceId);
      } catch (e) {
        console.error('获取设备ID失败:', e);
        this.deviceId = 'temp_device_' + Date.now();
      }
    },
    
    startTimer() {
      this.timeUpdater = setInterval(() => {
        this.currentTime = `${new Date().getHours().toString().padStart(2, '0')}:${new Date().getMinutes().toString().padStart(2, '0')}`;
      }, 60000);
    },
    
    stopTimer() {
      if (this.timeUpdater) {
        clearInterval(this.timeUpdater);
        this.timeUpdater = null;
      }
    },
    
    async loadRecipeMap() {
      try {
        const res = await getRecipeList('');
        if (res.code === 200 && res.data?.list) {
          const list = res.data.list;
          const map = {};
          list.forEach(item => {
            const name = item.name || item.title;
            if (name && item.id) {
              map[name] = item.id;
            }
          });
          this.recipeNameToIdMap = map;
          this.allRecipeList = list;
          this.isMapLoaded = true;
        }
      } catch (err) {
        console.error('加载菜谱映射表失败:', err);
      }
    },
    
    getRecipeIdByName(recipeName) {
      if (!recipeName) return null;
      if (this.recipeNameToIdMap[recipeName]) {
        return this.recipeNameToIdMap[recipeName];
      }
      const normalizedName = recipeName.replace(/[，,、。！？\s]/g, '');
      for (const [name, id] of Object.entries(this.recipeNameToIdMap)) {
        const normalizedMapName = name.replace(/[，,、。！？\s]/g, '');
        if (normalizedName === normalizedMapName || 
            normalizedMapName.includes(normalizedName) || 
            normalizedName.includes(normalizedMapName)) {
          return id;
        }
      }
      return null;
    },
    
    switchPage(page) {
      this.currentPage = page;
    },
    
    toggleModule() {
      this.currentModule = this.currentModule === 'oxygen' ? 'heartRate' : 'oxygen';
      this.$nextTick(() => this.refreshAllCharts());
    },
    
    formatDate(date) {
      const d = new Date(date);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}年${month}月${day}日`;
    },
    
    onDateChange(e) {
      this.selectedDate = e.detail.value;
      this.refreshAllCharts();
    },
    
    switchTab(tab) {
      this.currentTab = tab;
      this.refreshAllCharts();
    },
    
    getHeartRateRange() {
      const data = this.healthData.heartRate[this.currentTab].filter(v => v != null);
      if (!data.length) return "--";
      return `${Math.min(...data)}-${Math.max(...data)}`;
    },
    
    getHeartRateAvg() {
      const data = this.healthData.heartRate[this.currentTab].filter(v => v != null);
      if (!data.length) return "--";
      return Math.round(data.reduce((a,b)=>a+b,0)/data.length);
    },
    
    get24HoursCategories() {
      // uCharts 专用：空字符串不显示，只保留关键时间
      const arr = []
      for (let i = 0; i < 24; i++) {
        if (i === 0) arr.push('00:00')
        else if (i === 6) arr.push('06:00')
        else if (i === 12) arr.push('12:00')
        else if (i === 18) arr.push('18:00')
		else if (i === 23) arr.push('00:00')
        else arr.push('') // 不显示
      }
      return arr
    },
    
    refreshAllCharts() {
      this.currentModule === 'oxygen' ? this.updateOxygenChart() : this.updateHeartChart();
      this.$forceUpdate();
    },
    
   updateOxygenChart() {
     let data, categories;
     
     if (this.currentTab === 'day') {
       data = this.healthData.oxygen.day;
       categories = this.get24HoursCategories();
     } else if (this.currentTab === 'week') {
       data = this.healthData.oxygen.week;
       categories = ['周一','周二','周三','周四','周五','周六','周日'];
     } else { // 月视图
  data = this.healthData.oxygen.month;  
  categories = [];
  for (let i = 0; i < 30; i++) {
    categories.push(`${i+1}日`);
  }
}
   
     this.oxygenChartData = {
       categories,
       series: [{
         name: "血氧",
         data: data
       }]
     };
   },
    
    updateHeartChart() {
      let data, categories;
      
      if (this.currentTab === 'day') {
        data = this.healthData.heartRate.day;
        categories = this.get24HoursCategories();
      } else if (this.currentTab === 'week') {
        data = this.healthData.heartRate.week;
        categories = ['周一','周二','周三','周四','周五','周六','周日'];
      } else { // 月视图
  data = this.healthData.heartRate.month;  
  categories = [];
  for (let i = 0; i < 30; i++) {
    categories.push(`${i+1}日`);
  }
}
      
	  
      this.heartChartData = {
        categories,
        series: [{ name: "心率", data }]
      };
    },
    
    onGenderChange(e) {
      this.userInfo.genderIndex = e.detail.value;
      this.userInfo.gender = this.genderList[this.userInfo.genderIndex];
      this.saveUserInfoToStorage();
    },
    
    onAimChange(e) {
      this.userInfo.aimIndex = e.detail.value;
      this.userInfo.aim = this.aimList[this.userInfo.aimIndex];
      this.saveUserInfoToStorage();
    },
    
    saveUserInfoToStorage() {
      try {
        const saveData = {
          height: this.userInfo.height,
          weight: this.userInfo.weight,
          age: this.userInfo.age,
          genderIndex: this.userInfo.genderIndex,
          gender: this.userInfo.gender,
          allergies: this.userInfo.allergies,
          favoriteCuisine: this.userInfo.favoriteCuisine,
          aimIndex: this.userInfo.aimIndex,
          aim: this.userInfo.aim
        };
        uni.setStorageSync('userHealthInfo', saveData);
        console.log('用户信息已保存到本地');
      } catch (e) {
        console.error('保存用户信息失败:', e);
      }
    },
    
    loadUserInfoFromStorage() {
      try {
        const savedData = uni.getStorageSync('userHealthInfo');
        if (savedData) {
          console.log('加载保存的用户信息:', savedData);
          this.userInfo.height = savedData.height || '';
          this.userInfo.weight = savedData.weight || '';
          this.userInfo.age = savedData.age || '';
          this.userInfo.genderIndex = savedData.genderIndex !== undefined ? savedData.genderIndex : 0;
          this.userInfo.gender = savedData.gender || '男';
          this.userInfo.allergies = savedData.allergies || '';
          this.userInfo.favoriteCuisine = savedData.favoriteCuisine || '';
          this.userInfo.aimIndex = savedData.aimIndex !== undefined ? savedData.aimIndex : 0;
          this.userInfo.aim = savedData.aim || '增肌';
        }
      } catch (e) {
        console.error('加载用户信息失败:', e);
      }
    },
    
    resetUserInfo() {
      uni.showModal({
        title: '确认重置',
        content: '确定要重置所有填写的信息吗？',
        success: (res) => {
          if (res.confirm) {
            this.userInfo = {
              height: '',
              weight: '',
              age: '',
              genderIndex: 0,
              gender: '男',
              allergies: '',
              favoriteCuisine: '',
              aimIndex: 0,
              aim: '增肌',
            };
            uni.removeStorageSync('userHealthInfo');
            this.bmi = 0;
            this.bmiDesc = '';
            this.recipeData = {
              breakfast: { name: '', calorie: 0, id: null },
              lunch: { name: '', calorie: 0, id: null },
              dinner: { name: '', calorie: 0, id: null },
              fruit: { name: '', calorie: 0, id: null }
            };
            uni.showToast({ title: '已重置', icon: 'success' });
          }
        }
      });
    },
    
    async generateRecipe() {
      const height = Number(this.userInfo.height);
      const weight = Number(this.userInfo.weight);
      const age = Number(this.userInfo.age);
      const genderValue = this.userInfo.genderIndex;
      
      if (!height || !weight || !age) {
        uni.showToast({ title: '请填写完整的身高、体重、年龄', icon: 'none' });
        return;
      }
      
      if (!this.userInfo.allergies || this.userInfo.allergies.trim() === '') {
        uni.showToast({ title: '请填写忌口信息', icon: 'none' });
        return;
      }
      
      if (!this.userInfo.favoriteCuisine || this.userInfo.favoriteCuisine.trim() === '') {
        uni.showToast({ title: '请填写饮食偏好', icon: 'none' });
        return;
      }
      
      const h = height / 100;
      this.bmi = weight / (h * h);
      if (this.bmi < 18.5) this.bmiDesc = '偏瘦';
      else if (this.bmi < 24) this.bmiDesc = '正常';
      else if (this.bmi < 28) this.bmiDesc = '超重';
      else this.bmiDesc = '肥胖';
      
      // 中文目标映射为英文
      const goalMap = {
        '增肌': 'gain',
        '减脂': 'lose',
        '维持健康': 'maintain'
      };
      const goalValue = goalMap[this.userInfo.aim] || 'maintain';
      
      console.log('原始目标:', this.userInfo.aim);
      console.log('发送的目标值:', goalValue);
      
      uni.showLoading({ title: '生成中...' });
      
      try {
        await saveUserInfo({ 
          height: height,
          weight: weight,
          age: age,
          gender: genderValue,
          allergies: this.userInfo.allergies,
          favoriteCuisine: this.userInfo.favoriteCuisine,
          goal: goalValue  // 发送英文值
        });
        
        const res = await getDailyRecipe(false);
        console.log('后端返回的食谱数据：', res);
        if (res.code === 200 && res.data) {
          this.recipeData = res.data;
          const mockFruits = [
            { name: '苹果', calorie: 52, id: null },
            { name: '香蕉', calorie: 89, id: null },
            { name: '橙子', calorie: 47, id: null },
            { name: '蓝莓', calorie: 57, id: null }
          ];
          const randomFruit = mockFruits[Math.floor(Math.random() * mockFruits.length)];
          this.$set(this.recipeData, 'fruit', randomFruit);
          uni.showToast({ title: '生成成功', icon: 'success' });
        } else {
          console.error('食谱生成失败:', res);
          uni.showToast({ title: '生成失败', icon: 'none' });
        }
      } catch (e) {
        console.error('生成食谱失败:', e);
        uni.showToast({ title: '生成失败，请重试', icon: 'none' });
      } finally {
        uni.hideLoading();
      }
    },

    goToDetail(recipe) {
      if (!recipe || !recipe.name) {
        uni.showToast({ title: '暂无食谱', icon: 'none' });
        return;
      }
      
      let recipeId = recipe.id;
      if (!recipeId) {
        recipeId = this.getRecipeIdByName(recipe.name);
      }
      
      if (recipeId) {
        uni.navigateTo({
          url: `/subpackages/detail/detail?id=${recipeId}&title=${encodeURIComponent(recipe.name)}`
        });
      } else {
        uni.showToast({ title: `未找到"${recipe.name}"的详情`, icon: 'none' });
      }
    },
   
    async saveRecipe() {
      if (!this.recipeData.breakfast.name) {
        return uni.showToast({ title: '请先生成食谱', icon: 'none' });
      }
      
      const saveData = {
        date: new Date().toLocaleDateString(),
        ...this.recipeData, 
        totalCalorie: this.totalCalorie,
        bmi: this.bmi.toFixed(1), 
        bmiDesc: this.bmiDesc, 
        userInfo: this.userInfo,
        healthData: {
          avgOxygen: this.healthData.oxygen.day.filter(v=>v).reduce((a,b)=>a+b,0)/(this.healthData.oxygen.day.filter(v=>v).length||1),
          avgHeartRate: this.healthData.heartRate.day.filter(v=>v).reduce((a,b)=>a+b,0)/(this.healthData.heartRate.day.filter(v=>v).length||1)
        }
      };
      
      uni.setStorageSync('todayRecipe', saveData);
      uni.showToast({ title: '保存成功', icon: 'success' });
    }
  }
};
</script>

<style lang="scss" scoped>
/* 样式保持不变，与原来相同 */
.container {
  min-height: 100vh;
  background-color: #ffffff;
}

.top-tabs {
  display: flex;
  background: white;
  border-radius: 30rpx;
  margin: 20rpx;
  padding: 8rpx;
  border: 4rpx solid #ffffff;
  box-shadow: none;
  
  .tab-item {
    flex: 1;
    text-align: center;
    padding: 24rpx 0;
    font-size: 32rpx;
    color: #666;
    border-radius: 50rpx;
    transition: all 0.3s;
    background: #ffffff;
    color: #888888;
    
    &.active {
      background: #D6F0C5;
      color: #2e7d32;
      font-weight: bold;
      box-shadow: 0 2rpx 6rpx rgba(82, 196, 26, 0.2)
    }
  }
}

.health-data-page {
  padding: 24rpx;
  
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 32rpx;
    background: #D6F0C5;
    padding: 30rpx;
    border-radius: 100rpx;
    box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.04);
  }
  
  .title-wrap {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 12rpx;
  }
  .title-click {
    display: flex;
    align-items: center;
    margin-bottom: 8rpx;
  }
  .main-title {
    font-size: 48rpx;
    font-weight: 600;
    color: #333;
  }
  .arrow {
    margin-left: 8rpx;
    font-size: 24rpx;
    color: #888888;
  }
  .date-picker {
    display: flex;
    align-items: center;
    font-size: 28rpx;
    color: #555;
    background: #f5f5f5;
    padding: 10rpx 16rpx;
    border-radius: 12rpx;
  }
  .more-btn {
    font-size: 40rpx;
    color: #666;
  }
  .tabs {
    display: flex;
    background-color: #fff;
    border-radius: 20rpx;
    margin-bottom: 30rpx;
    padding: 8rpx;
    box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.04);
  }
  .tab-item {
    flex: 1;
    text-align: center;
    padding: 20rpx 0;
    font-size: 28rpx;
    color: #888888;
    border-radius: 16rpx;
    
    &.active {
      background-color: #D6F0C5;
      color: #6c6c6c;
      border-radius: 12rpx;
      font-weight: 500;
    }
  }
  .chart-area {
    position: relative;
    height: 400rpx;
    background: #fff;
    border-radius: 24rpx;
    padding: 30rpx;
    margin-bottom: 30rpx;
    box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.04);
  }
  .heart-rate-module {
    width: 100%;
  }
  .current-heart-rate {
    background: #fff;
    border-radius: 24rpx;
    padding: 30rpx;
    margin-bottom: 20rpx;
    box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.04);
  }
  .rate {
    font-size: 80rpx;
    font-weight: bold;
    color: #52c41a;
  }
  .unit {
    font-size: 28rpx;
    color: #666;
    margin-left: 8rpx;
  }
  .time {
    display: block;
    font-size: 26rpx;
    color: #999999;
    margin-top: 8rpx;
  }
  .overview-card, .range-card {
    background-color: #fff;
    border-radius: 24rpx;
    padding: 30rpx;
    margin-bottom: 20rpx;
    box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.04);
  }
  .card-title {
    display: flex;
    align-items: center;
    margin-bottom: 30rpx;
  }
  .card-title .icon {
    width: 36rpx;
    height: 36rpx;
    background-color: #52c41a;
    border-radius: 50%;
    margin-right: 16rpx;
  }
  .card-title .range-icon {
    background-color: #52c41a;
    clip-path: polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%);
  }
  .card-title text {
    font-size: 32rpx;
    font-weight: 500;
    color: #333;
  }
  .overview-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 30rpx;
  }
  .overview-item {
    display: flex;
    flex-direction: column;
  }
  .overview-item .value {
    font-size: 36rpx;
    font-weight: 600;
    color: #333;
    margin-bottom: 4rpx;
  }
  .overview-item .label {
    font-size: 26rpx;
    color: #999999;
  }
}

.current-step {
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.04);
  display: flex;
  align-items: center;
  gap: 20rpx;
}
.step-title {
  font-size: 28rpx;
  color: #666;
}
.step-num {
  font-size: 44rpx;
  font-weight: bold;
  color: #52c41a;
}
.step-unit {
  font-size: 24rpx;
  color: #999;
}

.environmental-data {
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.04);
  display: flex;
  justify-content: space-around;
  align-items: center;
}
.env-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.env-label {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 8rpx;
}
.env-value {
  font-size: 32rpx;
  font-weight: bold;
  color: #52c41a;
}

.daily-recipe-page {
  padding: 30rpx;
  background: #f8f8f8;
  min-height: 100vh;
  
  .title {
    font-size: 36rpx;
    font-weight: bold;
    text-align: center;
    margin-bottom: 40rpx;
    color: #333;
  }
  
  .card {
    background: #fff;
    border-radius: 12rpx;
    padding: 30rpx;
    margin-bottom: 30rpx;
    box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.05);
  }
  
  .card-title {
    font-size: 32rpx;
    font-weight: bold;
    margin-bottom: 30rpx;
    color: #333;
  }
  
  .item {
    display: flex;
    align-items: center;
    margin-bottom: 25rpx;
    
    text {
      width: 120rpx;
      font-size: 28rpx;
      color: #555;
    }
  }
  
  .input, .picker {
    flex: 1;
    padding: 20rpx;
    border: 1px solid #f0f0f0;
    border-radius: 12rpx;
    font-size: 28rpx;
    background: #f9f9f9;
  }
  
  .picker-text {
    font-size: 28rpx;
  }
  
  .calc-btn, .save-btn {
    width: 100%;
    background: #D6F0C5;
    color: #5b5b5b;
    border-radius: 16rpx;
    font-size: 32rpx;
    padding: 24rpx;
    margin-top: 20rpx;
    font-weight: 500;
  }
  
  .reset-btn {
    width: 100%;
    background: #f5f5f5;
    color: #666;
    border-radius: 16rpx;
    font-size: 32rpx;
    padding: 24rpx;
    margin-top: 12rpx;
  }
  
  .bmi-card {
    text-align: center;
  }
  
  .bmi-title {
    font-size: 30rpx;
    margin-bottom: 12rpx;
    color: #666;
  }
  
  .bmi-value {
    font-size: 48rpx;
    font-weight: bold;
    color: #52c41a;
  }
  
  .bmi-desc {
    font-size: 28rpx;
    color: #666;
    margin-top: 10rpx;
  }
  
  .recipe-title {
    font-size: 32rpx;
    font-weight: bold;
    margin-bottom: 20rpx;
    display: block;
    text-align: center;
    color: #333;
  }
  
  .meal-item {
    padding: 20rpx;
    background: #f8f8f8;
    border-radius: 12rpx;
    margin-bottom: 12rpx;
    display: flex;
    align-items: center;
    
    .meal-name {
      font-weight: bold;
      font-size: 28rpx;
      color: #333;
      width: 100rpx;
    }
    
    .food {
      font-size: 28rpx;
      margin-left: 20rpx;
      flex: 1;
    }
    
    .calorie {
      font-size: 26rpx;
      color: #ff6600;
      margin-left: 20rpx;
    }
  }
}
</style>