<template>
  <a-modal
    :visible="visible"
    title="Teswir maglumatlary"
    @cancel="onClose"
    :footer="null"
    width="600px"
    class="bg-white rounded"
  >
    <div v-if="isError" class="text-red-500 text-center">
      {{ error?.message || 'Serwerde näsazlyk bar' }}
    </div>
    <div v-else-if="isFetching" class="text-center">Ýüklenýär...</div>
    <div v-else-if="isSuccess && data?.data" class="flex flex-col gap-4">
      <div><strong>Ady we familiýasy:</strong> {{ data.data.fullName }}</div>
      <div><strong>Telefon belgisi:</strong> {{ data.data.phone }}</div>
      <div>
        <strong>Teswir:</strong>
        <p class="mt-1 whitespace-pre-wrap">{{ data.data.text }}</p>
      </div>
      <div>
        <strong>Sene:</strong> {{ dayjs(data.data.createdAt).format('DD-MM-YYYY HH:mm:ss') }}
      </div>
    </div>
  </a-modal>
</template>

<script setup>
import { defineProps, defineEmits, toRef } from 'vue'
import dayjs from 'dayjs'
import { useGetFeedback } from './useFeedback'

const props = defineProps({
  visible: { type: Boolean, required: true },
  feedbackId: { type: Number, required: true },
})
const emit = defineEmits(['close'])

const { isFetching, isError, isSuccess, data, error } = useGetFeedback(props.feedbackId)

const onClose = () => {
  emit('close')
}
</script>
