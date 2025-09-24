<template>
  <div class="bg-white py-2 px-3 rounded shadow flex flex-row items-center justify-between">
    <div>Ulanyjylar bölümi</div>
    <div class="flex flex-row gap-2 items-center">
      <router-link :to="{ name: 'new-user' }">
        <a-button type="primary">Täze ulanyjynyň maglumatyny goş</a-button>
      </router-link>
      <!-- <a-dropdown>
        <template #overlay>
          <a-menu @click="handleMenuClick">
            <a-menu-item key="1"> Ulanyjylaryň maglumatlaryny ýüklemek </a-menu-item>
          </a-menu>
        </template>
        <a-button> Excel arkaly import </a-button>
      </a-dropdown> -->
    </div>
  </div>
  <Error v-if="isError" :error="error" />
  <a-table
    v-else
    :loading="isFetching"
    :pagination="false"
    bordered
    :dataSource="data?.data || []"
    class="mt-4 shadow rounded"
    @change="onTableChange"
  >
    <a-table-column title="T/b" key="index" width="4rem">
      <template #default="{ index }">
        {{ (currentPage - 1) * pageSize + (index + 1) }}
      </template>
    </a-table-column>
    <a-table-column title="Suraty" dataIndex="picture">
      <template #default="{ text }">
        <div
          class="h-12 w-12 flex items-center justify-center rounded-full overflow-hidden border border-gray-300"
        >
          <BlurredImage v-if="text?.path" :path="text.path" :smallPath="text.small_path" />
          <UserOutlined class="text-xl" v-else />
        </div>
      </template>
    </a-table-column>
    <a-table-column
      title="Ulanyjyň ady"
      dataIndex="fullName"
      :filteredValue="fullName ? [fullName] : null"
    >
      <template #filterDropdown="{ setSelectedKeys, confirm, clearFilters }">
        <div class="p-4 w-60">
          <a-input
            v-model:value="filterFullName"
            placeholder="Gözleg..."
            allow-clear
            @pressEnter="() => applyFullNameFilter(setSelectedKeys, confirm)"
          />
          <div class="flex justify-end gap-2 mt-2">
            <a-button type="link" @click="() => resetFullNameFilter(clearFilters, confirm)"
              >Reset</a-button
            >
            <a-button type="primary" @click="() => applyFullNameFilter(setSelectedKeys, confirm)"
              >OK</a-button
            >
          </div>
        </div>
      </template>
    </a-table-column>
    <a-table-column
      title="Ulanyjyň logini"
      dataIndex="username"
      :filteredValue="username ? [username] : null"
    >
      <template #filterDropdown="{ setSelectedKeys, confirm, clearFilters }">
        <div class="p-4 w-60">
          <a-input
            v-model:value="filterUsername"
            placeholder="Gözleg..."
            allow-clear
            @pressEnter="() => applyUsernameFilter(setSelectedKeys, confirm)"
          />
          <div class="flex justify-end gap-2 mt-2">
            <a-button type="link" @click="() => resetUsernameFilter(clearFilters, confirm)"
              >Reset</a-button
            >
            <a-button type="primary" @click="() => applyUsernameFilter(setSelectedKeys, confirm)"
              >OK</a-button
            >
          </div>
        </div>
      </template>
    </a-table-column>

    <a-table-column
      title="Wezipesi"
      dataIndex="jobType"
      :filters="[
        {
          text: 'Sistema işgärleri',
          value: 'worker',
        },
        {
          text: 'Mugallymlar',
          value: 'teacher',
        },
        {
          text: 'Talyplar',
          value: 'student',
        },
      ]"
      :filterMultiple="true"
      :filteredValue="jobType"
    >
      <template #default="{ text }">
        {{ text }}
      </template>
    </a-table-column>

    <a-table-column
      title="Hünäri"
      dataIndex="jobs"
      :filters="isSuccessJobs ? jobs.data.map((row) => ({ text: row.name, value: row.id })) : []"
      :filterMultiple="true"
      :filteredValue="selectedJobs"
    >
      <template #default="{ text }">
        {{ text ? text.name : '---' }}
      </template>
    </a-table-column>

    <a-table-column
      title="Kafedrasy"
      dataIndex="department"
      :filters="
        isSuccessDepartments
          ? departments.data.map((row) => ({ text: row.name, value: row.id }))
          : []
      "
      :filterMultiple="true"
      :filteredValue="selectedDepartments"
    >
      <template #default="{ text }">
        {{ text ? text.name : '---' }}
      </template>
    </a-table-column>
    <a-table-column
      title="Status"
      dataIndex="active"
      :filters="[
        {
          text: 'Active',
          value: 'true',
        },
        {
          text: 'Deactive',
          value: 'false',
        },
      ]"
      :filterMultiple="true"
      :filteredValue="active"
    >
      <template #default="{ text }">
        <span
          class="font-semibold"
          :class="{
            'text-green-500': text,
            'text-red-500': !text,
          }"
        >
          {{ text ? 'Active' : 'Deactive' }}
        </span>
      </template>
    </a-table-column>

    <a-table-column
      title="Kabul edilen ýyly"
      dataIndex="year"
      :filters="years"
      :filteredValue="selectedYears"
      :filterMultiple="true"
    >
    </a-table-column>
    <a-table-column
      title="Ygtyýarlygy"
      dataIndex="role"
      :filters="[
        {
          text: 'Admin',
          value: 'admin',
        },
        {
          text: 'Moderator',
          value: 'moderator',
        },
        {
          text: 'User',
          value: 'user',
        },
      ]"
      :filterMultiple="true"
      :filteredValue="role"
    />
    <a-table-column title="Sazlamalar" width="5rem" dataIndex="id">
      <template #default="{ text }">
        <div class="flex items-center gap-2">
          <router-link :to="{ name: 'update-user', params: { id: text } }" class="text-gray-700">
            <EditOutlined class="text-lg" />
          </router-link>
          <div>
            <a-popconfirm
              title="Siz çyndanam maglumaty pozmakçymy？"
              ok-text="Yes"
              cancel-text="No"
              placement="topRight"
              @confirm="() => handleDelete(text)"
            >
              <DeleteOutlined class="text-lg cursor-pointer" />
            </a-popconfirm>
          </div>
        </div>
      </template>
    </a-table-column>
  </a-table>
  <div class="bg-white mt-3 py-2 px-3 rounded shadow flex flex-row items-center justify-end gap-4">
    <div class="flex flex-row items-center gap-2">
      <a-pagination
        :total="isSuccess ? data.count : 0"
        @change="onChange"
        show-size-changer
        :current="currentPage"
        :pageSize="pageSize"
      />
    </div>
  </div>
  <input class="hidden" type="file" accept=".xls,.xlsx" ref="excel" @change="handleFileUpload" />
