<template>
  <PageHeader
    pageName="Talyplar bölümi"
    btnName="Täze talyp goş"
    btnHref="new-student"
    :btn="auth.viewItem('superadmin')"
    :selectedRows="selectedRows"
    :isDeleteSources="isDeleteStudents"
    :isSuccess="isSuccess"
    :filteredTagsCount="data?.count"
    @delete="deleteRowSelections"
  />

  <Error v-if="isError" :error="error" />
  <template v-else-if="!isError">
    <section
      class="bg-white py-2 px-3 rounded shadow mt-3"
      :class="{
        ' w-[calc(100vw-20rem-1.5rem)] ': !collapsed.collapsed,
        ' w-[calc(100vw-2.5rem)] ': collapsed.collapsed,
      }"
    >
      <a-table
        :loading="isFetching"
        :pagination="false"
        bordered
        :dataSource="data?.data || []"
        rowKey="id"
        class="mt-4 shadow rounded"
        @change="onTableChange"
        :scroll="{ x: 'max-content', y: '650px' }"
        :row-selection="auth.viewItem('superadmin') ? rowSelection : null"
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
          title="Ady familiýasy"
          :sorter="true"
          :sortOrder="sortField === 'fullName' ? sortOrder : null"
          dataIndex="fullName"
          fixed="left"
          width="12rem"
        />

        <a-table-column title="Logini" key="user" dataIndex="user" width="14rem">
          <template #default="{ text }">
            {{ text?.username || '--------' }}
          </template>
        </a-table-column>
        <a-table-column
          title="Tel belgisi"
          key="user"
          dataIndex="user"
          width="10rem"
          v-if="auth.viewItem('superadmin')"
        >
          <template #default="{ text }">
            {{ text.phoneNumber }}
          </template>
        </a-table-column>
        <a-table-column
          title="Degişli topary"
          key="job"
          dataIndex="job"
          width="12rem"
          :filters="
            isSuccessJobs ? jobs.data.map((row) => ({ text: row.name, value: row.id })) : []
          "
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
          width="7rem"
          :filters="yearFilterOptions"
          :filterMultiple="true"
          :filteredValue="selectedYears"
        />
        <a-table-column
          title="Hasaba durmagy"
          key="user"
          dataIndex="user"
          width="10rem"
          v-if="auth.viewItem('superadmin')"
        >
          <template #default="{ text }">
            {{ text.registerMethod }}
          </template>
        </a-table-column>
        <a-table-column
          title="Statusy"
          key="active"
          dataIndex="active"
          width="8rem"
          :filters="[
            { text: 'Işjeň', value: true },
            { text: 'Işjeň däl', value: false },
          ]"
          :filterMultiple="false"
          :filteredValue="selectedActiveStatus !== null ? [selectedActiveStatus] : null"
        >
          <template #default="{ record }">
            <a-badge
              :status="record.user?.active ? 'success' : 'default'"
              :text="record.user?.active ? 'Işjeň' : 'Işjeň däl'"
            />
          </template>
        </a-table-column>

        <a-table-column title="Soňky giren senesi" dataIndex="user" width="10rem">
          <template #default="{ text }">
            {{
              text?.last_login
                ? dayjs(new Date(text.last_login)).format('DD/MM/YYYY HH:mm')
                : '---------'
            }}
          </template>
        </a-table-column>
        <a-table-column
          title="Sazlamalar"
          fixed="right"
          width="8rem"
          dataIndex="id"
          v-if="auth.viewItem('superadmin')"
        >
          <template #default="{ text }">
            <div class="flex items-center gap-2">
              <router-link
                :to="{ name: 'update-student', params: { id: text } }"
                class="text-gray-700"
              >
                <EditOutlined class="text-lg" />
              </router-link>
              <a-popconfirm
                title="Siz çyndanam maglumaty pozmakçymy？"
                ok-text="Yes"
                cancel-text="No"
                @confirm="() => handleDelete(text)"
              >
                <DeleteOutlined class="text-lg cursor-pointer" />
              </a-popconfirm>
            </div>
          </template>
        </a-table-column>
      </a-table>

      <div class="bg-white mt-3 py-2 px-3 rounded shadow flex justify-end gap-4">
        <a-pagination
          :total="isSuccess ? data.count : 0"
          @change="onChange"
          show-size-changer
          :current="currentPage"
          :pageSize="pageSize"
        />
      </div>
    </section>
  </template>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useGetStudents, useDeleteStudent, useDeleteStudents } from './useStudents'
