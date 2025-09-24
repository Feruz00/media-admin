<template>
  <TopBar name="Ulanyjynyň maglumatlaryny sazlamak" :routes="topBar" />
  <Loading v-if="isFetchingUser" />
  <Error v-if="isErrorUser" :error="error" />
  <div v-else-if="isSuccessUser" class="bg-white py-4 px-6 rounded-lg shadow-md mt-3">
    <a-form
      :model="form"
      :label-col="{ span: 4 }"
      :wrapper-col="{ span: 24 }"
      autocomplete="off"
      @finish="handleSubmit"
      :loading="isPending"
      :rules="rules"
    >
      <!-- Fullname -->
      <a-form-item label="Ady we familiýasy" name="fullName">
        <a-input v-model:value="form.fullName" style="width: 50%" placeholder="Enter full name " />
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

      <!-- Username -->
      <a-form-item label="Login" name="username">
        <a-input v-model:value="form.username" style="width: 50%" placeholder="Enter username " />
      </a-form-item>

      <!-- Password -->
      <a-form-item label="Parol" name="password">
        <a-input-password
          v-model:value="form.password"
          style="width: 50%"
          placeholder="Enter username "
        />
      </a-form-item>

      <!-- JobType -->
      <a-form-item label="Wezipesi" name="jobType">
        <a-select
          v-model:value="form.jobType"
          style="width: 40%"
          label-in-value
          placeholder="Select job type"
          :loading="isFetching"
          :filter-option="false"
          :options="[
            {
              label: 'Sistema işgärleri',
              value: 'worker',
            },
            {
              label: 'Mugallymlar',
              value: 'teacher',
            },
            {
              label: 'Talyplar',
              value: 'student',
            },
          ]"
        >
        </a-select>
      </a-form-item>
      <!-- Department -->
      <a-form-item label="Degişli kafedrasy" v-if="form.jobType?.value === 'teacher'">
        <a-select
          v-model:value="form.departmentId"
          style="width: 40%"
          label-in-value
          placeholder="Select department"
          :loading="isFetchingDepartments"
          :filter-option="false"
          :not-found-content="isFetchingDepartments ? undefined : null"
          :options="
            isSuccessDepartments
              ? departments.data.map((row) => ({ label: row.name, value: row.id }))
              : []
          "
        >
          <template v-if="isFetchingDepartments" #notFoundContent>
            <a-spin size="small" />
          </template>
        </a-select>
      </a-form-item>
      <!-- JobName -->
      <a-form-item label="Eýeleýän orny" v-if="form.jobType?.value === 'teacher'">
        <a-input v-model:value="form.jobName" style="width: 50%" placeholder="Enter job name " />
      </a-form-item>
      <!-- Job -->
      <a-form-item label="Degişli hünäri" v-if="form.jobType?.value === 'student'">
        <a-select
          v-model:value="form.jobId"
          style="width: 40%"
          label-in-value
          placeholder="Select job"
          :loading="isFetchingJobs"
          :filter-option="false"
          :not-found-content="isFetchingJobs ? undefined : null"
          :options="
            isSuccessJobs ? jobs.data.map((row) => ({ label: row.name, value: row.id })) : []
          "
        >
          <template v-if="isFetchingJobs" #notFoundContent>
            <a-spin size="small" />
          </template>
        </a-select>
      </a-form-item>

      <!-- Year -->
      <a-form-item label="Kabul edilen ýyly" name="year">
        <a-input-number
          min="1900"
          style="width: 40%"
          v-model:value="form.year"
          placeholder="Enter year "
        />
      </a-form-item>

      <!-- Role -->
      <a-form-item label="Ygtyýarlygy" name="role">
        <a-select
          v-model:value="form.role"
          style="width: 40%"
          label-in-value
          placeholder="Select role"
          :filter-option="false"
          :options="[
            {
              label: 'Admin',
              value: 'admin',
            },
            {
              label: 'Moderator',
              value: 'moderator',
            },
            {
              label: 'User',
              value: 'user',
            },
          ]"
        >
        </a-select>
      </a-form-item>

      <!-- Status -->
      <a-form-item label="Status" name="active">
        <a-switch v-model:checked="form.active" />
      </a-form-item>
      <a-form-item :wrapper-col="{ span: 3, offset: 4 }">
        <div class="flex flex-row gap-4">
          <a-button type="primary" htmlType="submit">Submit</a-button>
          <a-button style="margin-left: 10px" @click="() => $router.go(-1)">Cancel</a-button>
        </div>
      </a-form-item>
    </a-form>
  </div>
