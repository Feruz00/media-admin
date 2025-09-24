<template>
  <div class="bg-white py-2 px-3 rounded shadow flex flex-row items-center justify-between">
    <div>Talyplaryň medialary görmeklik hasabaty</div>
    <div class="flex gap-2 items-center justify-center">
      <a-popover trigger="click" placement="bottomRight" v-model:open="popoverVisible">
        <template #content>
          <div class="flex flex-col gap-2 w-96">
            <div class="flex flex-col gap-2">
              <h1>Medianyň näçe % gördi?</h1>
              <a-slider :tip-formatter="(val) => `${val}%`" v-model:value="per" />
            </div>
            <!-- <a-range-picker :format="'DD-MM-YYYY'" /> -->
            <a-date-picker
              v-model:value="selectedStartDate"
              :format="'DD-MM-YYYY'"
              placeholder="Başlaýan senesi"
              class="w-full"
            />
            <a-date-picker
              v-model:value="selectedEndDate"
              :format="'DD-MM-YYYY'"
              placeholder="Gutarýan senesi"
              class="w-full"
            />
            <div class="mt-2 flex flex-row justify-end gap-2 box-border w-full">
              <div
                @click.prevent="applyDateFilter"
                class="cursor-pointer flex-1 text-center rounded bg-blue-500 text-white hover:bg-blue-400 transition duration-250"
              >
                OK
              </div>
              <div
                class="cursor-pointer flex-1 text-center rounded border border-gray-400 transition duration-250"
                @click.prevent="popoverVisible = false"
              >
                Cancel
              </div>
            </div>
          </div>
        </template>
        <div
          class="flex items-center justify-center select-none px-1"
          :class="{
            'text-blue-700 cursor-pointer select-none': startDate || endDate || percentage,
          }"
        >
          <FilterFilled
            v-if="startDate || endDate || percentage"
            class="text-blue-700 cursor-pointer select-none"
          />
          <FilterOutlined v-else class="text-gray-700 cursor-pointer select-none" />
        </div>
      </a-popover>
    </div>
  </div>
  <Error v-if="isError" :error="error" />
  <a-table
    v-else
    :data-source="tableData"
    rowKey="id"
    class="mt-4 shadow rounded"
    bordered
    :loading="isFetching"
    :pagination="false"
    @change="onTableChange"
  >
    <a-table-column title="T/b" key="index" fixed="left" width="4rem">
      <template #default="{ index }">
        {{ (currentPage - 1) * pageSize + (index + 1) }}
      </template>
    </a-table-column>
    <a-table-column title="Suraty" key="image" dataIndex="image" width="8rem">
      <template #default="{ text }">
        <div class="w-20 h-14">
          <BlurredImage :path="text?.path" :smallPath="text?.small_path" />
        </div>
      </template>
    </a-table-column>
    <a-table-column
      title="Ady we familiýasy"
      dataIndex="fullName"
      key="fullName"
      :sorter="true"
      :sortOrder="sortField === 'fullName' ? sortOrder : null"
    />
    <a-table-column
      title="Degişli hünäri"
      key="job"
      dataIndex="job"
      :filters="isSuccessJobs ? jobs.data.map((row) => ({ text: row.name, value: row.id })) : []"
      :filterMultiple="true"
      :filteredValue="selectedJobs"
    >
      <template #default="{ text }">
        {{ text?.name || '—' }}
      </template>
    </a-table-column>
    <a-table-column
      title="Giren ýyly"
      :sorter="true"
      :sortOrder="sortField === 'year' ? sortOrder : null"
      dataIndex="year"
      :filters="yearFilterOptions"
      :filterMultiple="true"
      :filteredValue="selectedYears"
    />
    <a-table-column
      title="Gören medialarynyň sany"
      key="count"
      dataIndex="count"
      :sorter="true"
      :sortOrder="sortField === 'count' ? sortOrder : null"
    >
      <template #default="{ text, record }">
        <a
          @click="openActivityModal(record.user.id, 'views')"
          class="cursor-pointer hover:text-blue-600"
        >
          {{ text }}
        </a>
      </template>
    </a-table-column>
    <a-table-column
      title="Ýazan kommentariýalaryň sany"
      key="comment"
      dataIndex="comment"
      :sorter="true"
      :sortOrder="sortField === 'comment' ? sortOrder : null"
    >
      <template #default="{ text, record }">
        <a
          @click="openActivityModal(record.user.id, 'comments')"
          class="cursor-pointer hover:text-blue-600"
        >
          {{ text }}
        </a>
      </template>
    </a-table-column>
  </a-table>
  <div class="bg-white mt-3 py-2 px-3 rounded shadow flex flex-row items-center justify-end gap-4">
    <a-pagination
      :total="isSuccess ? data.count : 0"
      @change="onChange"
      show-size-changer
      :current="currentPage"
      :pageSize="pageSize"
    />
  </div>
  <UserActivityModal
    v-if="modalVisible"
    :visible="modalVisible"
    :userId="selectedUserId"
    :type="modalType"
    :percentage="percentage"
    @close="closeActivityModal"
  />