import { useGetJobs } from '../Jobs/useJobs'

import PageHeader from '@/components/PageHeader.vue'
import Error from '@/components/Error.vue'
import useCollapse from '@/stores/collapse'
import { EditOutlined, DeleteOutlined } from '@ant-design/icons-vue'
import BlurredImage from '@/components/BlurredImage.vue'
import dayjs from 'dayjs'
import useAuthStore from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const collapsed = useCollapse()

const currentPage = ref(Number(route.query.page) || 1)
const pageSize = ref(Number(route.query.limit) || 10)
const sortField = ref(route.query.sort || '')
const sortOrder = ref(route.query.order || '')
const selectedRows = ref([])
const auth = useAuthStore()
const selectedJobs = ref(route.query.jobId ? route.query.jobId.split(',').map(Number) : [])
const selectedYears = ref(route.query.year ? route.query.year.split(',').map(Number) : [])
const selectedActiveStatus = ref(
  route.query.active === 'true' ? true : route.query.active === 'false' ? false : null,
)
// Generate year filter options from current year down to 2015
const currentYear = new Date().getFullYear()
const yearFilterOptions = []
for (let y = currentYear; y >= 2015; y--) {
  yearFilterOptions.push({ text: y.toString(), value: y })
}

const queryKeys = computed(() => ({
  page: currentPage.value,
  limit: pageSize.value,
  sort: sortField.value || undefined,
  order: sortOrder.value === 'ascend' ? 'asc' : sortOrder.value === 'descend' ? 'desc' : undefined,
  jobId: selectedJobs.value.length > 0 ? selectedJobs.value.join(',') : undefined,
  year: selectedYears.value.length > 0 ? selectedYears.value.join(',') : undefined,
  active: selectedActiveStatus.value !== null ? selectedActiveStatus.value : undefined,
}))

const { isFetching, isSuccess, isError, error, data } = useGetStudents(queryKeys)
const { mutate: deleteStudent } = useDeleteStudent()
const { mutate: deleteStudents, isPending: isDeleteStudents } = useDeleteStudents()
const { data: jobs, isSuccess: isSuccessJobs } = useGetJobs()

const onChange = (page, limit) => {
  currentPage.value = page
  pageSize.value = limit
  router.push({ query: { ...route.query, page, limit } })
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

  // Update selected jobs filter if changed
  if (JSON.stringify(selectedJobs.value) !== JSON.stringify(filters.job || [])) {
    selectedJobs.value = filters.job || []
  }

  // Update selected years filter if changed
  if (JSON.stringify(selectedYears.value) !== JSON.stringify(filters.year || [])) {
    selectedYears.value = filters.year || []
  }

  if (selectedJobs.value.length > 0) {
    query.jobId = selectedJobs.value.join(',')
  } else {
    delete query.jobId
  }

  if (selectedYears.value.length > 0) {
    query.year = selectedYears.value.join(',')
  } else {
    delete query.year
  }
  if (filters.active && filters.active.length === 1) {
    selectedActiveStatus.value = filters.active[0]
    query.active = filters.active[0]
  } else {
    selectedActiveStatus.value = null
    delete query.active
  }

  router.push({ query: { ...route.query, ...query } })
}

const handleDelete = (id) => {
  deleteStudent(id)
}

const deleteRowSelections = () => {
  deleteStudents(selectedRows.value, {
    onSuccess: () => {
      selectedRows.value = []
    },
  })
}

const rowSelection = {
  checkStrictly: false,
  onChange: (keys, rows) => {
    selectedRows.value = rows.map((row) => row.id)
  },
}

onMounted(() => {
  document.title = 'Admin tarap | Talyplar'
})
</script>
