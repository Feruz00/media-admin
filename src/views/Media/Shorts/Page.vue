<template>
  <PageHeader
    pageName="Wideo shorts"
    btnName="Täze short goş"
    btnHref="new-media-short"
    :selectedRows="selectedRows"
    :isDeleteSources="isDeleteMedias"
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
        <!-- Index Column -->
        <a-table-column title="T/b" key="index" fixed="left" width="4rem">
          <template #default="{ index }">
            {{ (currentPage - 1) * pageSize + (index + 1) }}
          </template>
        </a-table-column>

        <!-- Short Title Column -->
        <a-table-column
          title="Ady"
          dataIndex="title"
          fixed="left"
          :sorter="true"
          :sortOrder="sortField === 'title' ? sortOrder : null"
          width="14rem"
        />

        <!-- Description Column -->
        <a-table-column title="Beýany" key="description" dataIndex="description" width="20rem">
          <template #default="{ text }">
            {{ text || '—' }}
          </template>
        </a-table-column>

        <!-- Upload Date Column -->
        <a-table-column
          title="Ýüklenen senesi"
          key="createdAt"
          dataIndex="createdAt"
          width="10rem"
          :sorter="true"
          :sortOrder="sortField === 'createdAt' ? sortOrder : null"
        >
          <template #default="{ text }">
            {{ text ? dayjs(text).format('DD/MM/YYYY HH:mm') : '--' }}
          </template>
        </a-table-column>

        <!-- Actions Column (Play, Edit, Delete) -->
        <a-table-column title="Sazlamalar" fixed="right" width="8rem" dataIndex="id">
          <template #default="{ text, record }">
            <div class="flex items-center gap-2">
              <a-tooltip title="Görkez">
                <PlayCircleOutlined
                  class="text-lg text-blue-500 cursor-pointer"
                  v-if="record.file"
                  @click="() => openVideoModal(record.file.id)"
                />
              </a-tooltip>
              <router-link :to="{ name: 'update-media-short', params: { id: text } }">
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

    <a-modal
      v-model:visible="isModalVisible"
      title="Wideo görkez"
      :footer="null"
      width="50%"
      @after-leave="removeVideoPlayer"
      @cancel="closeVideoModal"
      @ok="closeVideoModal"
    >
      <div class="relative w-full aspect-video">
        <MediaVideoPlayer
          ref="playerRef"
          :path="getStreamUrl(selectedVideoPath)"
          class="absolute inset-0 w-full h-full object-cover"
        />
      </div>
    </a-modal>
  </template>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { EditOutlined, DeleteOutlined, PlayCircleOutlined } from '@ant-design/icons-vue'

import PageHeader from '@/components/PageHeader.vue'
import Error from '@/components/Error.vue'
import useCollapse from '@/stores/collapse'
import { useGetShorts, useDeleteMedia, useDeleteMedias } from '../useMedia'

import dayjs from 'dayjs'
import MediaVideoPlayer from '@/components/MediaVideoPlayer.vue'
import { getStreamUrl } from '@/utils/functions'

const route = useRoute()
const router = useRouter()
const collapsed = useCollapse()

const currentPage = ref(Number(route.query.page) || 1)
const pageSize = ref(Number(route.query.limit) || 10)
const sortField = ref(route.query.sort || 'title')
const sortOrder = ref(route.query.order ? (route.query.order === 'asc' ? 'ascend' : 'descend') : '')
const selectedRows = ref([])

const isModalVisible = ref(false)
const selectedVideoPath = ref(null)
const playerRef = ref(null)

const queryKeys = computed(() => ({
  page: currentPage.value,
  limit: pageSize.value,
  sort: sortField.value ? sortField.value : undefined,
  order: sortOrder.value ? (sortOrder.value === 'ascend' ? 'asc' : 'desc') : undefined,
}))

// Get shorts data
const { data, isFetching, isSuccess, isError, error } = useGetShorts(queryKeys)
const { mutate: deleteMedia } = useDeleteMedia()
const { mutate: deleteMedias, isPending: isDeleteMedias } = useDeleteMedias()

const openVideoModal = (videoPath) => {
  selectedVideoPath.value = videoPath
  isModalVisible.value = true
}

const closeVideoModal = () => {
  isModalVisible.value = false
  selectedVideoPath.value = ''

  // if (playerRef.value?.stop) {
  //   playerRef.value.stop()
  // }
}

const removeVideoPlayer = () => {
  selectedVideoPath.value = ''
}

const onChange = (page, limit) => {
  currentPage.value = page
  pageSize.value = limit
  router.push({ query: { ...route.query, page, limit } })
}

const onTableChange = (pagination, filters, sorter) => {
  const query = { ...route.query }

  // Handle sorting
  if (sorter?.order) {
    sortField.value = sorter.field
    sortOrder.value = sorter.order
    query.sort = sorter.field
    query.order = sorter.order === 'ascend' ? 'asc' : 'desc'
  } else {
    // Clear sorting when user clicks 3rd time (none)
    sortField.value = ''
    sortOrder.value = ''
    delete query.sort
    delete query.order
  }

  router.push({ query })
}

const handleDelete = (id) => deleteMedia(id)

const deleteRowSelections = () => {
  deleteMedias(selectedRows.value, {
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
  document.title = 'Admin tarap | Wideo shorts'
})
</script>
<style scoped>
.custom-modal .ant-modal-content {
  border-radius: 0.75rem; /* Rounded corners for modal */
  background-color: #f9fafb; /* Light background */
}

.custom-modal .ant-modal-header {
  background-color: #1a202c; /* Dark background for header */
  color: #fff; /* White text */
}

.custom-modal .ant-modal-body {
  padding: 0; /* Remove default padding */
}

.custom-modal .ant-modal-footer {
  display: none; /* Remove footer buttons */
}

/* You can also add more customizations for the video player */
.custom-modal .media-player-wrapper {
  position: relative;
  padding-top: 56.25%; /* 16:9 Aspect ratio */
}
</style>