</template>
<script setup>
import { computed, onMounted, ref } from 'vue'

import { useGetStudentViews } from './useReport'
import { FilterFilled, FilterOutlined } from '@ant-design/icons-vue'
import { useRoute, useRouter } from 'vue-router'
import dayjs from 'dayjs'
import Error from '@/components/Error.vue'
import BlurredImage from '@/components/BlurredImage.vue'
import { useGetJobs } from '../Jobs/useJobs'
import UserActivityModal from './Components/UserActivityModal.vue'

const route = useRoute()
const router = useRouter()
const pageSize = ref(Number(route.query.limit) || 10)
const currentPage = ref(Number(route.query.page) || 1)
const startDate = ref(route.query?.startDate ? dayjs(route.query?.startDate, 'DD-MM-YYYY') : null)
const endDate = ref(route.query?.endDate ? dayjs(route.query?.endDate, 'DD-MM-YYYY') : null)
const selectedJobs = ref(route.query.jobId ? route.query.jobId.split(',').map(Number) : [])
const sortField = ref(route.query.sort || '')
const sortOrder = ref(route.query.order || '')
const selectedYears = ref(route.query.year ? route.query.year.split(',').map(Number) : [])

const { data: jobs, isSuccess: isSuccessJobs } = useGetJobs()
const currentYear = new Date().getFullYear()
const yearFilterOptions = []
for (let y = currentYear; y >= 2015; y--) {
  yearFilterOptions.push({ text: y.toString(), value: y })
}

const selectedStartDate = ref(startDate.value)
const selectedEndDate = ref(endDate.value)
const popoverVisible = ref(false)
const per = ref(Number(route.query.percentage) || 50)
const percentage = ref(per.value)

const modalVisible = ref(false)
const selectedUserId = ref(null)
const modalType = ref(null)

const queryKey = computed(() => ({
  page: currentPage.value,
  limit: pageSize.value,
  jobIds: selectedJobs.value.length > 0 ? selectedJobs.value.join(',') : undefined,
  percentage: percentage.value,
  startDate: startDate.value ? dayjs(startDate.value).format('DD-MM-YYYY') : undefined,
  endDate: endDate.value ? dayjs(endDate.value).format('DD-MM-YYYY') : undefined,
  sort: sortField.value || undefined,
  year: selectedYears.value.length > 0 ? selectedYears.value.join(',') : undefined,

  order: sortOrder.value === 'ascend' ? 'asc' : sortOrder.value === 'descend' ? 'desc' : undefined,
}))

const { isFetching, isLoading, error, isError, isSuccess, data } = useGetStudentViews(queryKey)
const tableData = computed(() => data.value?.data || [])
const applyDateFilter = () => {
  startDate.value = selectedStartDate.value
  endDate.value = selectedEndDate.value
  popoverVisible.value = false
  currentPage.value = 1
  percentage.value = per.value
  const query = {
    ...route.query,
    percentage: per.value,

    page: currentPage.value,
    limit: pageSize.value,
  }
  if (startDate.value) {
    query.startDate = startDate.value.format('DD-MM-YYYY')
  }
  if (endDate.value) {
    query.endDate = endDate.value.format('DD-MM-YYYY')
  }

  router.push({
    query: query,
  })
}
const onTableChange = (pagination, filters, sorter) => {
  const query = {}

  if (sorter?.field && sorter?.order) {
    sortField.value = sorter.field
    sortOrder.value = sorter.order
    query.sort = sorter.field
    query.order = sorter.order === 'ascend' ? 'asc' : 'desc'
  } else {
    sortField.value = ''
    sortOrder.value = ''
  }

  if (JSON.stringify(selectedJobs.value) !== JSON.stringify(filters.job || [])) {
    selectedJobs.value = filters.job || []
  }

  if (selectedJobs.value.length > 0) {
    query.jobId = selectedJobs.value.join(',')
  } else {
    delete query.jobId
  }

  if (JSON.stringify(selectedYears.value) !== JSON.stringify(filters.year || [])) {
    selectedYears.value = filters.year || []
  }
  if (selectedYears.value.length > 0) {
    query.year = selectedYears.value.join(',')
  } else {
    delete query.year
  }
  currentPage.value = 1
  router.push({ query: query })
}
const onChange = (page, limit) => {
  currentPage.value = page
  pageSize.value = limit
  const query = route.query
  router.push({
    query: {
      ...query,
      page,
      limit,
    },
  })
}

const openActivityModal = (userId, type) => {
  selectedUserId.value = userId
  modalType.value = type
  modalVisible.value = true
}

const closeActivityModal = () => {
  modalVisible.value = false
  selectedUserId.value = null
  modalType.value = null
}

onMounted(() => {
  document.title = 'Admin tarap | Hasabatlar'
})
</script>
