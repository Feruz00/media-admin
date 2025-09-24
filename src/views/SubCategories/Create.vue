<template>
  <div class="bg-white items-center py-4 px-6 rounded-lg shadow-md flex flex-row gap-2">
    <ArrowLeftOutlined class="cursor-pointer" @click.prevent="$router.go(-1)" />

    <div class="flex flex-row justify-between items-center gap-2 w-full">
      <a-breadcrumb>
        <a-breadcrumb-item>
          <router-link :to="{ name: 'subcategories' }">Bölümçeler</router-link>
        </a-breadcrumb-item>
        <a-breadcrumb-item>
          <router-link :to="{ name: 'new-subcategory' }">Täze</router-link>
        </a-breadcrumb-item>
      </a-breadcrumb>

      <h2 class="text-lg font-semibold">Täze bölümçe döretmek</h2>
    </div>
  </div>

  <div class="bg-white py-4 px-6 rounded-lg shadow-md mt-3">
    <a-form
      :model="form"
      :label-col="{ span: 3 }"
      :wrapper-col="{ span: 16 }"
      autocomplete="off"
      @finish="handleSubmit"
      :rules="rules"
    >
      <a-form-item label="Bölümçäniň ady" name="title">
        <a-input v-model:value="form.title" :maxlength="255" show-count />
      </a-form-item>

      <a-form-item label="Degişli bölüm" name="categoryId">
        <a-select
          v-model:value="form.categoryId"
          :loading="isFetchingCategories"
          :options="categoryOptions"
          placeholder="Bölümi saýlaň"
        />
      </a-form-item>

      <a-form-item :wrapper-col="{ span: 3, offset: 3 }">
        <a-button type="primary" htmlType="submit" :loading="isPending" :disabled="isPending">
          Submit
        </a-button>
        <a-button style="margin-left: 10px" @click="$router.go(-1)">Cancel</a-button>
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeftOutlined } from '@ant-design/icons-vue'
import { useSubCreateCategory } from './useSubCategory'
import { useGetCategories } from '../Categories/useCategory'

const router = useRouter()
const form = ref({
  title: '',
  categoryId: null,
})

const rules = {
  title: [
    {
      required: true,
      message: 'Ady giriziň',
      trigger: 'change',
    },
  ],
  categoryId: [
    {
      required: true,
      message: 'Bölümi saýlaň',
      trigger: 'change',
    },
  ],
}

const { mutate: createSubCategory, isPending } = useSubCreateCategory()
const { data: categoryData, isFetching: isFetchingCategories } = useGetCategories()

const categoryOptions = computed(() => {
  if (!categoryData?.value?.data) return []
  return categoryData.value.data.map((cat) => ({
    label: cat.title,
    value: cat.id,
  }))
})

const handleSubmit = () => {
  createSubCategory(form.value, {
    onSuccess: () => router.push({ name: 'subcategories' }),
  })
}

onMounted(() => {
  document.title = 'Admin | Täze bölümçe döretmek'
})
</script>

<style scoped>
:deep(.ant-form),
:deep(.ant-form-item),
:deep(.ant-input),
:deep(.ant-select) {
  font-size: 90%;
}
</style>
