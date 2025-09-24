<template>
  <PageHeader
    pageName="Bölümler sahypasy"
    btnName="Täze bölüm goş"
    btnHref="new-category"
    :selectedRows="selectedRows"
    :isDeleteSources="isDeleteSources"
    :isSuccess="isSuccess"
    :filteredTagsCount="categories?.count"
    @delete="deleteRowSelections"
  >
    <a-segmented :options="tabOptions" v-model:value="selectedTab" @change="handleTabSwitch" />
  </PageHeader>

  <Error v-if="isError" />
  <template v-else-if="!isError">
    <section
      class="bg-white py-2 px-3 rounded shadow mt-3"
      :class="{
        ' w-[calc(100vw-20rem-1.5rem)] ': !collapsed.collapsed,
        ' w-[calc(100vw-2.5rem)] ': collapsed.collapsed,
      }"
    >
      <a-table
        :dataSource="categories?.data"
        :loading="isFetching"
        :pagination="false"
        rowKey="id"
        bordered
        @change="onTableChange"
        :scroll="{ x: '100%', y: '650px' }"
        :row-selection="rowSelection"
      >
        <a-table-column title="T/b" key="index" fixed="left" width="5rem">
          <template #default="{ index }">
            {{ (currentPage - 1) * pageSize + (index + 1) }}
          </template>
        </a-table-column>
        <a-table-column dataIndex="title" :ellipsis="true">
          <template #title>
            <div class="flex flex-col gap-1 w-full">
              <div>Bölümiň ady</div>
              <a-input-search
                enter-button
                allowClear
                v-model:value="title"
                placeholder="Search title"
                class="font-normal w-full"
                @pressEnter="onPressEnter"
                @search="onPressEnter"
              />
            </div>
          </template>
        </a-table-column>

        <a-table-column title="Sazlamalar" dataIndex="id" width="7rem">
          <template #default="{ text }">
            <div class="flex flex-row items-center gap-2 text-base">
              <router-link
                class="flex items-center justify-center"
                :to="{ name: 'update-category', params: { id: text } }"
              >
                <EditOutlined class="cursor-pointer" />
              </router-link>

              <a-popconfirm
                placement="leftTop"
                title="Çeşmäniň maglumatlaryny pozmakçymy?"
                ok-text="Yes"
                cancel-text="No"
                :loading="isDeletePending"
                @confirm="() => handleDelete(text)"
              >
                <DeleteOutlined class="select-none cursor-pointer" />
              </a-popconfirm>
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
          :total="isSuccess ? categories.count : 0"
          @change="onChange"
          show-size-changer
          :current="currentPage"
          :pageSize="pageSize"
          :show-total="(total) => `Jemi: ${total} sany`"
        />
      </div>
    </div>
  </template>
</template>

<script setup>
import PageHeader from '@/components/PageHeader.vue'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDeleteCategories, useDeleteCategory, useGetCategories } from './useCategory'
import Error from '@/components/Error.vue'
import { getCategories } from './categoryApi'
import { useQuery } from '@tanstack/vue-query'
import useCollapse from '@/stores/collapse'
import { DeleteOutlined, EditOutlined } from '@ant-design/icons-vue'

const tabOptions = [
  { label: 'Esasy bölümler', value: 'categories' },
  { label: 'Bölümçeler', value: 'subcategories' },
]

const { mutate: deleteCategories, isPending: isDeleteCategories } = useDeleteCategories()
const { isPending: isDeletePending, mutate: deleteItem } = useDeleteCategory()

const route = useRoute(),
  router = useRouter()
const selectedTab = ref(route.name === 'categories' ? 'categories' : 'subcategories')
const selectedRows = ref([])
const collapsed = useCollapse()
const pageSize = ref(Number(route.query.limit) || 10)
const currentPage = ref(Number(route.query.page) || 1)
const title = ref('')

const queryKey = computed(() => ({ title: title.value ? title.value : undefined }))

const { data: categories, isFetching, isError, isSuccess, refetch } = useGetCategories(queryKey)

const handleDelete = (id) => {
  deleteItem(id)
}
const onPressEnter = () => {
  addQuery({ title: title.value })
  refetch()
}
const deleteRowSelections = () => {
  deleteCategories(selectedRows.value, {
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
const handleTabSwitch = (value) => {
  if (value !== route.name) {
    router.push({ name: value })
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

  // Remove empty values from the query object
  Object.keys(q).forEach((key) => {
    if (!q[key]) {
      delete q[key]
    }
  })

  router.push({ query: q })
}
onMounted(() => {
  document.title = 'Admin | Bölümler'

  selectedTab.value = route.name === 'categories' ? 'categories' : 'subcategories'
})
</script>
<style scoped>
:deep(.ant-table),
:deep(.ant-form),
:deep(.ant-form-item) {
  font-size: 90%;
}
</style>
