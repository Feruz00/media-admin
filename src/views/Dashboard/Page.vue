<template>
  <div class="bg-gray-50 min-h-screen">
    <!-- Header -->
    <div class="bg-white shadow-md rounded-xl p-4 mb-6 flex items-center justify-between">
      <h1 class="text-xl font-semibold text-gray-800">Baş sahypa</h1>
      <!-- <a-range-picker
        v-model:value="dateRange"
        format="DD-MM-YYYY"
        class="w-64"
        @change="onDateChange"
      /> -->
    </div>

    <!-- Error State -->
    <Error v-if="isError" :error="error?.message || 'Serwerde näsazlyk bar'" />

    <!-- Loading State -->
    <div v-else-if="isFetching" class="text-center text-gray-600">Ýüklenýär...</div>

    <!-- Summary Cards -->
    <div
      v-else-if="isSuccess && data?.data?.summary"
      class="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6"
    >
      <div
        v-for="(metric, key) in summaryMetrics"
        :key="key"
        :class="[
          'shadow-md hover:shadow-lg transition-shadow duration-200 rounded-lg px-3 py-2 bg-white',
        ]"
      >
        <div class="flex items-center justify-between w-full">
          <div class="text-sm text-gray-800 opacity-80 font-semibold">{{ metric.label }}</div>
          <div class="text-2xl font-bold text-gray-800">
            {{ data.data.summary[key] }}
          </div>
          <div class="text-3xl text-gray-600 flex items-center">
            <component :is="metric.icon" />
          </div>
        </div>
      </div>
    </div>

    <!-- Charts -->
    <div v-if="isSuccess && data?.data?.charts" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Daily User Viewing Media (Line Chart) -->
      <a-card class="shadow-md rounded-xl p-4">
        <h2 class="text-lg font-semibold text-gray-800 mb-4">
          Gündelik ulanyjylaryň medialary görmekligi
        </h2>
        <div
          v-if="!chartData.dailyUserViewingMedia.series[0].data.length"
          class="text-center text-gray-600"
        >
          No data available
        </div>
        <VueApexCharts
          v-else
          type="line"
          height="300"
          :options="chartData.dailyUserViewingMedia.options"
          :series="chartData.dailyUserViewingMedia.series"
        />
      </a-card>

      <!-- Daily Feedback Count (Line Chart) -->
      <a-card class="shadow-md rounded-xl p-4">
        <h2 class="text-lg font-semibold text-gray-800 mb-4">Gündelik gelen habarlar</h2>
        <div
          v-if="!chartData.feedbackByDate.series[0].data.length"
          class="text-center text-gray-600"
        >
          No data available
        </div>
        <VueApexCharts
          v-else
          type="line"
          height="300"
          :options="chartData.feedbackByDate.options"
          :series="chartData.feedbackByDate.series"
        />
      </a-card>

      <!-- Upload Count by Department (Bar Chart) -->
      <a-card class="shadow-md rounded-xl p-4">
        <h2 class="text-lg font-semibold text-gray-800 mb-4">
          Kafedralar boýunça medialaryň ýüklenilişi
        </h2>
        <div
          v-if="!chartData.uploadCountByDepartment.series[0].data.length"
          class="text-center text-gray-600"
        >
          No data available
        </div>
        <VueApexCharts
          v-else
          type="bar"
          height="300"
          :options="chartData.uploadCountByDepartment.options"
          :series="chartData.uploadCountByDepartment.series"
        />
      </a-card>

      <!-- Daily Media Uploads (Line Chart) -->
      <a-card class="shadow-md rounded-xl p-4">
        <h2 class="text-lg font-semibold text-gray-800 mb-4">Gündelik medialaryň ýüklenilişi</h2>
        <div
          v-if="!chartData.dailyMediaUploads.series[0].data.length"
          class="text-center text-gray-600"
        >
          No data available
        </div>
        <VueApexCharts
          v-else
          type="line"
          height="300"
          :options="chartData.dailyMediaUploads.options"
          :series="chartData.dailyMediaUploads.series"
        />
      </a-card>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import VueApexCharts from 'vue3-apexcharts'