</template>

<script setup>
import { computed, ref } from 'vue'
import { useDeleteUser, useGetUsers } from './useUser'
import Error from '@/components/Error.vue'
import { DeleteOutlined, EditOutlined, UserOutlined } from '@ant-design/icons-vue'
import { useRoute, useRouter } from 'vue-router'
import { onMounted } from 'vue'
import { useGetDepartments } from '../Departments/useDeparments'
import { useGetJobs } from '../Jobs/useJobs'
import BlurredImage from '@/components/BlurredImage.vue'
const excel = ref(null)
const dropdownKey = ref(null)

const route = useRoute(),
  router = useRouter()

const pageSize = ref(Number(route.query.limit) || 10)
const currentPage = ref(Number(route.query.page) || 1)

const selectedDepartments = ref(route.query?.departmentId?.split(',')?.map(Number) || [])
const selectedJobs = ref(route.query?.jobId?.split(',')?.map(Number) || [])

const role = ref(route.query?.role?.split(',') || [])
const active = ref(route.query?.active?.split(',') || [])
const jobType = ref(route.query?.jobType?.split(',') || [])

const selectedYears = ref(route.query?.year?.split(',')?.map(Number) || [])

const years = computed(() => {
  const start = 2018
  const end = new Date().getFullYear()
  return Array.from({ length: end - start + 1 }, (_, i) => ({
    text: `${start + i}`,
    value: start + i,
  }))
})

const fullName = ref(route.query?.fullName || '')
const filterFullName = ref(fullName.value)

const username = ref(route.query?.username || '')
const filterUsername = ref(username.value)

const searchUserQuery = computed(() => ({
  page: currentPage.value,
  limit: pageSize.value,
  departmentId: selectedDepartments.value?.join(',') || undefined,
  jobId: selectedJobs.value?.join(',') || undefined,
  role: role.value?.join(',') || undefined,
  active: active.value?.join(',') || undefined,
  jobType: jobType.value?.join(',') || undefined,
  year: selectedYears.value?.join(',') || undefined,
  fullName: fullName.value || undefined,
  username: username.value || undefined,
}))

