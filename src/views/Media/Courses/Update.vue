<template>
  <TopBar name="Medianyň maglumatlaryny täzeläň" :routes="topBar" />

  <Loading v-if="isFetchingPage" />
  <Error v-if="isError" :error="error" />

  <div v-if="isSuccess" class="bg-white py-4 px-6 rounded-lg shadow-md mt-3">
    <a-form
      :model="form"
      :label-col="{ span: 4 }"
      :wrapper-col="{ span: 24 }"
      autocomplete="off"
      @finish="handleSubmit"
      :rules="rules"
    >
      <!-- Title -->
      <a-form-item label="Ady" name="title" :rules="rules.title">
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
      <a-form-item label="Mugallym" name="teacherId" :rules="rules.teacherId">
        <a-select
          show-search
          label-in-value
          :filter-option="false"
          v-model:value="form.teacherId"
          :options="teachers?.data?.map((t) => ({ label: t.fullName, value: t.id })) || []"
          :loading="isFetchingTeachers"
          @search="handleSearchTeacher"
        />
      </a-form-item>

      <!-- Course -->
      <a-form-item label="Degişli dersi" name="courseId" :rules="rules.courseId">
        <a-select
          show-search
          label-in-value
          :filter-option="false"
          v-model:value="form.courseId"
          :options="courses?.data?.map((c) => ({ label: c.name, value: c.id })) || []"
          :loading="isFetchingCourses"
          @search="handleSearchCourse"
        />
      </a-form-item>

      <!-- File Upload -->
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
        <a-button type="primary" htmlType="submit" :loading="isPending">Täzele</a-button>
        <a-button style="margin-left: 10px" @click="() => router.go(-1)">Cancel</a-button>
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup>
import TopBar from '@/components/TopBar.vue'
import Loading from '@/components/Loading.vue'
import Error from '@/components/Error.vue'
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { UploadOutlined } from '@ant-design/icons-vue'
import { useGetTeachers } from '@/views/Teacher/useTeachers'
import { useGetCourses } from '@/views/Courses/useCourses'
import { useGetMedia, useUpdateMedia } from '../useMedia'
import { useDeleteFile, usePermanentlyFile, useRestoreFile } from '@/views/Files/useFiles'
import { createFile } from '@/views/Files/filesApi'

const router = useRouter()
const route = useRoute()
const mediaId = Number(route.params.id)

const topBar = [
  { name: 'media-courses', title: 'Media' },
  { name: 'update-media-courses', title: 'Täzeden media' },
]

const form = ref({
  title: '',
  description: '',
  tags: [],
  teacherId: null,
  courseId: null,
  fileId: null,
  file: null,
})

const rules = {
  title: [{ required: true, message: 'Ady hökmanydyr', trigger: 'blur' }],
  teacherId: [{ required: true, message: 'Mugallym hökmanydyr', trigger: 'change' }],
  courseId: [{ required: true, message: 'Ders hökmanydyr', trigger: 'change' }],
  fileId: [{ required: true, message: 'Faýl hökmanydyr', trigger: 'change' }],
}

// Tags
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

// File Upload
const uploadProgress = ref()
const deletedFiles = ref([])
const uploadedFiles = ref([])

const { mutate: deleteFile } = useDeleteFile()
const { mutate: restoreFile } = useRestoreFile()
const { mutate: permanentlyFile } = usePermanentlyFile()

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
    if (form.value.fileId) await removeMedia()
    const data = await createFile(formData, (d) => {
      uploadProgress.value = d
    })

    setTimeout(() => {
      uploadProgress.value = 0
    }, 2000)

    uploadedFiles.value.push(data.id)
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
        deletedFiles.value.push(form.value.fileId)
        form.value.file = null
        form.value.fileId = null
      },
      onError: (err) => {
        console.error('Failed to delete the file:', err)
      },
    })
  }
}

// Fetch Media
const { data, isSuccess, isError, isFetching: isFetchingPage, error } = useGetMedia(mediaId)
const reload = () => {
  if (data.value) {
    const m = data.value.data
    form.value = {
      title: m.title,
      description: m.description,
      tags: [...m.tags] || [],
      teacherId: m.teacherId ? { label: m.teacher?.fullName, value: m.teacherId } : null,
      courseId: m.course ? { label: m.course?.title, value: m.course?.id } : null,
      fileId: m.file?.id,
      file: m.file,
    }

    console.log(form.value)
  }
}
watch(data, reload)

// Search teachers and courses
const searchTeacher = ref('')
const searchCourse = ref('')
const queryTeacher = computed(() => ({
  page: 1,
  limit: 10,
  fullName: searchTeacher.value || undefined,
}))
const queryCourses = computed(() => ({
  page: 1,
  limit: 10,
  title: searchCourse.value || undefined,
  teacherId: form.value.teacherId?.value || undefined,
}))
const { data: teachers, isFetching: isFetchingTeachers } = useGetTeachers(queryTeacher)
const { data: courses, isFetching: isFetchingCourses } = useGetCourses(queryCourses)

const handleSearchTeacher = (val) => (searchTeacher.value = val)
const handleSearchCourse = (val) => (searchCourse.value = val)

watch(
  () => form.value.teacherId,
  (newVal, oldVal) => {
    if (oldVal?.value) {
      form.value.courseId = null
      searchCourse.value = ''
    }
  },
  { immediate: false },
)

// Submit
const { mutate, isPending, isSuccess: isUpdateSuccess } = useUpdateMedia()
const handleSubmit = () => {
  mutate(
    {
      id: mediaId,
      data: {
        ...form.value,
        teacherId: form.value.teacherId?.value,
        courseId: form.value.courseId?.value,
      },
    },
    {
      onSuccess: () => router.go(-1),
    },
  )
}

onMounted(() => {
  document.title = 'Admin tarap | Mediany täzellemek'
  reload()
})

onBeforeUnmount(async () => {
  if (!isUpdateSuccess.value) {
    const restorePromises = deletedFiles.value.map((i) => restoreFile(i))
    const permanentlyDeletePromises = uploadedFiles.value.map((i) => permanentlyFile(i))

    await Promise.all([...restorePromises, ...permanentlyDeletePromises])
  } else {
    const permanentlyDeletePromises = deletedFiles.value.map((i) => permanentlyFile(i))
    await Promise.all(permanentlyDeletePromises)
  }
})
</script>
