<template>
  <PageHeader
    pageName="Dersler bölümi"
    btnName="Täze ders goş"
    btnHref="new-course"
    :btn="auth.viewItem('superadmin')"
    :selectedRows="selectedRows"
    :isDeleteSources="isDeleteCourses"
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
        :row-selection="auth.viewItem('superadmin') ? rowSelection : null"
      >
        <a-table-column title="T/b" key="index" fixed="left" width="4rem">
          <template #default="{ index }">
            {{ (currentPage - 1) * pageSize + (index + 1) }}
          </template>
        </a-table-column>

        <a-table-column
          title="Ady"
          dataIndex="name"
          fixed="left"
          :sorter="true"
          :sortOrder="sortField === 'name' ? sortOrder : null"
          width="14rem"
        />

        <a-table-column
          title="Degişli kafedrasy"
          key="department"
          dataIndex="department"
          width="12rem"
          :filters="
            isSuccessDepartments
              ? departments.data.map((row) => ({ text: row.name, value: row.id }))
              : []
          "
          :filterMultiple="true"
          :filteredValue="selectedDepartments"
        >
          <template #default="{ text }">
            {{ text?.name || '—' }}
          </template>
        </a-table-column>

        <a-table-column title="Beýany" dataIndex="description" key="description" width="20rem">
          <template #default="{ text }">
            {{ text || '—' }}
          </template>
        </a-table-column>

        <a-table-column
          title="Bellenen mugallymlar"
          dataIndex="teachers"
          key="teachers"
          width="15rem"
        >
          <template #default="{ record }">
            {{ record.teachers.map((row) => row.fullName).join(', ') }}
          </template>
        </a-table-column>
        <a-table-column
          v-if="auth.viewItem('superadmin')"
          title="Sazlamalar"
          fixed="right"
          width="8rem"
          dataIndex="id"
        >
          <template #default="{ text }">
            <div class="flex items-center gap-2">
              <router-link
                :to="{ name: 'update-course', params: { id: text } }"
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

import PageHeader from '@/components/PageHeader.vue'
import Error from '@/components/Error.vue'
import useCollapse from '@/stores/collapse'
import { EditOutlined, DeleteOutlined } from '@ant-design/icons-vue'

import { useGetCourses, useDeleteCourse, useDeleteCourses } from './useCourses'
import { useGetDepartments } from '../Departments/useDeparments'
import useAuthStore from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const collapsed = useCollapse()

const currentPage = ref(Number(route.query.page) || 1)
const pageSize = ref(Number(route.query.limit) || 10)
const sortField = ref(route.query.sort || '')
const sortOrder = ref(route.query.order || '')
const selectedRows = ref([])
const selectedDepartments = ref(
  route.query.departmentId ? route.query.departmentId.split(',').map(Number) : [],
)
const queryKeys = computed(() => ({
  page: currentPage.value,
  limit: pageSize.value,
  sort: sortField.value || undefined,
  order: sortOrder.value === 'ascend' ? 'asc' : sortOrder.value === 'descend' ? 'desc' : undefined,
  departmentId:
    selectedDepartments.value.length > 0 ? selectedDepartments.value.join(',') : undefined,
}))
const auth = useAuthStore()
const { data: departments, isSuccess: isSuccessDepartments } = useGetDepartments()

const { isFetching, isSuccess, isError, error, data } = useGetCourses(queryKeys)
const { mutate: deleteCourse } = useDeleteCourse()
const { mutate: deleteCourses, isPending: isDeleteCourses } = useDeleteCourses()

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
  if (JSON.stringify(selectedDepartments.value) !== JSON.stringify(filters.department || [])) {
    selectedDepartments.value = filters.department || []
  }
  if (selectedDepartments.value.length > 0) {
    query.departmentId = selectedDepartments.value.join(',')
  } else {
    delete query.departmentId
  }
  router.push({ query: { ...route.query, ...query } })
}

const handleDelete = (id) => {
  deleteCourse(id)
}

const deleteRowSelections = () => {
  deleteCourses(selectedRows.value, {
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
  document.title = 'Admin tarap | Dersler'
})
</script>
