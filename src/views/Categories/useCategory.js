import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'

import { useToast } from 'vue-toastification'
import {
  createCategory,
  deleteCategories,
  deleteCategory,
  getCategories,
  getCategory,
  updateCategory,
} from './categoryApi'

const toast = useToast()

const useCreateCategory = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      toast.success('Bölümiň maglumatlary üstünlikli ýüklenildi')
      queryClient.invalidateQueries(['categories'])
    },
    onError: (err) => {
      toast.error(err)
    },
  })

  return { mutate, isPending, isSuccess, isError }
}

const useDeleteCategory = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['categories'])
      toast.success('Bölümiň maglumatlary üstünlikli pozuldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

const useDeleteCategories = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (data) => deleteCategories(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['categories'])
      toast.success('Bölümiň maglumatlary üstünlikli pozuldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}
const useGetCategory = (id) => {
  const {
    isFetching: isLoading,
    isError,
    isSuccess,
    data: category,
  } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['category', id],
    queryFn: () => getCategory(id),
    retry: false,
  })
  return { isError, isLoading, isSuccess, category }
}

const useGetCategories = (queryKey = {}) => {
  const { data, isFetching, isError, isSuccess, refetch } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['categories'],
    queryFn: () => getCategories(queryKey?.value),
  })
  return { data, isFetching, isError, isSuccess, refetch }
}

const useUpdateCategory = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: ({ id, data }) => updateCategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['categories'])
      toast.success('Bölümiň maglumatlary  üstünlikli sazlanyldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

export {
  useCreateCategory,
  useDeleteCategory,
  useGetCategory,
  useUpdateCategory,
  useDeleteCategories,
  useGetCategories,
}
