<template>
  <PageHeader
    pageName="Işgärler bölümi"
    btnName="Täze işgär goş"
    btnHref="new-worker"
    :selectedRows="selectedRows"
    :isDeleteSources="isDeleteWorkers"
    :isSuccess="isSuccess"
    :filteredTagsCount="data?.count"
    @delete="deleteRowSelections"
  />

  <Error v-if="isError" :error="error" />

  <template v-else>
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
        :row-selection="rowSelection"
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
          width="14rem"
        />

        <a-table-column title="Logini" key="user" dataIndex="user" width="14rem">
          <template #default="{ text }">
            {{ text?.username || '--------' }}
          </template>
        </a-table-column>

        <a-table-column title="Roly" key="user" dataIndex="user" width="10rem">
          <template #default="{ text }">
            {{ text?.role || '--------' }}
          </template>
        </a-table-column>

        <a-table-column title="Wezipesi" dataIndex="jobName" width="10rem" />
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
              text.last_login
                ? dayjs(new Date(text.last_login)).format('DD/MM/YYYY HH:mm')
                : '---------'
            }}
          </template>
        </a-table-column>

        <a-table-column title="Sazlamalar" fixed="right" width="7rem" dataIndex="id">
          <template #default="{ text }">
            <div class="flex items-center gap-2">
              <router-link
                :to="{ name: 'update-worker', params: { id: text } }"
                class="text-gray-700"
              >
                <EditOutlined class="text-lg" />
              </router-link>
              <a-popconfirm
                title="Siz çyndanam maglumaty pozmakçymy？"
                ok-text="Yes"
                cancel-text="No"
                v-if="auth.user?.workerId !== text && auth.viewItem('superadmin')"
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

import { useGetWorkers, useDeleteWorker, useDeleteWorkers } from './useWorkers'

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
const selectedActiveStatus = ref(
  route.query.active === 'true' ? true : route.query.active === 'false' ? false : null,
)
const queryKeys = computed(() => ({
  page: currentPage.value,
  limit: pageSize.value,
  sort: sortField.value || undefined,
  order: sortOrder.value === 'ascend' ? 'asc' : sortOrder.value === 'descend' ? 'desc' : undefined,
  active: selectedActiveStatus.value !== null ? selectedActiveStatus.value : undefined,
}))

const { isFetching, isSuccess, isError, error, data } = useGetWorkers(queryKeys)
const { mutate: deleteWorker } = useDeleteWorker()
const { mutate: deleteWorkers, isPending: isDeleteWorkers } = useDeleteWorkers()

const onChange = (page, limit) => {
  currentPage.value = page
  pageSize.value = limit
  router.push({ query: { ...route.query, page, limit } })
}

const onTableChange = (pagination, filters, sorter) => {
  const query = {}

  // Sorting
  if (sorter?.field && sorter?.order) {
    sortField.value = sorter.field
    sortOrder.value = sorter.order
    query.sort = sorter.field
    query.order = sorter.order === 'ascend' ? 'asc' : 'desc'
  } else {
    sortField.value = ''
    sortOrder.value = ''
  }

  // Active filter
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
  deleteWorker(id)
}

const deleteRowSelections = () => {
  deleteWorkers(selectedRows.value, {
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
  getCheckboxProps: (record) => ({
    disabled: record.id === auth.user.workerId,
  }),
}

onMounted(() => {
  document.title = 'Admin tarap | Işgärler'
})
</script>