import {
  UserOutlined,
  FileOutlined,
  MessageOutlined,
  EyeOutlined,
  CommentOutlined,
  PlaySquareOutlined,
  WechatOutlined,
} from '@ant-design/icons-vue'
import Error from '@/components/Error.vue'
import dayjs from 'dayjs'
import { useDashboard } from './useDashboard'

// Number formatting for large values
const formatNumber = (num) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

const route = useRoute()
const router = useRouter()

const dateRange = ref(
  [
    route.query.startDate ? dayjs(route.query.startDate, 'DD-MM-YYYY') : null,
    route.query.endDate ? dayjs(route.query.endDate, 'DD-MM-YYYY') : null,
  ].filter(Boolean),
)

const queryKey = computed(() => ({
  startDate: dateRange.value[0]?.format('DD-MM-YYYY'),
  endDate: dateRange.value[1]?.format('DD-MM-YYYY'),
}))

const { isFetching, isError, isSuccess, data, error } = useDashboard(queryKey)

// Debug data
watch(data, (newData) => {
  console.log('Dashboard Data:', JSON.stringify(newData, null, 2))
})

const chartData = computed(() => ({
  dailyUserViewingMedia: {
    series: [
      {
        name: 'View Count',
        data: data.value?.data?.charts?.dailyUserViewingMedia?.map((v) => v.count || 0) || [],
      },
    ],
    options: {
      chart: { type: 'line', height: 300, toolbar: { show: false }, animations: { enabled: true } },
      dataLabels: { enabled: false },
      xaxis: {
        categories: data.value?.data?.charts?.dailyUserViewingMedia?.map((v) => v.date) || [],
        labels: { style: { colors: '#1F2937', fontSize: '12px' }, format: 'yyyy-MM-dd' },
      },
      yaxis: {
        min: 0,
        forceNiceScale: true,
        title: { text: 'Views', style: { color: '#1F2937' } },
        labels: { style: { colors: '#1F2937' } },
      },
      colors: ['#3B82F6'],
      fill: { opacity: 0.2 },
      stroke: { curve: 'smooth', width: 2 },
      grid: { borderColor: 'rgba(0, 0, 0, 0.05)' },
      tooltip: { enabled: true, y: { formatter: (val) => `${val} views` } },
    },
  },
  feedbackByDate: {
    series: [
      {
        name: 'Feedback Count',
        data: data.value?.data?.charts?.feedbackByDate?.map((f) => f.count || 0) || [],
      },
    ],
    options: {
      chart: { type: 'line', height: 300, toolbar: { show: false }, animations: { enabled: true } },
      dataLabels: { enabled: false },
      xaxis: {
        categories: data.value?.data?.charts?.feedbackByDate?.map((f) => f.date) || [],
        labels: { style: { colors: '#1F2937', fontSize: '12px' }, format: 'yyyy-MM-dd' },
      },
      yaxis: {
        min: 0,
        forceNiceScale: true,
        title: { text: 'Feedback', style: { color: '#1F2937' } },
        labels: { style: { colors: '#1F2937' } },
      },
      colors: ['#10B981'],
      fill: { opacity: 0.2 },
      stroke: { curve: 'smooth', width: 2 },
      grid: { borderColor: 'rgba(0, 0, 0, 0.05)' },
      tooltip: { enabled: true, y: { formatter: (val) => `${val} feedback` } },
    },
  },
  uploadCountByDepartment: {
    series: [
      {
        name: 'Upload Count',
        data:
          data.value?.data?.charts?.uploadCountByDepartment?.map((f) => f.uploadCount || 0) || [],
      },
    ],
    options: {
      chart: { type: 'bar', height: 300, toolbar: { show: false }, animations: { enabled: true } },
      plotOptions: { bar: { horizontal: false, columnWidth: '55%' } },
      dataLabels: { enabled: false },
      xaxis: {
        categories:
          data.value?.data?.charts?.uploadCountByDepartment?.map((f) =>
            f.name?.length > 20 ? f.name.slice(0, 17) + '...' : f.name,
          ) || [],
        labels: { style: { colors: '#1F2937', fontSize: '12px' }, rotate: -45, trim: true },
      },
      yaxis: {
        min: 0,
        forceNiceScale: true,
        title: { text: 'Uploads', style: { color: '#1F2937' } },
        labels: { style: { colors: '#1F2937' } },
      },
      colors: ['#EF4444'],
      grid: { borderColor: 'rgba(0, 0, 0, 0.05)' },
      tooltip: { enabled: true, y: { formatter: (val) => `${val} uploads` } },
    },
  },
  dailyMediaUploads: {
    series: [
      {
        name: 'Upload Count',
        data: data.value?.data?.charts?.dailyMediaUploads?.map((m) => m.count || 0) || [],
      },
    ],
    options: {
      chart: { type: 'line', height: 300, toolbar: { show: false }, animations: { enabled: true } },
      dataLabels: { enabled: false },
      xaxis: {
        categories: data.value?.data?.charts?.dailyMediaUploads?.map((m) => m.date) || [],
        labels: { style: { colors: '#1F2937', fontSize: '12px' }, format: 'yyyy-MM-dd' },
      },
      yaxis: {
        min: 0,
        forceNiceScale: true,
        title: { text: 'Uploads', style: { color: '#1F2937' } },
        labels: { style: { colors: '#1F2937' } },
      },
      colors: ['#8B5CF6'], // Purple color for distinction
      fill: { opacity: 0.2 },
      stroke: { curve: 'smooth', width: 2 },
      grid: { borderColor: 'rgba(0, 0, 0, 0.05)' },
      tooltip: { enabled: true, y: { formatter: (val) => `${val} uploads` } },
    },
  },
  topStudentsAndTeachers: {
    topViewedStudents:
      data.value?.data?.charts?.topStudentsAndTeachers?.topViewedStudents?.map((s) => ({
        key: s.id,
        id: s.id,
        name: s.name || 'Unknown',
        viewCount: s.viewCount || 0,
      })) || [],
    topUploadingTeachers:
      data.value?.data?.charts?.topStudentsAndTeachers?.topUploadingTeachers?.map((t) => ({
        key: t.id,
        id: t.id,
        name: t.name || 'Unknown',
        uploadCount: t.uploadCount || 0,
      })) || [],
  },
}))

