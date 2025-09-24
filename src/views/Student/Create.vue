<template>
  <TopBar name="Täze talyp goşmak" :routes="topBar" />
  <div class="bg-white py-4 px-6 rounded-lg shadow-md mt-3">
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
      <a-form-item label="Talybyň ady" name="fullName">
        <a-input v-model:value="form.fullName" placeholder="Ady we familiýasy" />
      </a-form-item>

      <!-- Image upload -->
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

      <!-- Job select -->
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

      <!-- Year input -->
      <a-form-item label="Giren ýyly" name="year">
        <a-input-number v-model:value="form.year" min="1900" max="2100" placeholder="Mysal: 2023" />
      </a-form-item>

      <!-- Username -->
      <a-form-item label="Ulanyjy ady" name="username">
        <a-input v-model:value="form.username" placeholder="Ulanyjy ady" />
      </a-form-item>
      <!-- phone number -->
      <a-form-item label="Tel belgisi" name="phoneNumber">
        <a-input v-model:value="form.phoneNumber" placeholder="Ulanyjy ady" />
      </a-form-item>
      <!-- Password -->
      <a-form-item label="Açar söz" name="password">
        <a-input-password v-model:value="form.password" placeholder="Açar söz" />
      </a-form-item>
      <a-form-item label="Işjeňmi?" name="active">
        <a-switch v-model:checked="form.active" />
      </a-form-item>
      <!-- Submit / Cancel -->
      <a-form-item :wrapper-col="{ span: 3, offset: 4 }">
        <a-button type="primary" htmlType="submit">Submit</a-button>
        <a-button style="margin-left: 10px" @click="() => router.go(-1)">Cancel</a-button>
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup>
import TopBar from '@/components/TopBar.vue'
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useCreateStudent } from './useStudents'
import { useGetJobs } from '../Jobs/useJobs'

import { usePermanentlyFile as useDeleteFile } from '../Files/useFiles'
import { createFile } from '../Files/filesApi'
import BlurredImage from '@/components/BlurredImage.vue'
import { UploadOutlined } from '@ant-design/icons-vue'

const router = useRouter()

const topBar = [
  { name: 'student', title: 'Talyplar' },
  { name: 'new-student', title: 'Täze talyp goşmak' },
]

const uploadProgress = ref()
const { mutate: deleteFile } = useDeleteFile()

const form = ref({
  fullName: '',
  jobId: null,
  year: null,
  username: '',
  password: '',
  imageId: '',
  imageUrl: null,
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
  password: [
    { required: true, message: 'Açar sözüni giriziň', trigger: 'blur' },
    { min: 6, message: 'Açar sözi azyndan 6 harp bolmaly', trigger: 'blur' },
  ],
}
const { isPending, mutate, isSuccess } = useCreateStudent()
const { data: jobs, isFetching: isFetchingJobs } = useGetJobs()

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
    await removeImage()
    const data = await createFile(formData, (d) => {
      uploadProgress.value = d
    })

    setTimeout(() => {
      uploadProgress.value = 0
    }, 2000)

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
        form.value.imageUrl = null
        form.value.imageId = ''
      },
      onError: (err) => {
        console.error('Failed to delete the file:', err)
      },
    })
  }
}

const handleSubmit = () => {
  mutate(
    {
      ...form.value,
      jobId: form.value.jobId?.value || null,
    },
    {
      onSuccess: () => router.go(-1),
    },
  )
}

onMounted(() => {
  document.title = 'Admin tarap | Täze talyp goşmak'
})

onBeforeUnmount(async () => {
  if (!isSuccess.value) {
    await removeImage()
  }
})
</script>
