<template>
  <TopBar name="Kafedra maglumatlaryny üýtgetmek" :routes="topBar" />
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
      <a-form-item label="Kafedranyň ady" name="name">
        <a-input v-model:value="form.name" placeholder="Enter department name " />
      </a-form-item>

      <!-- Description -->
      <a-form-item label="Kafedranyň beýany">
        <a-textarea
          v-model:value="form.description"
          show-count
          :rows="4"
          placeholder="Enter description"
        />
      </a-form-item>

      <!-- Jogapkär mugallymlar -->
      <a-form-item label="Kafedra jogapkär mugallymlar" name="teachers">
        <a-select
          v-model:value="form.teachers"
          mode="multiple"
          style="width: 100%"
          placeholder="Select teachers..."
          :max-tag-count="4"
          :loading="isTeacherFetching"
          label-in-value
          :filter-option="false"
          :not-found-content="isTeacherFetching ? undefined : null"
          :searchValue="searchTeacher"
          @search="handleSearch"
          :options="mergedTeacherOptions"
        >
          <template v-if="isTeacherFetching" #notFoundContent>
            <a-spin size="small" />
          </template>
        </a-select>
      </a-form-item>

      <!-- Fakultet -->
      <a-form-item label="Degişli fakulteti" name="facultyId">
        <a-select
          v-model:value="form.facultyId"
          style="width: 100%"
          label-in-value
          :loading="isFacultyFetching"
          :options="faculties?.data?.map((f) => ({ label: f.name, value: f.id })) || []"
        >
          <template v-if="isFacultyFetching" #notFoundContent>
            <a-spin size="small" />
          </template>
        </a-select>
      </a-form-item>

      <!-- Buttons -->
      <a-form-item :wrapper-col="{ span: 3, offset: 4 }">
        <div class="flex flex-row gap-4">
          <a-button type="primary" htmlType="submit">Submit</a-button>
          <a-button style="margin-left: 10px" @click="() => router.go(-1)">Cancel</a-button>
        </div>
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGetDepartment, useUpdateDepartment } from './useDeparments'
import { useGetTeachers } from '../Teacher/useTeachers'
import { useGetFaculties } from '../Faculty/useFaculties'
import Loading from '@/components/Loading.vue'
import Error from '@/components/Error.vue'
import { rules } from '../Faculty/utils'

const route = useRoute()
const router = useRouter()

const form = ref({
  name: '',
  description: '',
  teachers: [],
  facultyId: null,
})

const topBar = [
  { name: 'department', title: 'Kafedralar' },
  { name: 'update-department', title: 'Kafedra maglumatlaryny sazlamak' },
]

const {
  isFetching: isFetchingPage,
  data,
  isError,
  error,
  isSuccess,
} = useGetDepartment(route.params.id)

const searchTeacher = ref('')
const searchTeacherQuery = computed(() => ({
  jobType: 'teacher',
  fullName: searchTeacher.value || undefined,
}))

const {
  isFetching: isTeacherFetching,
  isSuccess: isTeacherSuccess,
  data: teachers,
} = useGetTeachers(searchTeacherQuery)

const {
  isFetching: isFacultyFetching,
  isSuccess: isFacultySuccess,
  data: faculties,
} = useGetFaculties()

const { isPending, mutate } = useUpdateDepartment()

// Merge options to keep selected teachers visible even if not in search results
const mergedTeacherOptions = computed(() => {
  const map = new Map()
  ;(teachers?.value?.data || []).forEach((t) => map.set(t.id, { label: t.fullName, value: t.id }))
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
  const payload = {
    name: form.value.name,
    description: form.value.description,
    facultyId: form.value.facultyId?.value || null,
    teacherIds: form.value.teachers.map((t) => t.value),
  }
  mutate(
    { id: route.params.id, data: payload },
    {
      onSuccess: () => {
        router.go(-1)
      },
    },
  )
}

const reload = () => {
  if (data.value?.data) {
    const dept = data.value.data
    form.value = {
      name: dept.name,
      description: dept.description,
      teachers: dept.leads.map((t) => ({ label: t.fullName, value: t.id })),
      facultyId: dept.faculty ? { label: dept.faculty.name, value: dept.faculty.id } : null,
    }
  }
}

watch(data, reload)

onMounted(() => {
  document.title = 'Admin tarap | Kafedra maglumatlaryny üýtgetmek'
  reload()
})
</script>
