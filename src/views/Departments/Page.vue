<template>
  <PageHeader
    pageName="Kafedralar bölümi"
    btnName="Täze kafedranyň maglumatyny goş"
    btnHref="new-department"
    :btn="auth.viewItem('superadmin')"
    :selectedRows="selectedRows"
    :isDeleteSources="isDeleteDepartments"
    :isSuccess="isSuccess"
    :filteredTagsCount="data?.count"
    @delete="deleteRowSelections"
  >
  </PageHeader>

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
        <a-table-column title="T/b" key="index" fixed="left" width="2rem">
          <template #default="{ index }">
            {{ (currentPage - 1) * pageSize + (index + 1) }}
          </template>
        </a-table-column>
        <a-table-column
          title="Kafedranyň ady"
          :sorter="true"
          :sortOrder="sortField === 'name' ? sortOrder : null"
          dataIndex="name"
          fixed="left"
          width="10rem"
        />
        <a-table-column title="Kafedranyň beýany" dataIndex="description" width="25rem" />
        <a-table-column
          title="Kafedra bellenen jogapkärler"
          dataIndex="leads"
          class="line-clamp-3"
          width="10rem"
        >
          <template #default="{ text }">
            <p class="line-clamp-3">
              {{ text.map((row) => row.fullName).join(', ') }}
            </p>
          </template>
        </a-table-column>
        <a-table-column
          title="Degişli fakulteti"
          dataIndex="faculty"
          width="10rem"
          :filters="
            isSuccessFaculties
              ? faculties.data.map((row) => ({ text: row.name, value: row.id }))
              : []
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
              <router-link
                :to="{ name: 'update-department', params: { id: text } }"
                class="text-gray-700"
              >
                <EditOutlined class="text-lg" />
              </router-link>
              <div>
                <a-popconfirm
                  title="Siz çyndanam maglumaty pozmakçymy？"
                  ok-text="Yes"
                  cancel-text="No"
                  @confirm="() => handleDelete(text)"
                >
                  <DeleteOutlined class="text-lg cursor-pointer" />
                </a-popconfirm>
              </div>
            </div>
          </template>
        </a-table-column>
      </a-table>
      <div
        class="bg-white mt-3 py-2 px-3 rounded shadow flex flex-row items-center justify-end gap-4"
      >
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
    </section>
  </template>

  <input class="hidden" type="file" accept=".xls,.xlsx" ref="excel" @change="handleFileUpload" />
</template>

<script setup>
import { EditOutlined, DeleteOutlined } from '@ant-design/icons-vue'

import { computed, ref } from 'vue'
import { useDeleteDepartment, useDeleteDepartments, useGetDepartments } from './useDeparments'
import Error from '@/components/Error.vue'
import { onMounted } from 'vue'
import { useGetFaculties } from '../Faculty/useFaculties'
import { useRoute, useRouter } from 'vue-router'
import PageHeader from '@/components/PageHeader.vue'
import useCollapse from '@/stores/collapse'
import useAuthStore from '@/stores/auth'

const route = useRoute(),
  router = useRouter()

const pageSize = ref(Number(route.query.limit) || 10)
const currentPage = ref(Number(route.query.page) || 1)
const excel = ref(null)
const dropdownKey = ref(null)
const sortField = ref(route.query.sort || '')
const sortOrder = ref(route.query.order || '')
const selectedFaculties = ref([])
const selectedRows = ref([])
const collapsed = useCollapse()
const auth = useAuthStore()
const queryKeys = computed(() => ({
  facultyId: selectedFaculties.value ? selectedFaculties.value.join(',') : undefined,
  page: currentPage.value,
  limit: pageSize.value,
  sort: sortField.value ? sortField.value : undefined,
  order: sortOrder.value ? (sortOrder.value === 'ascend' ? 'asc' : 'desc') : undefined,
}))
const { isFetching, isError, error, isSuccess, data } = useGetDepartments(queryKeys)
const { mutate: deleteFn } = useDeleteDepartment()
const { mutate: deleteDepartmens, isPending: isDeleteDepartments } = useDeleteDepartments()

const { data: faculties, isSuccess: isSuccessFaculties } = useGetFaculties()

const deleteRowSelections = () => {
  deleteDepartmens(selectedRows.value, {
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

const handleMenuClick = (e) => {
  dropdownKey.value = e.key
  if (excel.value) {
    excel.value.click()
  }
}
const handleDelete = (id) => {
  deleteFn(id)
}

const onTableChange = (pagination, filter, sorter, extra) => {
  let query = {}
  let hasChanges = false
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
    }
  }
  if (JSON.stringify(selectedFaculties.value) !== JSON.stringify(filter.faculty || [])) {
    selectedFaculties.value = filter.faculty || []
    hasChanges = true
  }

  if (selectedFaculties.value.length > 0) {
    query.facultyId = selectedFaculties.value.join(',')
  } else {
    delete query.facultyId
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
const addQuery = (query) => {
  const q = { ...route.query, ...query }

  Object.keys(q).forEach((key) => {
    if (!q[key]) {
      delete q[key]
    }
  })

  router.push({ query: q })
}

onMounted(() => {
  document.title = 'Admin tarap | Kafedralar '
  if (route.query.facultyId) {
    selectedFaculties.value = route.query.facultyId.split(',').map(Number)
  }
})
</script>
