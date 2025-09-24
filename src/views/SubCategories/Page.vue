<template>
  <PageHeader
    pageName="Bölümçeler sahypasy"
    btnName="Täze bölümçe goş"
    btnHref="new-subcategory"
    :selectedRows="selectedRows"
    :isDeleteSources="isDeleteSources"
    :isSuccess="isSuccess"
    :filteredTagsCount="subcategories?.count"
    @delete="deleteRowSelections"
  >
    <a-segmented :options="tabOptions" v-model:value="selectedTab" @change="handleTabSwitch" />
  </PageHeader>

  <Error v-if="isError" />
  <template v-else>
    <section
      class="bg-white py-2 px-3 rounded shadow mt-3"
      :class="{
        ' w-[calc(100vw-20rem-1.5rem)] ': !collapsed.collapsed,
        ' w-[calc(100vw-2.5rem)] ': collapsed.collapsed,
      }"
    >
      <a-table
        :dataSource="subcategories?.data"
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
              <div>Bölümçäniň ady</div>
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

        <a-table-column
          title="Degişli bölümi"
          dataIndex="category"
          :filters="categoryFilters"
          :filteredValue="selectedCategoryFilters"
        >
          <template #default="{ text }">
            {{ text?.title }}
          </template>
        </a-table-column>
        <a-table-column title="Sazlamalar" dataIndex="id" width="7rem">
          <template #default="{ text }">
            <div class="flex flex-row items-center gap-2 text-base">
              <router-link
                class="flex items-center justify-center"
                :to="{ name: 'update-subcategory', params: { id: text } }"
              >
                <EditOutlined class="cursor-pointer" />
              </router-link>

              <a-popconfirm
                placement="leftTop"
                title="Bölümçäni pozmakçymy?"
                ok-text="Yes"
                cancel-text="No"
                :loading="isDeletePending"
                @confirm="() => handleDelete(text)"
              >
                <DeleteOutlined class="cursor-pointer" />
              </a-popconfirm>
            </div>
          </template>
        </a-table-column>
      </a-table>
    </section>

    <div class="bg-white mt-3 py-2 px-3 rounded shadow flex justify-end">
      <a-pagination
        :total="isSuccess ? subcategories.count : 0"
        @change="onChange"
        show-size-changer
        :current="currentPage"
        :pageSize="pageSize"
        :show-total="(total) => `Jemi: ${total} sany`"
      />
    </div>
  </template>
</template>

<script setup>
import PageHeader from '@/components/PageHeader.vue'
import Error from '@/components/Error.vue'
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import useCollapse from '@/stores/collapse'
import { useQuery } from '@tanstack/vue-query'
import { getSubCategories } from './subcategoryApi'
import { useSubDeleteCategory, useSubDeleteCategories } from './useSubCategory'
import { DeleteOutlined, EditOutlined } from '@ant-design/icons-vue'
import { useGetCategories } from '../Categories/useCategory'

const tabOptions = [
  { label: 'Esasy bölüler', value: 'categories' },
  { label: 'Bölümçeler', value: 'subcategories' },
]

const route = useRoute()
const router = useRouter()
const selectedTab = ref('subcategories')
const collapsed = useCollapse()

const selectedRows = ref([])
const title = ref('')
const currentPage = ref(Number(route.query.page) || 1)
const pageSize = ref(Number(route.query.limit) || 10)
const selectedCategoryFilters = ref([])

const queryKey = computed(() => [
  'subcategories',
  title.value,
  currentPage.value,
  pageSize.value,
  selectedCategoryFilters.value,
])
const {
  data: subcategories,
  isFetching,
  isError,
  isSuccess,
  refetch,
} = useQuery({
  queryKey: queryKey,
  queryFn: () =>
    getSubCategories({
      title: title.value || undefined,
      page: currentPage.value,
      limit: pageSize.value,
      categories:
        selectedCategoryFilters.value.length > 0
          ? selectedCategoryFilters.value.join(',')
          : undefined,
    }),
  refetchOnWindowFocus: false,
  refetchOnMount: true,
})

const { mutate: deleteItem, isPending: isDeletePending } = useSubDeleteCategory()
const { mutate: deleteCategories, isPending: isDeleteSources } = useSubDeleteCategories()
const { data: categoryData, isSuccess: isCategoriesLoaded } = useGetCategories()
const categoryFilters = computed(() => {
  if (!isCategoriesLoaded.value || !categoryData.value?.data) return []
  return categoryData.value.data.map((cat) => ({
    text: cat.title,
    value: cat.id,
  }))
})

const onTableChange = (pagination, filter, sorter, extra) => {
  let query = {}
  let hasChanges = false
  if (JSON.stringify(selectedCategoryFilters.value) !== JSON.stringify(filter.category || [])) {
    selectedCategoryFilters.value = filter.category || []
    hasChanges = true
  }

  if (selectedCategoryFilters.value.length > 0) {
    query.categories = selectedCategoryFilters.value.join(',')
  } else {
    query.categories = undefined
  }

  if (hasChanges) {
    addQuery(query)
  }
}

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

const onChange = (page, limit) => {
  currentPage.value = page
  pageSize.value = limit
  router.push({ query: { ...route.query, page, limit } })
  refetch()
}

const handleTabSwitch = (value) => {
  if (value !== route.name) {
    router.push({ name: value })
  }
}

const addQuery = (query) => {
  const newQuery = { ...route.query, ...query }
  Object.keys(newQuery).forEach((key) => {
    if (!newQuery[key]) delete newQuery[key]
  })
  router.push({ query: newQuery })
}

onMounted(() => {
  document.title = 'Admin | Bölümçeler'
})
</script>

<style scoped>
:deep(.ant-table),
:deep(.ant-form),
:deep(.ant-form-item) {
  font-size: 90%;
}
</style>
