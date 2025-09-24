<template>
  <div class="bg-white items-center py-4 px-6 rounded-lg shadow-md flex flex-row gap-2">
    <ArrowLeftOutlined class="cursor-pointer" @click.prevent="$router.go(-1)" />

    <div class="flex flex-row justify-between items-center gap-2 w-full">
      <a-breadcrumb>
        <a-breadcrumb-item>
          <router-link :to="{ name: 'categories' }"> Bölümler</router-link>
        </a-breadcrumb-item>
        <a-breadcrumb-item>
          <router-link :to="{ name: 'update-category', params: { id: route.params.id } }">
            Sazlamak</router-link
          >
        </a-breadcrumb-item>
      </a-breadcrumb>

      <h2 class="text-lg font-semibold">Temanyň maglumatyny üýtgetmek bölümi</h2>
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
        <a-form-item label="Temanyň ady" name="title">
          <a-input v-model:value="form.title" :maxlength="255" show-count />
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
import { useGetCategory, useUpdateCategory } from './useCategory'
import { useQuery } from '@tanstack/vue-query'
import { getCategories } from './categoryApi'
import { onMounted, ref, watch, watchEffect } from 'vue'
import Error from '../../components/Error.vue'
import Loading from '../../components/Loading.vue'

import { ArrowLeftOutlined } from '@ant-design/icons-vue'

const route = useRoute()
const router = useRouter()

const form = ref({ title: '' })
const rules = {
  title: [
    {
      required: true,
      message: 'Please input title',
      trigger: 'change',
    },
  ],
}
const { isError, isLoading, isSuccess, category } = useGetCategory(route.params.id)

const { isPending, mutate: updateCategory } = useUpdateCategory()

const handleSubmit = () => {
  updateCategory(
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
      ...category.value.data,
    }
  }
}

watch(category, reload)
onMounted(() => {
  document.title = 'Admin | Bölümi sazlamak'
  reload()
})
</script>
