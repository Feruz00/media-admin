<template>
  <div class="bg-white py-2 px-3 rounded shadow flex flex-row items-center justify-between">
    <div>Hasabat bölümi</div>
    <div class="flex gap-2 items-center justify-center">
      <!-- Dropdown Menu -->
      <a-dropdown-button trigger="click">
        <template #overlay>
          <a-menu>
            <a-menu-item
              v-for="item in links"
              :key="item.key"
              :value="item.key"
              @click.prevent="() => handleMenuClick(item.key)"
            >
              {{ item.label }}
            </a-menu-item>
          </a-menu>
        </template>
        {{ label }}
        <template #icon>
          <DownOutlined class="text-xs" />
        </template>
      </a-dropdown-button>

      <!-- Date Filter Popover -->
      <a-popover trigger="click" placement="bottomRight" v-model:open="popoverVisible">
        <template #content>
          <div class="flex flex-col gap-2 w-52">
            <a-date-picker
              v-model:value="selectedStartDate"
              :format="'DD/MM/YYYY'"
              placeholder="Başlaýan senesi"
              class="w-full"
            />
            <a-date-picker
              v-model:value="selectedEndDate"
              :format="'DD/MM/YYYY'"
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
            'text-blue-700 cursor-pointer select-none': startDate && endDate,
          }"
        >
          <FilterFilled
            v-if="startDate && endDate"
            class="text-blue-700 cursor-pointer select-none"
          />
          <FilterOutlined v-else class="text-gray-700 cursor-pointer select-none" />
        </div>
      </a-popover>
    </div>
  </div>

  <!-- Error Message -->
  <Error v-if="isError" :error="error" />

  <!-- Table -->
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
    <a-table-column title="Ady we familiýasy" dataIndex="fullName" />
    <a-table-column title="Wezipesi" dataIndex="jobType" />
    <a-table-column
      title="Görenleriniň sany"
      dataIndex="viewCount"
      v-if="currentItem === 'student'"
      :sorter="true"
      :sortOrder="sortField === 'viewCount' ? sortOrder : null"
    />
    <a-table-column
      title="Ýüklänleriniň sany"
      dataIndex="mediaCount"
      v-if="currentItem !== 'student'"
      :sorter="true"
      :sortOrder="sortField === 'mediaCount' ? sortOrder : null"
    />
  </a-table>

  <!-- Pagination -->
  <div class="bg-white mt-3 py-2 px-3 rounded shadow flex flex-row items-center justify-end gap-4">
    <a-pagination
      :total="isSuccess ? data.count : 0"
      @change="onChange"
      show-size-changer
      :current="currentPage"
      :pageSize="pageSize"
    />
  </div>
</template>

<script setup>
import Error from '@/components/Error.vue'
import useAuthStore from '@/stores/auth'
import { DownOutlined, FilterFilled, FilterOutlined } from '@ant-design/icons-vue'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGetReport } from './useReport'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

// Filters & pagination
const currentItem = ref(route.query?.key || 'teacher')
const startDate = ref(route.query?.startDate ? dayjs(route.query?.startDate, 'DD/MM/YYYY') : null)
const endDate = ref(route.query?.endDate ? dayjs(route.query?.endDate, 'DD/MM/YYYY') : null)

const selectedStartDate = ref(startDate.value)
const selectedEndDate = ref(endDate.value)

const sortField = ref(route.query?.sort || '')
const sortOrder = ref(route.query?.order === 'asc' ? 'ascend' : 'descend')

const pageSize = ref(Number(route.query.limit) || 10)
const currentPage = ref(Number(route.query.page) || 1)
const popoverVisible = ref(false)
const items = [
  { label: 'Işgärler boýunça', key: 'worker', role: ['admin'] },
  { label: 'Mugallymlar boýunça', key: 'teacher', role: ['admin', 'dean', 'head'] },
  { label: 'Talyplar boýunça', key: 'student', role: ['admin', 'dean'] },
]
const links = ref([])

const searchQuery = computed(() => ({
  page: currentPage.value,
  limit: pageSize.value,
  key: currentItem.value,
  startDate: startDate.value,
  endDate: endDate.value,
  sort: sortField.value ? sortField.value : undefined,

  order: sortOrder.value ? (sortOrder.value === 'ascend' ? 'asc' : 'desc') : undefined,
}))

const { isFetching, isLoading, error, isError, isSuccess, data } = useGetReport(searchQuery)

const tableData = computed(() => data.value?.data || [])

const handleMenuClick = (item) => {
  currentItem.value = item
  currentPage.value = 1
  router.push({ query: { ...route.query, key: item } })
}

const applyDateFilter = () => {
  startDate.value = selectedStartDate.value
  endDate.value = selectedEndDate.value
  popoverVisible.value = false
  currentPage.value = 1
  router.push({
    query: {
      ...route.query,
      key: currentItem.value,
      startDate: startDate.value.format('DD/MM/YYYY'),
      endDate: endDate.value.format('DD/MM/YYYY'),
      page: currentPage.value,
      limit: pageSize.value,
    },
  })
}

const onTableChange = (pagination, filter, sorter, extra) => {
  let query = {}
  let hasChanges = false // Track if there's any change

  if (sorter?.field && sorter?.order) {
    if (sortField.value !== sorter.field || sortOrder.value !== sorter.order) {
      sortField.value = sorter.field
      sortOrder.value = sorter.order
      query.sort = sorter.field
      query.order = sorter.order === 'ascend' ? 'asc' : 'desc'
      hasChanges = true
    }
  } else {
    // Sorter is cleared, reset values
    if (sortField.value || sortOrder.value) {
      sortField.value = ''
      sortOrder.value = ''
      query.sort = undefined
      query.order = undefined
      hasChanges = true

      // console.log('sort boyunca true 2ji', sorter)
    }
  }

  if (hasChanges) {
    addQuery(query)
  }
}
const onChange = (page, limit) => {
  currentPage.value = page
  pageSize.value = limit
  router.push({
    query: {
      key: currentItem.value,
      startDate: startDate.value,
      endDate: endDate.value,
      page,
      limit,
    },
  })
}
const addQuery = (query) => {
  const q = { ...route.query, ...query }

  Object.keys(q).forEach((key) => {
    if (!q[key]) {
      delete q[key]
    }
  })

  router.push({ query: q })
}

const label = computed(() => {
  const selectedItem = items.find((i) => i.key === currentItem.value)
  return selectedItem ? selectedItem.label : ''
})

onMounted(() => {
  links.value = items.filter((row) => row.role.includes(auth.user.job))
})
</script>
