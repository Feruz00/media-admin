<template>
  <div class="bg-white items-center py-4 px-6 rounded-lg shadow-md flex flex-row gap-2">
    <ArrowLeftOutlined class="cursor-pointer" @click.prevent="$router.go(-1)" />

    <div class="flex flex-row justify-between items-center gap-2 w-full">
      <a-breadcrumb>
        <a-breadcrumb-item>
          <router-link :to="{ name: 'subcategories' }">Bölümçeler</router-link>
        </a-breadcrumb-item>
        <a-breadcrumb-item>
          <router-link :to="{ name: 'update-subcategory', params: { id: route.params.id } }">
            Sazlamak
          </router-link>
        </a-breadcrumb-item>
      </a-breadcrumb>

      <h2 class="text-lg font-semibold">Bölümçäniň maglumatyny üýtgetmek</h2>
    </div>
  </div>
  <Loading v-if="isLoading" />
  <Error v-else-if="isError" />
  <template v-else-if="isSuccess">
    <div class="bg-white py-4 px-6 rounded-lg shadow-md mt-3">
      <a-form
        :model="form"
        :label-col="{ span: 3 }"
        :wrapper-col="{ span: 16 }"
        autocomplete="off"
        @finish="handleSubmit"
        :loading="isPending"
        :rules="rules"
      >
        <a-form-item label="Bölümçä ady" name="title">
          <a-input v-model:value="form.title" :maxlength="255" show-count />
        </a-form-item>

        <a-form-item label="Bölüm" name="categoryId">
          <a-select
            v-model:value="form.categoryId"
            :options="categoryOptions"
            placeholder="Bölüm saylaň"
          />
        </a-form-item>

        <a-form-item :wrapper-col="{ span: 3, offset: 3 }">
          <a-button type="primary" htmlType="submit" :loading="isPending" :disabled="isPending"
            >Submit</a-button
          >
          <a-button style="margin-left: 10px" @click="() => $router.go(-1)">Cancel</a-button>
        </a-form-item>
      </a-form>
    </div>
  </template>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { useSubGetCategory, useSubUpdateCategory } from './useSubCategory'
import { useGetCategories } from '../Categories/useCategory'
import { ref, onMounted, watch, computed } from 'vue'
import Loading from '@/components/Loading.vue'
import Error from '@/components/Error.vue'
import { ArrowLeftOutlined } from '@ant-design/icons-vue'

const route = useRoute()
const router = useRouter()

const form = ref({ title: '', categoryId: null })

const rules = {
  title: [{ required: true, message: 'Please input title', trigger: 'change' }],
  categoryId: [{ required: true, message: 'Please select category', trigger: 'change' }],
}

const { isError, isLoading, isSuccess, category } = useSubGetCategory(route.params.id)
const { mutate: updateSubCategory, isPending } = useSubUpdateCategory()
const { data: categoryData, isSuccess: categorySuccess } = useGetCategories()

const categoryOptions = computed(() => {
  return categorySuccess.value
    ? categoryData.value.data.map((c) => ({ label: c.title, value: c.id }))
    : []
})

const handleSubmit = () => {
  updateSubCategory(
    { id: route.params.id, data: form.value },
    {
      onSuccess: () => {
        router.go(-1)
      },
    },
  )
}
const reload = () => {
  if (category.value) {
    form.value = {
      title: category.value.data.title,
      categoryId: category.value.data.categoryId,
    }
  }
}
watch(category, reload)

onMounted(() => {
  document.title = 'Admin | Bölümçäni sazlamak'
  reload()
})
</script>

<style scoped>
:deep(.ant-form),
:deep(.ant-form-item) {
  font-size: 90%;
}
</style>
