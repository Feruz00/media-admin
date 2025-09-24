<template>
  <TopBar name="Täze short goşmak" :routes="topBar" />
  <div class="bg-white py-4 px-6 rounded-lg shadow-md mt-3">
    <a-form
      :model="form"
      :label-col="{ span: 4 }"
      :wrapper-col="{ span: 24 }"
      autocomplete="off"
      @finish="handleSubmit"
      :rules="rules"
    >
      <!-- Title -->
      <a-form-item label="Ady" name="title">
        <a-input v-model:value="form.title" placeholder="Shortyň adyny giriziň" />
      </a-form-item>

      <!-- Description -->
      <a-form-item label="Beýany" name="description">
        <a-textarea v-model:value="form.description" rows="3" placeholder="Shortyň beýany" />
      </a-form-item>

      <!-- Tags -->
      <a-form-item label="Teglar" name="tags">
        <div class="flex gap-2 items-center">
          <a-input
            v-model:value="newTag"
            placeholder="Teg giriziň"
            @keyup.enter="addTag"
            style="width: 200px"
          />
          <a-button type="primary" @click="addTag">Goş</a-button>
        </div>
        <div class="mt-2 flex flex-wrap gap-2">
          <a-tag v-for="(tag, index) in form.tags" :key="index" closable @close="removeTag(index)">
            {{ tag }}
          </a-tag>
        </div>
      </a-form-item>

      <!-- Media file -->
      <a-form-item label="Media faýly" name="fileId">
        <div class="flex flex-wrap flex-col gap-2">
          <div class="flex flex-row gap-5 items-center">
            <a-upload
              :before-upload="beforeUpload"
              :show-upload-list="false"
              :multiple="false"
              accept="video/*"
              :customRequest="customUpload"
            >
              <a-button><UploadOutlined /> Media ýükle</a-button>
            </a-upload>
          </div>
          <div class="mt-2 w-1/2" v-if="uploadProgress">
            <a-progress v-if="uploadProgress > 0" :percent="uploadProgress" class="mt-2" />
          </div>

          <div v-if="form.file" class="mt-2 text-green-600">
            Faýl: {{ form.file.originalName }}
            <a-button type="danger" @click="removeMedia" class="ml-2">Mediany poz</a-button>
          </div>
        </div>
      </a-form-item>

      <!-- Submit -->
      <a-form-item :wrapper-col="{ span: 3, offset: 4 }">
        <a-button type="primary" htmlType="submit" :loading="isPending">Submit</a-button>
        <a-button style="margin-left: 10px" @click="() => router.go(-1)">Cancel</a-button>
      </a-form-item>
    </a-form>
  </div>
</template>
<script setup>
import TopBar from '@/components/TopBar.vue'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCreateMedia } from '../useMedia'
import { createFile } from '@/views/Files/filesApi'
import { usePermanentlyFile as useDeleteFile } from '../../Files/useFiles'

// Router + breadcrumb
const router = useRouter()
const topBar = [
  { name: 'media-short', title: 'Media' },
  { name: 'new-media-short', title: 'Täze Short' },
]

const uploadProgress = ref()

// Form state for shorts only
const form = ref({
  title: '',
  description: '',
  tags: [],
  fileId: null,
  file: null,
  type: 'short',
})

const rules = {
  title: [{ required: true, message: 'Ady hökmanydyr', trigger: 'blur' }],
  fileId: [{ required: true, message: 'Faýl hökmanydyr', trigger: 'change' }],
}

// Tags handling
const newTag = ref('')

const addTag = () => {
  const trimmed = newTag.value.trim()
  if (trimmed && !form.value.tags.includes(trimmed)) {
    form.value.tags.push(trimmed)
    newTag.value = ''
  }
}

const removeTag = (index) => {
  form.value.tags.splice(index, 1)
}

const beforeUpload = (file) => {
  const isVideo = file.type.startsWith('video/')
  if (!isVideo) {
    message.error('Only video files are allowed!')
  }
  return isVideo
}

const customUpload = async (options) => {
  const { file } = options

  const formData = new FormData()
  formData.append('file', file)

  try {
    await removeMedia()
    const data = await createFile(formData, (d) => {
      uploadProgress.value = d
    })

    setTimeout(() => {
      uploadProgress.value = 0
    }, 1000)

    form.value.fileId = data.id
    form.value.file = data
    options.onSuccess(data)
  } catch (error) {
    console.error('Upload failed:', error)
    options.onError(error)
  }
}

const removeMedia = () => {
  if (form.value.fileId) {
    useDeleteFile(form.value.fileId, {
      onSuccess: () => {
        form.value.fileId = ''
        form.value.file = null // Clear the file ID
      },
      onError: (err) => {
        console.error('Failed to delete the file:', err)
      },
    })
  }
}

// Submit handling for creating media (shorts)
const { mutate, isPending } = useCreateMedia()

const handleSubmit = () => {
  mutate(
    {
      ...form.value,
    },
    {
      onSuccess: () => router.go(-1),
    },
  )
}
</script>