const studentColumns = [
  { title: 'ID', dataIndex: 'id', key: 'id' },
  { title: 'Name', dataIndex: 'name', key: 'name' },
  { title: 'Views', dataIndex: 'viewCount', key: 'viewCount' },
]

const teacherColumns = [
  { title: 'ID', dataIndex: 'id', key: 'id' },
  { title: 'Name', dataIndex: 'name', key: 'name' },
  { title: 'Uploads', dataIndex: 'uploadCount', key: 'uploadCount' },
]

const summaryMetrics = {
  totalUsers: {
    label: 'Ulanyjylar',
    route: '/users',
    icon: UserOutlined,
    class: 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white',
    key: 'totalUsers',
  },
  totalMediaCount: {
    label: 'Medialar',
    route: '/media',
    icon: PlaySquareOutlined,
    class: 'bg-gradient-to-r from-green-500 to-teal-600 text-white',
    key: 'totalMediaCount',
  },
  totalCommentCount: {
    label: 'Kommentariýalar',
    route: '/report/comments',
    icon: CommentOutlined,
    class: 'bg-gradient-to-r from-red-500 to-pink-600 text-white',
    key: 'totalCommentCount',
  },
  totalViewsCount: {
    label: 'Görülenler',
    route: '/report/views',
    icon: EyeOutlined,
    class: 'bg-gradient-to-r from-yellow-500 to-orange-600 text-white',
    key: 'totalViewsCount',
  },
  totalFeedbackCount: {
    label: 'Gelen hatlar',
    route: '/feedback',
    icon: WechatOutlined,
    class: 'bg-gradient-to-r from-purple-500 to-pink-600 text-white',
    key: 'totalFeedbackCount',
  },
}

const navigateTo = (route) => {
  router.push(route)
}

const onDateChange = (dates) => {
  dateRange.value = dates
  router.push({
    query: {
      ...route.query,
      startDate: dates[0]?.format('DD-MM-YYYY'),
      endDate: dates[1]?.format('DD-MM-YYYY'),
    },
  })
}
</script>

<style scoped>
.ant-card:hover {
  transform: translateY(-2px);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}
.ant-table {
  background: #fff;
}
</style>
