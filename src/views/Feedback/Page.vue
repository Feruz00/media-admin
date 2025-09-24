<template>
  <PageHeader
    pageName="Gelen hatlar"
    :btn="false"
    btnName="Täze fakultetiň maglumatyny goş"
    btnHref="new-faculty"
    :selectedRows="selectedRows"
    :isDeleteSources="isDeleteFeedbacks"
    :isSuccess="isSuccess"
    :filteredTagsCount="data?.count"
    @delete="deleteRowSelections"
  >
  </PageHeader>

  <Error v-if="isError" :error="error?.message || 'Serwerde näsazlyk bar'" />
  <a-table
    v-else
    :data-source="tableData"
    rowKey="id"
    class="mt-4 shadow rounded"
    bordered
    :loading="isFetching"
    :pagination="false"
    @change="onTableChange"
    :customRow="customRow"
    :row-selection="rowSelection"
  >
    <a-table-column title="T/b" key="index" width="4rem">
      <template #default="{ index }">
        {{ (currentPage - 1) * pageSize + (index + 1) }}
      </template>
    </a-table-column>
    <a-table-column
      title="Ady we familiýasy"
      key="fullName"
      dataIndex="fullName"
      :sorter="true"
      :sortOrder="sortField === 'fullName' ? sortOrder : false"
    />
    <a-table-column
      title="Telefon belgisi"
      key="phone"
      dataIndex="phone"
      :sorter="true"
      :sortOrder="sortField === 'phone' ? sortOrder : false"
    />
    <a-table-column title="Teswir" key="text" dataIndex="text">
      <template #default="{ text }">
        <a class="cursor-pointer hover:text-blue-600">
          {{ text.length > 100 ? text.slice(0, 100) + '...' : text }}
        </a>
      </template>
    </a-table-column>
    <a-table-column
      title="Sene"
      key="createdAt"
      dataIndex="createdAt"
      :sorter="true"
      :sortOrder="sortField === 'createdAt' ? sortOrder : false"
    >
      <template #default="{ text }">
        {{ dayjs(text).format('DD-MM-YYYY HH:mm:ss') }}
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
  <FeedbackModal
    v-if="modalVisible"
    :visible="modalVisible"
    :feedbackId="selectedFeedbackId"
    @close="closeModal"
  />
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { DeleteOutlined, FilterFilled, FilterOutlined } from '@ant-design/icons-vue'
import Error from '@/components/Error.vue'
import dayjs from 'dayjs'
import FeedbackModal from './FeedbackModal.vue'
import { useDeleteFeedback, useDeleteFeedbacks, useGetFeedbacks } from './useFeedback'
import PageHeader from '@/components/PageHeader.vue'

const route = useRoute()
const router = useRouter()

const pageSize = ref(Number(route.query.limit) || 10)
const currentPage = ref(Number(route.query.page) || 1)
const sortField = ref(route.query.sort || null)
const sortOrder = ref(route.query.order || null)
const fullName = ref(route.query.fullName || null)
const phone = ref(route.query.phone || null)
const filterFullName = ref(fullName.value)
const filterPhone = ref(phone.value)
const popoverVisible = ref(false)

const queryKey = computed(() => ({
  page: currentPage.value,
  limit: pageSize.value,
  sort: sortField.value,
  order: sortOrder.value,
  fullName: fullName.value,
  phone: phone.value,
}))

const { isFetching, isError, isSuccess, data, error } = useGetFeedbacks(queryKey)
const tableData = computed(() => data.value?.data || [])
const selectedRows = ref([])
const { mutate: deleteFeedbacks, isPending: isDeleteFeedbacks } = useDeleteFeedbacks()

const { mutate: deleteFn } = useDeleteFeedback()

const handleDelete = (id) => {
  deleteFn(id)
}
const deleteRowSelections = () => {
  deleteFeedbacks(selectedRows.value, {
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
const applyFilters = () => {
  fullName.value = filterFullName.value
  phone.value = filterPhone.value
  popoverVisible.value = false
  currentPage.value = 1

  const query = {
    ...route.query,
    page: currentPage.value,
    limit: pageSize.value,
    ...(fullName.value && { fullName: fullName.value }),
    ...(phone.value && { phone: phone.value }),
  }

  router.push({ query })
}

const onTableChange = (_, __, sorter) => {
  const query = { ...route.query }

  if (sorter?.field && sorter?.order) {
    sortField.value = sorter.field
    sortOrder.value = sorter.order === 'ascend' ? 'asc' : 'desc'
    query.sort = sorter.field
    query.order = sortOrder.value
  } else {
    sortField.value = null
    sortOrder.value = null
    delete query.sort
    delete query.order
  }

  currentPage.value = 1
  query.page = 1

  router.push({ query })
}

const onChange = (page, limit) => {
  currentPage.value = page
  pageSize.value = limit
  router.push({
    query: {
      ...route.query,
      page,
      limit,
    },
  })
}

const modalVisible = ref(false)
const selectedFeedbackId = ref(null)

const openModal = (id) => {
  console.log(id)
  selectedFeedbackId.value = id
  modalVisible.value = true
}

const closeModal = () => {
  modalVisible.value = false
  selectedFeedbackId.value = null
}

// Make rows clickable
const customRow = (record) => ({
  onClick: () => openModal(record.id),
})
</script>
