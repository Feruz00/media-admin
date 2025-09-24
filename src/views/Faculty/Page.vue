<template>
  <PageHeader
    pageName="Fakultetler bölümi"
    :btn="auth.viewItem('superadmin')"
    btnName="Täze fakultetiň maglumatyny goş"
    btnHref="new-faculty"
    :selectedRows="selectedRows"
    :isDeleteSources="isDeleteFaculties"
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
          title="Fakultediň ady"
          fixed="left"
          :sorter="true"
          :sortOrder="sortField === 'name' ? sortOrder : null"
          dataIndex="name"
          width="20rem"
        />
        <a-table-column title="Fakultediň beýany" dataIndex="description" width="25rem" />
        <a-table-column
          title="Fakultede bellenen jogapkärler"
          dataIndex="leads"
          class="line-clamp-3"
          width="15rem"
        >
          <template #default="{ text }">
            <p class="line-clamp-3">
              {{ text.map((row) => row.fullName).join(', ') }}
            </p>
          </template>
        </a-table-column>
        <a-table-column
          title="Sazlamalar"
          width="10rem"
          fixed="right"
          dataIndex="id"
          v-if="auth.viewItem('superadmin')"
        >
          <template #default="{ text }">
            <div class="flex items-center gap-2">
              <router-link
                :to="{ name: 'update-faculty', params: { id: text } }"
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
    </section>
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
  </template>

  <input class="hidden" type="file" accept=".xls,.xlsx" ref="excel" @change="handleFileUpload" />
</template>

<script setup>
import Error from '@/components/Error.vue'
import {
  useDeleteFaculties,
  useDeleteFaculty,
  useGetFaculties,
  useUplodExcelFacultyInfo,
  useUplodExcelFacultyUsersInfo,
} from './useFaculties'
import { EditOutlined, DeleteOutlined } from '@ant-design/icons-vue'
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { computed } from 'vue'
import useCollapse from '@/stores/collapse'
import PageHeader from '@/components/PageHeader.vue'
import useAuthStore from '@/stores/auth'

const route = useRoute(),
  router = useRouter()

const auth = useAuthStore()
const pageSize = ref(Number(route.query.limit) || 10)
const currentPage = ref(Number(route.query.page) || 1)
const sortField = ref(route.query.sort || '')
const sortOrder = ref(route.query.order || '')
const selectedRows = ref([])
const collapsed = useCollapse()
const queryKeys = computed(() => ({
  page: currentPage.value,
  limit: pageSize.value,
  sort: sortField.value ? sortField.value : undefined,
  order: sortOrder.value ? (sortOrder.value === 'ascend' ? 'asc' : 'desc') : undefined,
}))
const { isFetching, isError, error, isSuccess, data } = useGetFaculties(queryKeys)
const { mutate: deleteFaculties, isPending: isDeleteFaculties } = useDeleteFaculties()

const { mutate: deleteFn } = useDeleteFaculty()

const { mutate: uploadFacultyInfo } = useUplodExcelFacultyInfo()
const { mutate: uploadUserInfo } = useUplodExcelFacultyUsersInfo()

const deleteRowSelections = () => {
  deleteFaculties(selectedRows.value, {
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
const excel = ref(null)
const dropdownKey = ref(null)
const handleDelete = (id) => {
  deleteFn(id)
}
const handleMenuClick = (e) => {
  dropdownKey.value = e.key
  if (excel.value) {
    excel.value.click()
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

  if (hasChanges) {
    addQuery(query)
  }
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
const handleFileUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  if (file) {
    const formData = new FormData()
    formData.append('file', file)
    if (dropdownKey.value == '1') {
      await uploadFacultyInfo(formData)
    } else {
      await uploadUserInfo(formData)
    }
    // console.log('Uploaded file:', formData.get('file'), typeof dropdownKey.value)
  }
}
onMounted(() => {
  document.title = 'Admin tarap | Fakultetler '
})
</script>
