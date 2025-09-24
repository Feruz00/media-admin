<template>
  <a-modal
    :visible="visible"
    :title="type === 'views' ? 'Gören medialary' : 'Ýazan kommentariýalary'"
    @cancel="onClose"
    :footer="null"
    width="80vw"
    class="bg-white rounded"
  >
    <div v-if="isError" class="text-red-500 text-center">
      {{ error?.message || 'Error loading data' }}
    </div>
    <a-table
      v-else
      :data-source="tableData"
      :rowKey="(record) => record.id"
      :loading="isFetching"
      :pagination="{
        current: currentPage,
        pageSize: pageSize,
        total: isSuccess ? data.count : 0,
        showSizeChanger: true,
        onChange: onPageChange,
        onShowSizeChange: onPageChange,
      }"
      bordered
      :scroll="{ x: 'max-content', y: '700px' }"
      class="shadow rounded"
    >
      <a-table-column title="T/b" key="index" width="4rem">
        <template #default="{ index }">
          {{ (currentPage - 1) * pageSize + (index + 1) }}
        </template>
      </a-table-column>
      <a-table-column
        v-if="type === 'views'"
        title="Medianyň ady"
        key="mediaTitle"
        dataIndex="media"
      >
        <template #default="{ text }">
          {{ text?.title || '—' }}
        </template>
      </a-table-column>
      <a-table-column
        v-if="type === 'views'"
        title="Dowamly göreni(sekunt)"
        key="watchedDuration"
        dataIndex="watchedDuration"
      />
      <a-table-column
        v-if="type === 'views'"
        title="Umumy wagt (sekunt)"
        key="totalDuration"
        dataIndex="totalDuration"
      />
      <a-table-column v-if="type === 'comments'" title="Kommentariýa" key="text" dataIndex="text" />
      <a-table-column
        v-if="type === 'comments'"
        title="Medianyň ady"
        key="mediaTitle"
        dataIndex="media"
      >
        <template #default="{ text }">
          {{ text?.title || '—' }}
        </template>
      </a-table-column>
      <a-table-column title="Wagty" key="createdAt" dataIndex="createdAt">
        <template #default="{ text }">
          {{ dayjs(text).format('DD-MM-YYYY HH:mm:ss') }}
        </template>
      </a-table-column>
    </a-table>
  </a-modal>
</template>

<script setup>
import { computed, ref } from 'vue'
import dayjs from 'dayjs'
import { useGetUserComments, useGetUserViews } from '@/views/Users/useUser'

const props = defineProps({
  visible: { type: Boolean, required: true },
  userId: { type: Number, required: true },
  type: {
    type: String,
    required: true,
    validator: (value) => ['views', 'comments'].includes(value),
  },
  percentage: {
    type: Number,
    default: 60,
  },
})
const emit = defineEmits(['close'])

const currentPage = ref(1)
const pageSize = ref(10)

const queryKey = computed(() => ({
  page: currentPage.value,
  limit: pageSize.value,
  percentage: props.percentage,
}))

const { isFetching, isError, error, isSuccess, data } = computed(() => {
  if (props.type === 'views') {
    return useGetUserViews(props.userId, queryKey)
  } else {
    return useGetUserComments(props.userId, queryKey)
  }
}).value

const tableData = computed(() => data.value?.data || [])

const onClose = () => {
  emit('close')
}

const onPageChange = (page, limit) => {
  currentPage.value = page
  pageSize.value = limit
}
</script>
