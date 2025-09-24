<template>
  <TopBar name="Hünäriň maglumatlaryny sazlamak" :routes="topBar" />
  <Loading v-if="isFetching" />
  <Error v-if="isError" :error="error" />
  <div v-else-if="isSuccess" class="bg-white py-4 px-6 rounded-lg shadow-md mt-3">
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
      <a-form-item label="Hünäriň ady" name="name">
        <a-input v-model:value="form.name" placeholder="Hünäriň adyny giriziň" />
      </a-form-item>

      <!-- Description -->
      <a-form-item label="Hünäriň beýany" name="description">
        <a-textarea
          v-model:value="form.description"
          show-count
          :rows="4"
          placeholder="Beýany giriziň"
        />
      </a-form-item>

      <!-- Fakultet -->
      <a-form-item label="Degişli fakulteti" name="facultyId">
        <a-select
          v-model:value="form.facultyId"
          style="width: 100%"
          label-in-value
          placeholder="Fakulteti saýlaň"
          :loading="isFetchingFaculties"
          :filter-option="false"
          :not-found-content="isFetchingFaculties ? undefined : null"
          :options="
            isSuccessFaculties
              ? faculties.data.map((row) => ({ label: row.name, value: row.id }))
              : []
          "
        >
          <template v-if="isFetchingFaculties" #notFoundContent>
            <a-spin size="small" />
          </template>
        </a-select>
      </a-form-item>

      <!-- Submit & Cancel -->
      <a-form-item :wrapper-col="{ span: 3, offset: 4 }">
        <div class="flex flex-row gap-4">
          <a-button type="primary" htmlType="submit">Üýtget</a-button>
          <a-button style="margin-left: 10px" @click="() => router.go(-1)">Goýbolsun</a-button>
        </div>
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup>
import TopBar from '@/components/TopBar.vue'
import Loading from '@/components/Loading.vue'
import Error from '@/components/Error.vue'

import { ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useGetFaculties } from '../Faculty/useFaculties'
import { useGetJob, useUpdateJob } from './useJobs'

// Routing
const route = useRoute()
const router = useRouter()

// Page breadcrumbs
const topBar = [
  { name: 'jobs', title: 'Hünärler' },
  {
    name: 'update-jobs',
    title: 'Hünäriň maglumatyny üýtgetmek',
    params: { id: route.params.id },
  },
]

// Form state
const form = ref({
  name: '',
  description: '',
  facultyId: null,
})

// Validation rules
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

// Queries
const { isFetching, isSuccess, isError, error, data } = useGetJob(route.params.id)
const {
  isFetching: isFetchingFaculties,
  isSuccess: isSuccessFaculties,
  data: faculties,
} = useGetFaculties()

// Mutation
const { isPending, mutate } = useUpdateJob()

// Submit handler
const handleSubmit = () => {
  const payload = {
    name: form.value.name,
    description: form.value.description,
    facultyId: form.value.facultyId?.value || null,
  }

  mutate(
    { data: payload, id: route.params.id },
    {
      onSuccess: () => router.go(-1),
    },
  )
}

// Populate form when data is loaded
const populateForm = () => {
  if (data.value?.data) {
    const job = data.value.data
    form.value = {
      name: job.name,
      description: job.description,
      facultyId: job.faculty ? { label: job.faculty.name, value: job.faculty.id } : null,
    }
  }
}

watch(data, populateForm)
onMounted(() => {
  document.title = 'Admin | Hünäri üýtgetmek'
  populateForm()
})
</script>
