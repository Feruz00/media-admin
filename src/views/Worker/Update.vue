<template>
  <TopBar :name="`Işgäriň maglumatlaryny ütgetmek`" :routes="topBar" />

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
      <a-form-item label="Işgäriň ady" name="fullName" :rules="rules.fullName">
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

      <!-- Job name -->
      <a-form-item label="Wezipesi" name="jobName">
        <a-input v-model:value="form.jobName" placeholder="Wezipesi" />
      </a-form-item>

      <!-- Active status -->
      <a-form-item label="Işjeňmi?" name="active">
        <a-switch v-model:checked="form.active" />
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

      <a-form-item label="Roly" name="role">
        <a-select v-model:value="form.role" placeholder="Ulanyjynyň roly" style="width: 100%">
          <a-select-option value="superadmin">Superadmin</a-select-option>
          <a-select-option value="admin">Admin</a-select-option>
          <a-select-option value="user">User</a-select-option>
        </a-select>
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
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { UploadOutlined } from '@ant-design/icons-vue'
import { useUpdateWorker, useGetWorker } from './useWorkers'

import { useDeleteFile, usePermanentlyFile, useRestoreFile } from '../Files/useFiles'
import { createFile } from '../Files/filesApi'
import BlurredImage from '@/components/BlurredImage.vue'
import { useQueryClient } from '@tanstack/vue-query'

const router = useRouter()
const route = useRoute()
const workerId = route.params.id

const topBar = [
  { name: 'worker', title: 'Işgärler' },
  { name: 'update-worker', title: 'Işgäri ütgetmek' },
]
const queryClient = useQueryClient()
const uploadProgress = ref()
const deletedFiles = ref([])
const uploadedFiles = ref([])

const form = ref({
  fullName: '',
  jobName: '',
  active: true,
  username: '',
  password: '',
  imageId: '',
  role: 'user',
  imageUrl: null,
  phoneNumber: '',
})
const rules = {
  fullName: [
    { required: true, message: 'Ady we familiýasy giriziň', trigger: 'blur' },
    { min: 3, message: 'Ady azyndan 3 harp bolmaly', trigger: 'blur' },
  ],
  jobName: [{ required: true, message: 'Wezipesini giriziň', trigger: 'blur' }],
  username: [
    { required: true, message: 'Ulanyjy adyny giriziň', trigger: 'blur' },
    { min: 3, message: 'Ulanyjy ady azyndan 3 harp bolmaly', trigger: 'blur' },
  ],

  role: [{ required: true, message: 'Roly saýlaň', trigger: 'change' }],
  phoneNumber: [
    { required: true, message: 'Telefon belgisini giriziň', trigger: 'blur' },
    {
      pattern: /^\+?[0-9]{9,15}$/,
      message: 'Telefon belgisi dogry formatda bolmaly (+99361234567)',
      trigger: 'blur',
    },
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
}
const { mutate: deleteFile } = useDeleteFile()
const { mutate: restoreFile } = useRestoreFile()
const { mutate: permanentlyFile } = usePermanentlyFile()

const { isFetching: isFetchingPage, isError, error, isSuccess, data } = useGetWorker(workerId)
const { isPending, mutate, isSuccess: isUpdateSuccess } = useUpdateWorker()

const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) message.error('You can only upload image files!')
  return isImage
}

const customUpload = async (options) => {
  const { file } = options
  const formData = new FormData()
  formData.append('file', file)

  try {
    if (form.value.imageId) await removeImage()
    const data = await createFile(formData, (d) => (uploadProgress.value = d))
    setTimeout(() => (uploadProgress.value = 0), 2000)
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
      onError: (err) => console.error('Failed to delete the file:', err),
    })
  }
}

const reload = () => {
  if (data.value) {
    const w = data.value.data
    const u = w.user

    form.value = {
      fullName: w.fullName || '',
      jobName: w.jobName || '',
      active: u.active,
      username: u?.username || '',
      role: u.role,
      password: '',
      imageId: w.image?.id || '',
      imageUrl: w.image || null,
      phoneNumber: u.phoneNumber || '',
    }
  }
}
watch(data, reload)

const handleSubmit = () => {
  const payload = {
    fullName: form.value.fullName,
    jobName: form.value.jobName,
    active: form.value.active,
    username: form.value.username,
    password: form.value.password || undefined,
    imageId: form.value.imageId,
    role: form.value.role,
    phoneNumber: form.value.phoneNumber,
  }

  mutate(
    { id: workerId, data: payload },
    {
      onSuccess: () => router.go(-1),
    },
  )
}

onMounted(() => {
  document.title = 'Admin tarap | Işgäri ütgetmek'
  reload()
})

onBeforeUnmount(async () => {
  if (!isUpdateSuccess.value) {
    const restore = deletedFiles.value.map((i) => restoreFile(i))
    const permanent = uploadedFiles.value.map((i) => permanentlyFile(i))
    await Promise.all([...restore, ...permanent])
  } else {
    const permanent = deletedFiles.value.map((i) => permanentlyFile(i))
    await Promise.all(permanent)
  }
  queryClient.invalidateQueries(['workers'])
})
</script>
