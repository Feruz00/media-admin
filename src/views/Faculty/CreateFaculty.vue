<template>
  <TopBar name="Täze fakultet döretmek" :routes="topBar" />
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
      <a-form-item label="Fakultediň ady" name="name">
        <a-input v-model:value="form.name" placeholder="Enter faculty name " />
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

      <!-- Jogapkarler -->
      <a-form-item label="Fakultede jogapkärler">
        <a-select
          v-model:value="form.teachers"
          mode="multiple"
          style="width: 100%"
          placeholder="Select users..."
          :max-tag-count="4"
          :loading="isFetching"
          label-in-value
          :filter-option="false"
          :not-found-content="isFetching ? undefined : null"
          :searchValue="searchUser"
          @search="handleSearch"
          :options="mergedTeacherOptions"
        >
          <template v-if="isFetching" #notFoundContent>
            <a-spin size="small" />
          </template>
        </a-select>
      </a-form-item>

      <!-- Submit and Reset -->
      <a-form-item :wrapper-col="{ span: 3, offset: 4 }">
        <a-button type="primary" htmlType="submit">Submit</a-button>
        <a-button style="margin-left: 10px" @click="() => router.go(-1)">Cancel</a-button>
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup>
import TopBar from '@/components/TopBar.vue'
import { rules } from './utils'
import { useCreateFaculty } from './useFaculties'
import { useRouter } from 'vue-router'
import { computed, onMounted, reactive, ref } from 'vue'
import { useGetTeachers } from '../Teacher/useTeachers'

const topBar = [
  { name: 'faculty', title: 'Fakultetler' },
  { name: 'new-faculty', title: 'Täze fakultet döretmek' },
]
const searchUser = ref('')
const form = ref({
  name: '',
  description: '',
  teachers: [],
})
const router = useRouter()
const searchUserQuery = computed(() => ({
  fullName: searchUser.value ? searchUser.value : undefined,
  page: 1,
  limit: 10,
}))
const { isFetching, isSuccess, data: teachers } = useGetTeachers(searchUserQuery)
const { isPending, mutate } = useCreateFaculty()

const mergedTeacherOptions = computed(() => {
  const map = new Map()

  ;(teachers.value?.data || []).forEach((t) => map.set(t.id, { value: t.id, label: t.fullName }))
  form.value.teachers.forEach((t) => {
    if (!map.has(t.value)) {
      map.set(t.value, t)
    }
  })
  return Array.from(map.values())
})

const handleSearch = (value) => {
  searchUser.value = value
}
const handleSubmit = () => {
  const data = { ...form.value, teacherIds: form.value.teachers.map((row) => row.value) }

  mutate(data, {
    onSuccess: () => {
      router.go(-1)
    },
  })
}
onMounted(() => {
  document.title = 'Admin tarap| Täze fakultet döretmek '
})
</script>
