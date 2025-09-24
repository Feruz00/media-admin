<template>
  <TopBar name="Täze wideo goşmak" :routes="topBar" />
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
        <a-input v-model:value="form.title" placeholder="Medianyň adyny giriziň" />
      </a-form-item>

      <!-- Description -->
      <a-form-item label="Beýany" name="description">
        <a-textarea v-model:value="form.description" rows="3" placeholder="Wideo beýany" />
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

      <!-- Category -->
      <a-form-item label="Bölüm" name="categoryId">
        <a-select
          show-search
          v-model:value="form.categoryId"
          :options="categories?.data?.map((c) => ({ label: c.title, value: c.id })) || []"
          :loading="isFetchingCategories"
          @change="handleCategoryChange"
        />
      </a-form-item>

      <!-- Subcategory -->
      <a-form-item label="Bölümçe" name="subcategoryId" v-if="form.categoryId">
        <a-select
          show-search
          v-model:value="form.subcategoryId"
          :options="subcategories?.data?.map((s) => ({ label: s.title, value: s.id })) || []"
          :loading="isFetchingSubcategories"
        />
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
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCreateMedia } from '../useMedia'
import { createFile } from '../../Files/filesApi'
import { usePermanentlyFile as useDeleteFile } from '../../Files/useFiles'
import { useGetCategories } from '@/views/Categories/useCategory'
import { useGetSubCategories } from '@/views/SubCategories/useSubCategory'

// Router + breadcrumb
const router = useRouter()
const topBar = [
  { name: 'media-courses', title: 'Media' },
  { name: 'new-media-courses', title: 'Täze media' },
]
const uploadProgress = ref()
const { mutate: deleteFile } = useDeleteFile()

// Form state
const form = ref({
  title: '',
  description: '',
  tags: [],
  categoryId: null,
  subcategoryId: null,
  fileId: null,
  file: null,
  type: 'video',
})

const rules = {
  title: [{ required: true, message: 'Ady hökmanydyr', trigger: 'blur' }],
  categoryId: [{ required: true, message: 'Kategoriýa hökmanydyr', trigger: 'change' }],
  subcategoryId: [{ required: true, message: 'Bölümçä hökmanydyr', trigger: 'change' }],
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
    message.error('You can only upload video files!')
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
    deleteFile(form.value.fileId, {
      onSuccess: () => {
        form.value.fileId = ''
        form.value.file = null // Clear the file info
      },
      onError: (err) => {
        console.error('Failed to delete the file:', err)
      },
    })
  }
}

// Category handling
const { data: categories, isFetching: isFetchingCategories } = useGetCategories()
const query = computed(() => ({ categories: form.value.categoryId }))
const { data: subcategories, isFetching: isFetchingSubcategories } = useGetSubCategories(query)

const handleCategoryChange = (value) => {
  form.value.subcategoryId = null // Reset subcategory
}

watch(
  () => form.value.categoryId,
  () => {
    form.value.subcategoryId = null
  },
)

// Submit
const { mutate, isPending } = useCreateMedia()
const handleSubmit = () => {
  mutate(
    {
      ...form.value,
      teacherId: null, // No teacher for video type
      courseId: null, // No course for video type
    },
    {
      onSuccess: () => router.go(-1),
    },
  )
}
</script>
