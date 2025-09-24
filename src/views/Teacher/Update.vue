<template>
  <TopBar :name="`Mugallymyň maglumatlaryny täzelermek`" :routes="topBar" />

  <!-- Loading and Error states -->
  <Loading v-if="isFetchingPage" />
  <Error v-if="isError" :error="error" />

  <!-- Show form only when data is successfully loaded -->
  <div v-if="isSuccess" class="bg-white py-4 px-6 rounded-lg shadow-md mt-3">
    <a-form
      :model="form"
      :label-col="{ span: 4 }"
      :wrapper-col="{ span: 24 }"
      autocomplete="off"
      @finish="handleSubmit"
      :loading="isPending"
      :rules="rules"
    >
      <!-- Full name -->
      <a-form-item label="Mugallymyň ady" name="fullName" :rules="rules.fullName">
        <a-input v-model:value="form.fullName" placeholder="Ady we familiýasy" />
      </a-form-item>
      <a-form-item label="Suraty" name="image">
        <div class="flex flex-wrap flex-col gap-2">
          <div class="flex flex-row gap-5 items-center">
            <a-upload
              :before-upload="beforeUpload"
              :show-upload-list="false"
              :multiple="false"
              accept="image/*"
              :customRequest="customUpload"
            >
              <a-button><UploadOutlined /> Suraty ýükle</a-button>
            </a-upload>
            <span>
              Degişli formatlar:
              {{ ['.jpeg', '.jpg', '.png', '.webp', '.avif'].join(', ') }}
            </span>
          </div>
          <div class="mt-2 w-1/2" v-if="uploadProgress">
            <a-progress v-if="uploadProgress > 0" :percent="uploadProgress" class="mt-2" />
          </div>
        </div>
        <div v-if="form.imageUrl" class="mt-2">
          <div class="w-72 h-44">
            <BlurredImage :path="form.imageUrl.path" :smallPath="form.imageUrl.small_path" />
          </div>

          <a-button type="danger" @click="removeImage" class="ml-2">Suraty poz</a-button>
        </div>
      </a-form-item>
      <!-- Job name -->
      <a-form-item label="Wezipesi" name="jobName">
        <a-input v-model:value="form.jobName" placeholder="Wezipesi (meselem: Professor)" />
      </a-form-item>

      <!-- Year -->
      <a-form-item label="Işe gelen ýyly">
        <a-input-number
          v-model:value="form.year"
          min="0"
          placeholder="Mysal: 5"
          style="width: 100%"
        />
      </a-form-item>

      <!-- Username -->
      <a-form-item label="Ulanyjy ady" name="username" :rules="rules.username">
        <a-input v-model:value="form.username" placeholder="Ulanyjy ady" />
      </a-form-item>

      <!-- phone number -->
      <a-form-item label="Tel belgisi" name="phoneNumber">
        <a-input v-model:value="form.phoneNumber" placeholder="Ulanyjy ady" />
      </a-form-item>

      <!-- Password (leave blank if no change) -->
      <a-form-item label="Açar söz" name="password" :rules="rules.password">
        <a-input-password
          v-model:value="form.password"
          placeholder="Açar sözi üýtgetmek üçin ýazyň"
        />
      </a-form-item>

      <!-- Department -->
      <a-form-item label="Degişli kafedrasy" name="departmentId">
        <a-select
          v-model:value="form.departmentId"
          label-in-value
          :loading="isFetchingDepartments"
          style="width: 100%"
          :options="departments?.data?.map((d) => ({ label: d.name, value: d.id })) || []"
        >
          <template v-if="isFetchingDepartments" #notFoundContent>
            <a-spin size="small" />
          </template>
        </a-select>
      </a-form-item>

      <a-form-item label="Işjeňmi?" name="active">
        <a-switch v-model:checked="form.active" />
      </a-form-item>
      <!-- Submit / Cancel -->
      <a-form-item :wrapper-col="{ span: 3, offset: 4 }">
        <a-button type="primary" htmlType="submit">Täzele</a-button>
        <a-button style="margin-left: 10px" @click="() => router.go(-1)">Cancel</a-button>
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup>
import TopBar from '@/components/TopBar.vue'
import Loading from '@/components/Loading.vue'
import Error from '@/components/Error.vue'
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useGetTeacher, useUpdateTeacher } from './useTeachers'
import { useGetDepartments } from '../Departments/useDeparments'

import BlurredImage from '@/components/BlurredImage.vue'

