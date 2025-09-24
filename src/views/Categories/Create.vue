<template>
  <div class="bg-white items-center py-4 px-6 rounded-lg shadow-md flex flex-row gap-2">
    <ArrowLeftOutlined class="cursor-pointer" @click.prevent="$router.go(-1)" />

    <div class="flex flex-row justify-between items-center gap-2 w-full">
      <a-breadcrumb>
        <a-breadcrumb-item>
          <router-link :to="{ name: 'categories' }"> Bölümler</router-link>
        </a-breadcrumb-item>
        <a-breadcrumb-item>
          <router-link :to="{ name: 'new-category' }"> New</router-link>
        </a-breadcrumb-item>
      </a-breadcrumb>

      <h2 class="text-lg font-semibold">Täze bölüm döretmek</h2>
    </div>
  </div>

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
      <a-form-item label="Bölümiň ady" name="title">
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

<script setup>
import { onMounted, ref } from 'vue'
import { useCreateCategory } from './useCategory'
import { useQuery } from '@tanstack/vue-query'
import { useRouter } from 'vue-router'
import Loading from '../../components/Loading.vue'
import Error from '../../components/Error.vue'
import { ArrowLeftOutlined } from '@ant-design/icons-vue'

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
const router = useRouter()
const { mutate: createCategory, isPending } = useCreateCategory()

const handleSubmit = async () => {
  createCategory(form.value, {
    onSuccess: () => {
      router.go(-1)
    },
  })
}
onMounted(() => {
  document.title = 'Admin | Täze bölüm döretmek'
})
</script>
