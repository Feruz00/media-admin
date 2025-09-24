<template>
  <div class="bg-white py-2 px-3 rounded shadow flex flex-row items-center justify-between">
    <div>Arhiw bölümi</div>
    <div class="flex gap-2 items-center justify-center">
      <a-dropdown-button trigger="click">
        <template #overlay>
          <a-menu>
            <a-menu-item
              v-for="item in links"
              :key="item.key"
              :value="item.key"
              @click.prevent="() => handleMenuClick(item.key)"
            >
              {{ item.label }}
            </a-menu-item>
          </a-menu>
        </template>

        {{ label }}

        <template #icon>
          <div class="text-xs">
            <DownOutlined class="text-xs" />
          </div>
        </template>
      </a-dropdown-button>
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
    <!-- Name -->
    <a-table-column title="Ady" dataIndex="name" v-if="currentItem !== 'user'">
      <template #default="{ record }">
        {{ record.name || record.title || record.fullName }}
      </template>
    </a-table-column>

    <!-- FullName -->
    <a-table-column title="Ady we familiýasy" dataIndex="fullName" v-if="currentItem === 'user'" />

    <!-- <a-table-column title="Döreden" dataIndex="created_username"> </a-table-column>
    <a-table-column title="Döredilen senesi" dataIndex="createdAt">
      <template #default="{ text }">
        {{ text ? dayjs(text).format('DD/MM/YYYY HH:mm') : '' }}
      </template>
    </a-table-column> -->

    <!-- <a-table-column title="Üýtgeden" dataIndex="created_username"> </a-table-column>
    <a-table-column title="Üýtgedilen senesi" dataIndex="updatedAt">
      <template #default="{ text }">
        {{ text ? dayjs(text).format('DD/MM/YYYY HH:mm') : '' }}
      </template>
    </a-table-column> -->

    <!-- <a-table-column title="Pozan" dataIndex="created_username"> </a-table-column> -->
    <a-table-column title="Pozulan senesi" dataIndex="deletedAt">
      <template #default="{ text }">
        {{ text ? dayjs(text).format('DD/MM/YYYY HH:mm') : '' }}
      </template>
    </a-table-column>

    <!-- Edit and Delete -->
    <a-table-column title="Sazlamalar" width="5rem" dataIndex="id">
      <template #default="{ text }">
        <div class="flex items-center gap-2">
          <div>
            <a-popconfirm
              title="Siz çyndanam maglumaty dikeltmekçimi?"
              ok-text="Yes"
              cancel-text="No"
              placement="topRight"
              @confirm="() => restoreFn({ key: currentItem, id: text })"
            >
              <ReloadOutlined class="text-lg cursor-pointer" />
            </a-popconfirm>
          </div>
          <div>
            <a-popconfirm
              title="Siz çyndanam maglumaty pozmakçymy？"
              ok-text="Yes"
              cancel-text="No"
              placement="topRight"
              @confirm="() => removeFn({ key: currentItem, id: text })"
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
</template>
<script setup>
import useAuthStore from '@/stores/auth'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGetArchieves, useRemoveArchieve, useRestoreArchieve } from './useArchive'
import { DeleteOutlined, DownOutlined, ReloadOutlined } from '@ant-design/icons-vue'
import Error from '@/components/Error.vue'
import dayjs from 'dayjs'

const items = [
  { label: 'Fakultetler', role: ['superadmin'], key: 'faculty' },
  { label: 'Kafedralar', role: ['superadmin'], key: 'department' },
  { label: 'Hünärler', role: ['superadmin'], key: 'job' },
  { label: 'Mugallymlar', role: ['superadmin'], key: 'teacher' },
  { label: 'Talyplar', role: ['superadmin'], key: 'student' },
  { label: 'Işgärler', role: ['superadmin'], key: 'worker' },
  { label: 'Dersler', role: ['superadmin'], key: 'course' },
  { label: 'Medialar', role: ['superadmin'], key: 'media' },
]

const auth = useAuthStore()
const links = ref([])
const currentItem = ref(null)
const router = useRouter(),
  route = useRoute()

const pageSize = ref(Number(route.query.limit) || 10)
const currentPage = ref(Number(route.query.page) || 1)

const searchQuery = computed(() => ({
  page: currentPage.value,
  limit: pageSize.value,
  key: currentItem.value || 'faculty',
}))

const { isFetching, isLoading, error, isError, isSuccess, data } = useGetArchieves(searchQuery)

const handleMenuClick = (item) => {
  currentItem.value = item
  router.push({ query: { key: currentItem.value } })
  currentPage.value = 1
}

const label = computed(() => {
  const selectedItem = items.find((i) => i.key === currentItem.value)
  return selectedItem ? selectedItem.label : ''
})

const { mutate: restoreFn } = useRestoreArchieve()
const { mutate: removeFn } = useRemoveArchieve()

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
onMounted(() => {
  links.value = items
  currentItem.value = route.query?.key || links.value[0].key
})
</script>
