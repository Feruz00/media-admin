<template>
  <div class="p-6">
    <!-- Title -->
    <h1 class="text-3xl font-bold text-gray-800 mb-8">📊 Dashboard Overview</h1>

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300"
      >
        <div class="text-sm text-gray-500 mb-1 uppercase tracking-wide">
          {{ stat.label }}
        </div>
        <div class="text-3xl font-semibold text-gray-800">{{ stat.value }}</div>
      </div>
    </div>

    <!-- Top Videos -->
    <div class="bg-white rounded-2xl p-6 shadow mb-10">
      <h2 class="text-xl font-bold text-gray-800 mb-4">🔥 Top 5 Viewed Videos</h2>
      <ul class="divide-y divide-gray-200">
        <li
          v-for="video in data?.topVideos"
          :key="video.id"
          class="py-3 flex justify-between items-center"
        >
          <span class="text-gray-700 font-medium">{{ video.originalName }}</span>
          <span class="text-sm text-gray-500">{{ video.viewCount }} views</span>
        </li>
      </ul>
    </div>

    <!-- Top Students -->
    <div class="bg-white rounded-2xl p-6 shadow">
      <h2 class="text-xl font-bold text-gray-800 mb-4">👩‍🎓 Top 5 Active Students</h2>
      <ul class="divide-y divide-gray-200">
        <li
          v-for="student in data?.topStudents"
          :key="student.id"
          class="py-3 flex justify-between items-center"
        >
          <span class="text-gray-700 font-medium">{{ student.fullName }}</span>
          <span class="text-sm text-gray-500">{{ student.viewCount }} views</span>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useDashboard } from './useDashboard'
const query = computed(() => ({}))
const { data, isLoading, isError, error } = useDashboard(query)

const stats = computed(() => {
  if (!data.value) return []
  return [
    { label: 'Students', value: data.value.students },
    { label: 'Teachers', value: data.value.teachers },
    { label: 'Workers', value: data.value.workers },
    { label: 'Videos', value: data.value.videos },
    { label: 'Total Views', value: data.value.totalViews },
    { label: 'Watch Time (sec)', value: data.value.totalWatchTime },
  ]
})
</script>