import { createFile } from '../Files/filesApi'
import { useDeleteFile, usePermanentlyFile, useRestoreFile } from '../Files/useFiles'
import { useQueryClient } from '@tanstack/vue-query'

const router = useRouter()
const route = useRoute()
const queryClient = useQueryClient()
const topBar = [
  { name: 'teacher', title: 'Mugallymlar' },
  { name: 'update-teacher', title: 'Mugallymy täzelermek' },
]

const rules = {
  fullName: [{ required: true, message: 'Mugallymyň adyny giriziň', trigger: 'blur' }],
  jobName: [{ required: true, message: 'Wezipesini giriziň', trigger: 'blur' }],
  year: [{ required: true, type: 'number', message: 'Işe gelen ýylyny giriziň', trigger: 'blur' }],
  username: [{ required: true, message: 'Ulanyjy adyny giriziň', trigger: 'blur' }],
  phoneNumber: [
    { required: true, message: 'Telefon belgisini giriziň', trigger: 'blur' },
    {
      pattern: /^\+?[0-9]{9,15}$/,
      message: 'Telefon belgisi dogry formatda bolmaly (+99361234567)',
      trigger: 'blur',
    },
  ],

  departmentId: [{ required: true, message: 'Degişli kafedrany saýlaň', trigger: 'change' }],
  image: [
    {
      required: true,
      validator: () => {
        if (!form.value.imageId) {
          return Promise.reject('Suraty ýüklemegiňiz zerur')
        }
        return Promise.resolve()
      },
      trigger: 'change',
    },
  ],
}
const uploadProgress = ref()
const deletedFiles = ref([])
const uploadedFiles = ref([])

const teacherId = Number(route.params.id)

const form = ref({
  fullName: '',
  jobName: '',
  year: null,
  username: '',
  password: '',
  departmentId: null,
  imageUrl: null,
  imageId: '',
  phoneNumber: '',
  active: true,
})

const { mutate: deleteFile } = useDeleteFile()
const { mutate: restoreFile } = useRestoreFile()
const { mutate: permanentlyFile } = usePermanentlyFile()
const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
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
    if (form.value.imageId) await removeImage()
    const data = await createFile(formData, (d) => {
      uploadProgress.value = d
    })

    setTimeout(() => {
      uploadProgress.value = 0
    }, 2000)
    uploadedFiles.value.push(data.id)
    form.value.imageId = data.id
    form.value.imageUrl = data

    options.onSuccess(data)
  } catch (error) {
    console.error('Upload failed:', error)
    options.onError(error)
  }
}
const removeImage = () => {
  if (form.value.imageId) {
    deleteFile(form.value.imageId, {
      onSuccess: () => {
        deletedFiles.value.push(form.value.imageId)
        form.value.imageUrl = ''
        form.value.imageId = '' // Clear the image ID
      },
      onError: (err) => {
        console.error('Failed to delete the file:', err)
      },
    })
  }
}
// Fetch teacher data and departments
const {
  isFetching: isFetchingPage,
  isLoading,
  isError,
  error,
  isSuccess,
  data,
} = useGetTeacher(teacherId)

const { isPending, mutate, isSuccess: isUpdateSuccess } = useUpdateTeacher()
const { isFetching: isFetchingDepartments, data: departments } = useGetDepartments()

// Populate form only once when data loads
const reload = () => {
  if (data.value) {
    const teacher = data.value.data
    const user = data.value.data.user
    form.value = {
      fullName: teacher.fullName || '',
      jobName: teacher.jobName || '',
      year: teacher.year || null,
      username: user?.username || '',
      password: '',
      departmentId: teacher.departmentId
        ? { label: teacher.department?.name || '', value: teacher.departmentId }
        : null,
      phoneNumber: teacher?.user?.phoneNumber || '',
      imageId: teacher.image?.id,
      imageUrl: teacher.image,
      active: user?.active,
    }
  }
}

watch(data, reload)

const handleSubmit = () => {
  const payload = {
    fullName: form.value.fullName,
    jobName: form.value.jobName,
    year: form.value.year,
    username: form.value.username,
    password: form.value.password || undefined, // omit password if empty
    departmentId: form.value.departmentId?.value || null,
    phoneNumber: form.value.phoneNumber,
    imageId: form.value.imageId,
    active: form.value.active,
  }
  mutate(
    { id: teacherId, data: payload },
    {
      onSuccess: () => {
        router.go(-1)
      },
    },
  )
}

onMounted(() => {
  document.title = 'Admin tarap | Mugallymy täzelermek'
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
  queryClient.invalidateQueries(['teachers'])
})
</script>