const {
  isFetching: isFetchingDepartments,
  isSuccess: isSuccessDepartments,
  data: departments,
} = useGetDepartments()

const { isFetching: isFetchingJobs, isSuccess: isSuccessJobs, data: jobs } = useGetJobs()

const { isFetching, isLoading, isError, error, isSuccess, data } = useGetUsers(searchUserQuery)

const handleMenuClick = (e) => {
  dropdownKey.value = e.key
  if (excel.value) {
    excel.value.click()
  }
}

const handleFileUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  if (file) {
    const formData = new FormData()
    formData.append('file', file)
    if (dropdownKey.value == '1') {
      // await uploadJobInfo(formData)
    }
  }
}

const onTableChange = (pagination, filter, sorter, extra) => {
  let query = {}
  let hasChanges = false

  if (JSON.stringify(selectedJobs.value) !== JSON.stringify(filter.jobs || [])) {
    selectedJobs.value = filter.jobs || []
    hasChanges = true
  }

  if (selectedJobs.value.length > 0) {
    query.jobId = selectedJobs.value.join(',')
  } else {
    delete query.jobId
  }

  if (JSON.stringify(selectedDepartments.value) !== JSON.stringify(filter.department || [])) {
    selectedDepartments.value = filter.department || []
    hasChanges = true
  }

  if (selectedDepartments.value.length > 0) {
    query.departmentId = selectedDepartments.value.join(',')
  } else {
    delete query.departmentId
  }

  if (JSON.stringify(active.value) !== JSON.stringify(filter.active || [])) {
    active.value = filter.active || []
    hasChanges = true
  }

  if (active.value.length > 0) {
    query.active = active.value.join(',')
  } else {
    delete query.active
  }

  if (JSON.stringify(role.value) !== JSON.stringify(filter.role || [])) {
    role.value = filter.role || []
    hasChanges = true
  }

  if (role.value.length > 0) {
    query.role = role.value.join(',')
  } else {
    delete query.role
  }

  if (JSON.stringify(jobType.value) !== JSON.stringify(filter.jobType || [])) {
    jobType.value = filter.jobType || []
    hasChanges = true
  }

  if (jobType.value.length > 0) {
    query.jobType = jobType.value.join(',')
  } else {
    delete query.jobType
  }
  if (JSON.stringify(selectedYears.value) !== JSON.stringify(filter.year || [])) {
    selectedYears.value = filter.year || []
    hasChanges = true
  }

  if (selectedYears.value.length > 0) {
    query.year = selectedYears.value.join(',')
  } else {
    delete query.year
  }
  if (hasChanges) {
    addQuery(query)
  }
}
const onChange = (page, limit) => {
  if (limit !== pageSize.value) {
    pageSize.value = limit
    currentPage.value = 1
  } else if (page !== currentPage.value) {
    currentPage.value = page
  }

  router.push({
    query: {
      page: currentPage.value,
      limit: limit,
    },
  })
}

const applyFullNameFilter = (setSelectedKeys, confirm) => {
  fullName.value = filterFullName.value
  confirm()
  updateQuery()
}

const resetFullNameFilter = (clearFilters, confirm) => {
  fullName.value = ''
  filterFullName.value = ''
  clearFilters()
  confirm()
  updateQuery()
}
const updateQuery = () => {
  const query = {
    ...route.query,
    fullName: fullName.value || undefined,
    page: 1,
  }
  router.push({ query })
  currentPage.value = 1
}

const applyUsernameFilter = (setSelectedKeys, confirm) => {
  username.value = filterUsername.value
  confirm()
  updateQueryUsername()
}

const resetUsernameFilter = (clearFilters, confirm) => {
  username.value = ''
  filterUsername.value = ''
  clearFilters()
  confirm()
  updateQueryUsername()
}
const updateQueryUsername = () => {
  const query = {
    ...route.query,
    username: username.value || undefined,
    page: 1,
  }
  router.push({ query })
  currentPage.value = 1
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
const { mutate: deleteFn } = useDeleteUser()
const handleDelete = (id) => {
  deleteFn(id)
}

onMounted(() => {
  document.title = 'Admin tarap | Ulanyjylar '
})
</script>
