<template>
  <TopBar name="Täze hünär döretmek" :routes="topBar" />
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
      <!-- Hünär ady -->
      <a-form-item label="Hünäriň ady" name="name">
        <a-input v-model:value="form.name" placeholder="Hünäriň adyny giriziň" />
      </a-form-item>

      <!-- Beýany -->
      <a-form-item label="Hünäriň beýany" name="description">
        <a-textarea
          v-model:value="form.description"
          show-count
          :rows="4"
          placeholder="Hünäriň beýanyny giriziň"
        />
      </a-form-item>

      <!-- Fakultet -->
      <a-form-item label="Degişli fakulteti" name="facultyId">
        <a-select
          v-model:value="form.facultyId"
          style="width: 100%"
          label-in-value
          :loading="isFetchingFaculties"
          :filter-option="false"
          :searchValue="searchFaculty"
          @search="handleSearch"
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
import { useCreateJob } from './useJobs'
import { useGetFaculties } from '../Faculty/useFaculties'

const router = useRouter()
const topBar = [
  { name: 'jobs', title: 'Hünärler' },
  { name: 'new-jobs', title: 'Täze hünär döretmek' },
]

const form = ref({
  name: '',
  description: '',
  facultyId: null,
})

const rules = {
  name: [
    { required: true, message: 'Hünäriň ady hökmanydyr', trigger: 'blur' },
    { min: 2, message: 'Iň azyndan 2 harp bolmaly', trigger: 'blur' },
  ],
  description: [
    { required: true, message: 'Beýany giriziň', trigger: 'blur' },
    { min: 5, message: 'Iň azyndan 5 harp bolmaly', trigger: 'blur' },
  ],
  facultyId: [{ required: true, message: 'Fakulteti saýlaň', trigger: 'change' }],
}

const searchFaculty = ref('')
const searchFacultyQuery = computed(() => ({
  name: searchFaculty.value || undefined,
}))

const { isFetching: isFetchingFaculties, data: faculties } = useGetFaculties(searchFacultyQuery)
const { isPending, mutate } = useCreateJob()

const handleSearch = (val) => {
  searchFaculty.value = val
}

const handleSubmit = () => {
  const payload = {
    name: form.value.name,
    description: form.value.description,
    facultyId: form.value.facultyId?.value || null,
  }

  mutate(payload, {
    onSuccess: () => router.go(-1),
  })
}

onMounted(() => {
  document.title = 'Admin tarap | Täze hünär döretmek'
})
</script>
