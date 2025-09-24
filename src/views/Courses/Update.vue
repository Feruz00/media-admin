<template>
  <TopBar :name="`Dersi täzeläň`" :routes="topBar" />

  <!-- Loading and Error states -->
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
      <!-- Course Name -->
      <a-form-item label="Dersiň ady" name="name">
        <a-input v-model:value="form.name" placeholder="Dersiň adyny giriziň" />
      </a-form-item>

      <!-- Description -->
      <a-form-item label="Beýany" name="description">
        <a-textarea v-model:value="form.description" rows="4" placeholder="Dersiň beýany" />
      </a-form-item>

      <!-- Department -->
      <a-form-item label="Kafedrasy" name="departmentId">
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

      <!-- Teachers -->
      <a-form-item label="Mugallymlar" name="teacherIds">
        <a-select
          v-model:value="form.teacherIds"
          mode="multiple"
          allow-clear
          placeholder="Degişli mugallymlary saýlaň"
          :loading="isFetchingTeachers"
          :options="teachers?.data?.map((t) => ({ label: t.fullName, value: t.id })) || []"
        />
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
import { ref, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useGetDepartments } from '../Departments/useDeparments'
import { useGetTeachers } from '../Teacher/useTeachers'
import { useGetCourse, useUpdateCourse } from './useCourses'

const router = useRouter()
const route = useRoute()

const courseId = Number(route.params.id)

const topBar = [
  { name: 'courses', title: 'Dersler' },
  { name: 'update-course', title: 'Dersi täzeläň' },
]

const form = ref({
  name: '',
  description: '',
  departmentId: null,
  teacherIds: [],
})

const rules = {
  name: [{ required: true, message: 'Dersiň ady hökmanydyr', trigger: 'blur' }],
  departmentId: [{ required: true, message: 'Kafedra hökmanydyr', trigger: 'change' }],
}

const { isFetching: isFetchingDepartments, data: departments } = useGetDepartments()
const { isFetching: isFetchingTeachers, data: teachers } = useGetTeachers()

const { isFetching: isFetchingPage, isError, error, isSuccess, data } = useGetCourse(courseId)

const { mutate, isPending, isSuccess: isUpdateSuccess } = useUpdateCourse()

const reload = () => {
  if (data?.value) {
    const course = data.value.data
    form.value = {
      name: course.name || '',
      description: course.description || '',
      departmentId: course.department
        ? { label: course.department.name, value: course.department.id }
        : null,
      teacherIds: course.teachers?.map((t) => t.id) || [],
    }
  }
}
watch(data, reload)

const handleSubmit = () => {
  const payload = {
    name: form.value.name,
    description: form.value.description,
    departmentId: form.value.departmentId?.value || null,
    teacherIds: form.value.teacherIds || [],
  }

  mutate(
    { id: courseId, data: payload },
    {
      onSuccess: () => {
        router.go(-1)
      },
    },
  )
}

onMounted(() => {
  document.title = 'Admin tarap | Dersi täzeläň'
  reload()
})
</script>
