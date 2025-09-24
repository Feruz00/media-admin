<template>
  <TopBar :name="`Talypyň maglumatlaryny täzelmek`" :routes="topBar" />

  <Loading v-if="isFetchingPage" />
  <Error v-if="isError" :error="error" />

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
      <a-form-item label="Talybyň ady" name="fullName" :rules="rules.fullName">
        <a-input v-model:value="form.fullName" placeholder="Ady we familiýasy" />
      </a-form-item>

      <!-- Image -->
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

      <!-- Job (or group) -->
      <a-form-item label="Degişli topary" name="jobId">
        <a-select
          v-model:value="form.jobId"
          label-in-value
          :loading="isFetchingJobs"
          style="width: 100%"
          :options="jobs?.data?.map((j) => ({ label: j.name, value: j.id })) || []"
        >
          <template v-if="isFetchingJobs" #notFoundContent>
            <a-spin size="small" />
          </template>
        </a-select>
      </a-form-item>

      <!-- Year -->
      <a-form-item label="Giren ýyly">
        <a-input-number
          v-model:value="form.year"
          min="0"
          placeholder="Mysal: 2023"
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
      <!-- Password -->
      <a-form-item label="Açar söz" name="password" :rules="rules.password">
        <a-input-password
          v-model:value="form.password"
          placeholder="Açar sözi üýtgetmek üçin ýazyň"
        />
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
import { useGetStudent, useUpdateStudent } from './useStudents' // your student hooks
import { useGetJobs } from '../Jobs/useJobs' // jobs (groups) list

import BlurredImage from '@/components/BlurredImage.vue'

import { createFile } from '../Files/filesApi'
import { useDeleteFile, usePermanentlyFile, useRestoreFile } from '../Files/useFiles'
import { useQueryClient } from '@tanstack/vue-query'
import { UploadOutlined } from '@ant-design/icons-vue'

const router = useRouter()
const route = useRoute()
const queryClient = useQueryClient()

const topBar = [
  { name: 'student', title: 'Talyplar' },
  { name: 'update-student', title: 'Talyp täzellemek' },
]

const studentId = Number(route.params.id)
const uploadProgress = ref()
const deletedFiles = ref([])
const uploadedFiles = ref([])

const form = ref({
  fullName: '',
  jobId: null,
  year: null,
  username: '',
  password: '',
  imageUrl: null,
  imageId: '',
  active: true,
  phoneNumber: '',
})

const rules = {
  fullName: [
    { required: true, message: 'Talybyň adyny giriziň', trigger: 'blur' },
    { min: 3, message: 'Ady azyndan 3 harp bolmaly', trigger: 'blur' },
  ],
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
  jobId: [{ required: true, message: 'Degişli topary saýlaň', trigger: 'change' }],
  year: [
    { required: true, message: 'Giren ýylyny giriziň', trigger: 'blur' },
    {
      type: 'number',
      min: 1900,
      max: 2100,
      message: 'Ýyl 1900-2100 aralygynda bolmaly',
      trigger: 'blur',
    },
  ],
  username: [
    { required: true, message: 'Ulanyjy adyny giriziň', trigger: 'blur' },
    { min: 3, max: 30, message: 'Ulanyjy ady 3-30 harp aralygynda bolmaly', trigger: 'blur' },
  ],
  phoneNumber: [
    { required: true, message: 'Telefon belgisini giriziň', trigger: 'blur' },
    {
      pattern: /^\+?[0-9]{9,15}$/,
      message: 'Telefon belgisi dogry formatda bolmaly (+99361234567)',
      trigger: 'blur',
    },
  ],
}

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
        form.value.imageUrl = null
        form.value.imageId = ''
      },
      onError: (err) => {
        console.error('Failed to delete the file:', err)
      },
    })
  }
}

const { isFetching: isFetchingPage, isError, error, isSuccess, data } = useGetStudent(studentId)

const { isPending, mutate, isSuccess: isUpdateSuccess } = useUpdateStudent()
const { isFetching: isFetchingJobs, data: jobs } = useGetJobs()

const reload = () => {
  if (data.value) {
    const student = data.value.data
    const user = data.value.data.user
    form.value = {
      fullName: student.fullName || '',
      jobId: student.jobId ? { label: student.job?.name || '', value: student.jobId } : null,
      year: student.year || null,
      username: user?.username || '',
      password: '',
      imageId: student.image?.id,
      imageUrl: student.image,
      active: user?.active,
      phoneNumber: user?.phoneNumber,
    }
  }
}
watch(data, reload)

const handleSubmit = () => {
  const payload = {
    fullName: form.value.fullName,
    jobId: form.value.jobId.value,
    year: form.value.year,
    username: form.value.username,
    password: form.value.password || undefined, // omit password if blank
    imageId: form.value.imageId,
    active: form.value.active,
    phoneNumber: form.value.phoneNumber,
  }

  mutate(
    { id: studentId, data: payload },
    {
      onSuccess: () => {
        router.go(-1)
      },
    },
  )
}

onMounted(() => {
  document.title = 'Admin tarap | Talyp täzelmek'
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
  queryClient.invalidateQueries(['students'])
})
</script>
