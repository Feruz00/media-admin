<template>
  <TopBar name="Fakultediň maglumatlaryny sazlamak" :routes="topBar" />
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
      <!-- Name -->
      <a-form-item label="Fakultediň ady" name="name">
        <a-input v-model:value="form.name" placeholder="Enter faculty name" />
      </a-form-item>

      <!-- Description -->
      <a-form-item label="Fakultediň beýany">
        <a-textarea
          v-model:value="form.description"
          show-count
          :rows="4"
          placeholder="Enter description"
        />
      </a-form-item>

      <!-- Jogapkär mugallymlar -->
      <a-form-item label="Fakultede jogapkär mugallymlar">
        <a-select
          v-model:value="form.teachers"
          mode="multiple"
          style="width: 100%"
          placeholder="Select teachers..."
          :max-tag-count="4"
          :loading="isFetchingTeachers"
          label-in-value
          :filter-option="false"
          :searchValue="searchTeacher"
          @search="handleSearch"
          :options="mergedTeacherOptions"
        >
          <template v-if="isFetchingTeachers" #notFoundContent>
            <a-spin size="small" />
          </template>
        </a-select>
      </a-form-item>

      <!-- Submit and Cancel -->
      <a-form-item :wrapper-col="{ span: 3, offset: 4 }">
        <a-button type="primary" htmlType="submit">Submit</a-button>
        <a-button style="margin-left: 10px" @click="() => router.go(-1)">Cancel</a-button>
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup>
import TopBar from '@/components/TopBar.vue'
import Loading from '@/components/Loading.vue'
import Error from '@/components/Error.vue'
import { rules } from './utils'
import { useGetFaculty, useUpdateFaculty } from './useFaculties'
import { useGetTeachers } from '../Teacher/useTeachers'
import { useRoute, useRouter } from 'vue-router'
import { ref, computed, onMounted, watch } from 'vue'

const route = useRoute()
const router = useRouter()

const topBar = [
  { name: 'faculty', title: 'Fakultetler' },
  {
    name: 'update-faculty',
    title: 'Fakultediň maglumatyny üýtgetmek',
    params: { id: route.params.id },
  },
]

const form = ref({
  name: '',
  description: '',
  teachers: [],
})

const searchTeacher = ref('')
const searchTeacherQuery = computed(() => ({
  fullName: searchTeacher.value ? searchTeacher.value : undefined,
  page: 1,
  limit: 10,
}))

const {
  data,
  isFetching: isFetchingPage,
  isSuccess,
  isError,
  error,
} = useGetFaculty(route.params.id)

const { isPending, mutate } = useUpdateFaculty()
const { isFetching: isFetchingTeachers, data: teachersData } = useGetTeachers(searchTeacherQuery)

const mergedTeacherOptions = computed(() => {
  const map = new Map()

  ;(teachersData.value?.data || []).forEach((t) =>
    map.set(t.id, { value: t.id, label: t.fullName }),
  )
  form.value.teachers.forEach((t) => {
    if (!map.has(t.value)) {
      map.set(t.value, t)
    }
  })
  return Array.from(map.values())
})

const handleSearch = (val) => {
  searchTeacher.value = val
}

const handleSubmit = () => {
  const sendingData = {
    name: form.value.name,
    description: form.value.description,
    teacherIds: form.value.teachers.map((row) => row.value),
  }

  mutate(
    { id: route.params.id, data: sendingData },
    {
      onSuccess: () => {
        router.go(-1)
      },
    },
  )
}

const reloadForm = () => {
  if (data.value?.data) {
    const faculty = data.value.data
    form.value = {
      name: faculty.name,
      description: faculty.description,
      teachers: faculty.leads.map((t) => ({ value: t.id, label: t.fullName })),
    }
  }
}

watch(data, reloadForm)
onMounted(() => {
  document.title = 'Admin tarap | Fakultediň maglumatlaryny üýtgetmek'
  reloadForm()
})
</script>
