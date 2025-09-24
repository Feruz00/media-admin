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

      <!-- Teacher -->
      <a-form-item label="Mugallym" name="teacherId">
        <a-select
          show-search
          label-in-value
          :filter-option="false"
          :options="teachers?.data?.map((t) => ({ label: t.fullName, value: t.id })) || []"
          :loading="isFetchingTeachers"
          v-model:value="form.teacherId"
          @search="handleSearchTeacher"
        />
      </a-form-item>

      <!-- Course (filtered by teacherId) -->
      <a-form-item label="Degişli dersi" name="courseId" v-if="form.teacherId">
        <a-select
          show-search
          label-in-value
          :filter-option="false"
          :options="courses?.data?.map((c) => ({ label: c.name, value: c.id })) || []"
          :loading="isFetchingCourses"
          v-model:value="form.courseId"
          @search="handleSearchCourse"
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
import TopBar from '@/components/TopBar.vue'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCreateMedia } from '../useMedia'
import { useGetTeachers } from '@/views/Teacher/useTeachers'
import { useGetCourses } from '@/views/Courses/useCourses'
import { createFile } from '@/views/Files/filesApi'
import { usePermanentlyFile as useDeleteFile } from '../../Files/useFiles'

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
  teacherId: null,
  courseId: null,
  fileId: null,
  file: null,
  type: 'video',
})

const rules = {
  title: [{ required: true, message: 'Ady hökmanydyr', trigger: 'blur' }],
  teacherId: [{ required: true, message: 'Mugallym hökmanydyr', trigger: 'change' }],
  courseId: [{ required: true, message: 'Ders hökmanydyr', trigger: 'change' }],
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
  const isImage = file.type.startsWith('video/')
  if (!isImage) {
    message.error('You can only upload image files!')
  }
  return isImage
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
        form.value.file = null // Clear the image ID
      },
      onError: (err) => {
        console.error('Failed to delete the file:', err)
      },
    })
  }
}
// Search input
const searchTeacher = ref('')
const searchCourse = ref('')

// Dynamic queries
const queryTeacher = computed(() => ({
  page: 1,
  limit: 10,
  fullName: searchTeacher.value || undefined,
}))
const { data: teachers, isFetching: isFetchingTeachers } = useGetTeachers(queryTeacher)

const queryCourses = computed(() => ({
  page: 1,
  limit: 10,
  title: searchCourse.value || undefined,
  teacherId: form.value.teacherId?.value || undefined,
}))
const { data: courses, isFetching: isFetchingCourses } = useGetCourses(queryCourses)

// Watch teacher change → reset searchCourse to re-trigger refetch
watch(
  () => form.value.teacherId,
  () => {
    searchCourse.value = ''
    form.value.courseId = null
  },
)

// Search handlers
const handleSearchTeacher = (val) => (searchTeacher.value = val)
const handleSearchCourse = (val) => (searchCourse.value = val)

// Submit
const { mutate, isPending } = useCreateMedia()
const handleSubmit = () => {
  mutate(
    {
      ...form.value,
      teacherId: form.value.teacherId?.value || null,
      courseId: form.value.courseId?.value || null,
    },
    {
      onSuccess: () => router.go(-1),
    },
  )
}
</script>