</template>
<script setup>
import TopBar from '@/components/TopBar.vue'
import { onMounted, ref, watch, onBeforeUnmount, computed } from 'vue'
import { useGetDepartments } from '../Departments/useDeparments'
import { useGetJobs } from '../Jobs/useJobs'
import { useCreateUser, useGetUser, useUpdateUser } from './useUser'
import { UploadOutlined, CloseOutlined } from '@ant-design/icons-vue'

import { createPicture as createFile } from '../Pictures/picturesApi'

import {
  useDeletePicture as useDeleteFile,
  usePermanentlyPicture as usePermanentlyFile,
  useRestorePicture as useRestoreFile,
} from '../Pictures/usePictures'

import BlurredImage from '@/components/BlurredImage.vue'
import { useRouter, useRoute } from 'vue-router'
const router = useRouter(),
  route = useRoute()
const topBar = [
  { name: 'users', title: 'Ulanyjylar' },
  {
    name: 'update-user',
    title: 'Ulanyjynyň maglumatlaryny üýtgetmek',
    params: { id: route.params.id },
  },
]

const id = computed(() => route.params.id)
const {
  isFetching: isFetchingUser,
  isSuccess: isSuccessUser,
  data: user,
  error,
  isError: isErrorUser,
} = useGetUser(id)

const uploadProgress = ref()
const deletedFiles = ref([])
const uploadedFiles = ref([])

const form = ref({
  name: '',
  description: '',
  jobId: null,
  departmentId: null,
  jobType: null,
  active: true,
  role: null,
  jobName: '',
  password: '',
  imageUrl: null,
  imageId: '',
})
const rules = {
  fullName: [{ required: true, message: 'Ady we familiýasy hökmanydyr', trigger: 'blur' }],
  username: [{ required: true, message: 'Login hökmanydyr', trigger: 'blur' }],

  jobType: [{ required: true, message: 'Wezipesi saýlanylmalydyr', trigger: 'change' }],
  year: [
    { required: true, message: 'Kabul edilen ýyly girizmeli', trigger: 'blur' },
    {
      type: 'number',
      min: 1900,
      max: new Date().getFullYear(),
      message: `Ýyl ${new Date().getFullYear()} çenli bolmaly`,
      trigger: 'blur',
    },
  ],
  role: [{ required: true, message: 'Ygtyýarlygy saýlanylmalydyr', trigger: 'change' }],
}
const {
  isFetching: isFetchingDepartments,
  isSuccess: isSuccessDepartments,
  data: departments,
} = useGetDepartments()

const { isFetching: isFetchingJobs, isSuccess: isSuccessJobs, data: jobs } = useGetJobs()

const { isPending, mutate, isSuccess } = useUpdateUser()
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

const handleSubmit = () => {
  const data = {
    ...form.value,
    departmentId: form.value.departmentId?.value,
    jobId: form.value.jobId?.value,
    status: form.value.status?.value,
    role: form.value.role?.value,
    jobType: form.value.jobType?.value,
  }

  mutate(
    { data, id: route.params.id },
    {
      onSuccess: () => {
        router.go(-1)
      },
    },
  )
}

const reload = () => {
  if (user.value) {
    form.value = {
      ...user.value.data,
      departmentId: { value: user.value.data.departmentId },
      jobId: { value: user.value.data.jobId },

      role: { value: user.value.data.role },
      status: { value: user.value.data.status },
      jobType: { value: user.value.data.jobType },

      imageId: user.value.data.picture?.id,
      imageUrl: user.value.data.picture,
    }
  }
}
watch(user, reload)
onMounted(() => {
  document.title = 'Admin | Täze ulanyjy döretmek'
  reload()
})
onBeforeUnmount(async () => {
  if (!isSuccess.value) {
    const restorePromises = deletedFiles.value.map((i) => restoreFile(i))
    const permanentlyDeletePromises = uploadedFiles.value.map((i) => permanentlyFile(i))

    deletedAttachedFiles.value.forEach(async (i) => {
      await restoreAttachedFile(i)
    })
    uploadedAttachedFiles.value.forEach(async (i) => {
      await permanentlyAttachedFile(i)
    })

    await Promise.all([...restorePromises, ...permanentlyDeletePromises])
  } else {
    const permanentlyDeletePromises = deletedFiles.value.map((i) => permanentlyFile(i))
    deletedAttachedFiles.value.forEach(async (i) => {
      await permanentlyAttachedFile(i)
    })
    await Promise.all(permanentlyDeletePromises)
  }
})
</script>
