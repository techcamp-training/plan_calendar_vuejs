<script setup lang="ts">
import { ref, onMounted } from 'vue'
import api from '../api/axios'
import type { DayData } from '../types/plan'

const weekDays = ref<DayData[]>([])
const newPlan = ref<any>({ date: '', plan: '' })

// 今日から1週間分の日付と予定を取得する
const fetchWeekDays = async () => {
  try {
    const response = await api.get<DayData[]>('/plans')
    weekDays.value = response.data
  } catch (error) {
    console.log('予定の取得ができませんでした', error)
  }
}

// 予定を保存する
const save_plan = async (e: Event) => {
  e.preventDefault()
  try {
    await fetchWeekDays()
    await api.post('/plans', newPlan.value)
    newPlan.value = { date: '', plan: '' }
  } catch (error) {
    console.log('予定の保存ができませんでした', error)
  }
}

onMounted(() => {
  fetchWeekDays()
})
</script>

<template>
  <form class="form" @submit="save_plan">
    <label for="date" class="label">日付を選択</label>
    <input type="date" id="date" class="date-select" v-model="newPlan.date" required />
    <label for="plan" class="label">予定を入力</label>
    <input type="text" id="plan" class="text-input" v-model="newPlan.plan" required />
    <div><button type="submit">保存</button></div>
  </form>
  <div class="calendar">
    <div v-for="day in weekDays" :key="day.date" class="item">
      <p class="date"><span>/</span></p>
      <ul class="content">
        <li v-for="(plan, index) in day.plans" :key="index" class="plan-list"><span>・{{ plan }}</span></li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.form {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 20px;
}

.calendar {
  display: flex;
  margin: 20px;
}

.item {
  width: 140px;
  height: 200px;
  border: 1px solid #ccc;
}

.date {
  margin: 0;
  padding: 8px;
  background-color: #eee;
  text-align: center;
}

.content {
  margin: 0;
  padding: 8px;
  list-style: none;
}

.plan-list {
  font-size: 14px;
}
</style>
