<template>
  <TopBar name="Täze kafedra döretmek" :routes="topBar" />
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
      <!-- Name -->
      <a-form-item label="Kafedranyň ady" name="name">
        <a-input v-model:value="form.name" placeholder="Enter department name" />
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
      <a-form-item label="Kafedra jogapkär mugallymlar">
        <a-select
          v-model:value="form.teachers"
          mode="multiple"
          style="width: 100%"
          placeholder="Select teachers..."
          :max-tag-count="4"
          :loading="isFetchingTeachers"
          label-in-value
          :filter-option="false"
          :not-found-content="isFetchingTeachers ? undefined : null"
          :searchValue="searchTeacher"
          @search="handleSearch"
          :options="mergedTeacherOptions"
        >
          <template v-if="isFetchingTeachers" #notFoundContent>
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
          :loading="isFetchingFaculties"
          :options="faculties?.data?.map((f) => ({ label: f.name, value: f.id })) || []"
        >
          <template v-if="isFetchingFaculties" #notFoundContent>
            <a-spin size="small" />
          </template>
        </a-select>
      </a-form-item>

      <!-- Buttons -->
      <a-form-item :wrapper-col="{ span: 3, offset: 4 }">
        <a-button type="primary" htmlType="submit">Submit</a-button>
        <a-button style="margin-left: 10px" @click="() => router.go(-1)">Cancel</a-button>
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup>
import TopBar from '@/components/TopBar.vue'
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCreateDepartment } from './useDeparments'
import { useGetTeachers } from '../Teacher/useTeachers'
import { useGetFaculties } from '../Faculty/useFaculties'
import { rules } from '../Faculty/utils'

const topBar = [
  { name: 'department', title: 'Kafedralar' },
  { name: 'new-department', title: 'Täze kafedra döretmek' },
]

const router = useRouter()

const searchTeacher = ref('')
const form = ref({
  name: '',
  description: '',
  teachers: [],
  facultyId: null,
})

const searchQuery = computed(() => ({
  fullName: searchTeacher.value || undefined,
  page: 1,
  limit: 10,
}))

const { isFetching: isFetchingTeachers, data: teachers } = useGetTeachers(searchQuery)
const { isFetching: isFetchingFaculties, data: faculties } = useGetFaculties()
const { isPending, mutate } = useCreateDepartment()

// Keep selected options visible when not in fetched result
const mergedTeacherOptions = computed(() => {
  const map = new Map()
  ;(teachers?.value?.data || []).forEach((t) => map.set(t.id, { value: t.id, label: t.fullName }))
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
  mutate(payload, {
    onSuccess: () => router.go(-1),
  })
}

onMounted(() => {
  document.title = 'Admin tarap | Täze kafedra döretmek'
})
</script>
