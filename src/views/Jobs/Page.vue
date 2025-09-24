<template>
  <PageHeader
    pageName="Hünärler bölümi"
    btnName="Täze hünäriň maglumatyny goş"
    btnHref="new-jobs"
    :btn="auth.viewItem('superadmin')"
    :selectedRows="selectedRows"
    :isDeleteSources="isDeleteJobs"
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
        rowKey="id"
        class="mt-4 shadow rounded"
        :dataSource="data?.data || []"
        @change="onTableChange"
        :scroll="{ x: 'max-content', y: '650px' }"
        :row-selection="auth.viewItem('superadmin') ? rowSelection : null"
      >
        <a-table-column title="T/b" key="index" fixed="left" width="2rem">
          <template #default="{ index }">
            {{ (currentPage - 1) * pageSize + (index + 1) }}
          </template>
        </a-table-column>

        <a-table-column
          title="Hünäriň ady"
          dataIndex="name"
          fixed="left"
          width="10rem"
          :sorter="true"
          :sortOrder="sortField === 'name' ? sortOrder : null"
        />
        <a-table-column title="Hünäriň beýany" dataIndex="description" width="25rem" />
        <a-table-column
          title="Degişli fakulteti"
          dataIndex="faculty"
          width="10rem"
          :filters="
            isSuccessFaculties ? faculties.data.map((f) => ({ text: f.name, value: f.id })) : []
          "
          :filterMultiple="true"
          :filteredValue="selectedFaculties"
        >
          <template #default="{ text }">
            {{ text?.name }}
          </template>
        </a-table-column>

        <a-table-column
          v-if="auth.viewItem('superadmin')"
          title="Sazlamalar"
          fixed="right"
          width="10rem"
          dataIndex="id"
        >
          <template #default="{ text }">
            <div class="flex items-center gap-2">
              <router-link :to="{ name: 'update-jobs', params: { id: text } }">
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

      <div
        class="bg-white mt-3 py-2 px-3 rounded shadow flex flex-row items-center justify-end gap-4"
      >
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
import { computed, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { EditOutlined, DeleteOutlined } from '@ant-design/icons-vue'
import PageHeader from '@/components/PageHeader.vue'
import Error from '@/components/Error.vue'
import { useGetJobs, useDeleteJob, useDeleteJobs } from './useJobs'
import { useGetFaculties } from '../Faculty/useFaculties'
import useCollapse from '@/stores/collapse'
import useAuthStore from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const collapsed = useCollapse()

// Pagination & sorting
const pageSize = ref(Number(route.query.limit) || 10)
const currentPage = ref(Number(route.query.page) || 1)
const sortField = ref(route.query.sort || '')
const sortOrder = ref(route.query.order || '')
const selectedFaculties = ref([])
const selectedRows = ref([])
const auth = useAuthStore()
const queryKeys = computed(() => ({
  facultyId: selectedFaculties.value?.join(',') || undefined,
  page: currentPage.value,
  limit: pageSize.value,
  sort: sortField.value || undefined,
  order: sortOrder.value === 'ascend' ? 'asc' : sortOrder.value === 'descend' ? 'desc' : undefined,
}))

const { isFetching, isError, error, isSuccess, data } = useGetJobs(queryKeys)
const { data: faculties, isSuccess: isSuccessFaculties } = useGetFaculties()
const { mutate: deleteFn } = useDeleteJob()
const { mutate: deleteJobs, isPending: isDeleteJobs } = useDeleteJobs()

const deleteRowSelections = () => {
  deleteJobs(selectedRows.value, {
    onSuccess: () => {
      selectedRows.value = []
    },
  })
}

const rowSelection = ref({
  checkStrictly: false,
  onChange: (selectedRowKeys, rows) => {
    selectedRows.value = rows.map((row) => row.id)
  },
})

const handleDelete = (id) => {
  deleteFn(id)
}

const onTableChange = (pagination, filters, sorter) => {
  let query = {}
  let hasChanges = false

  // Sorting
  if (sorter?.field && sorter?.order) {
    if (sortField.value !== sorter.field || sortOrder.value !== sorter.order) {
      sortField.value = sorter.field
      sortOrder.value = sorter.order
      query.sort = sorter.field
      query.order = sorter.order === 'ascend' ? 'asc' : 'desc'
      hasChanges = true
    }
  } else if (sortField.value || sortOrder.value) {
    sortField.value = ''
    sortOrder.value = ''
    query.sort = undefined
    query.order = undefined
    hasChanges = true
  }

  // Filters
  if (JSON.stringify(selectedFaculties.value) !== JSON.stringify(filters.faculty || [])) {
    selectedFaculties.value = filters.faculty || []
    query.facultyId = selectedFaculties.value.join(',')
    hasChanges = true
  }

  if (hasChanges) addQuery(query)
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
      ...route.query,
      page: currentPage.value,
      limit,
    },
  })
}

const addQuery = (query) => {
  const q = { ...route.query, ...query }
  Object.keys(q).forEach((key) => {
    if (!q[key]) delete q[key]
  })
  router.push({ query: q })
}

onMounted(() => {
  document.title = 'Admin tarap | Hünärler'
  if (route.query.facultyId) {
    selectedFaculties.value = route.query.facultyId.split(',').map(Number)
  }
})
</script>
