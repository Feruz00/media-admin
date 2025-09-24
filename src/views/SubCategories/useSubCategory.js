import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'

import { useToast } from 'vue-toastification'
import {
  createSubCategory,
  deleteSubCategories,
  deleteSubCategory,
  getSubCategories,
  getSubCategory,
  updateSubCategory,
} from './subcategoryApi'

const toast = useToast()

const useSubCreateCategory = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: createSubCategory,
    onSuccess: () => {
      toast.success('Bölümçäniň maglumatlary üstünlikli ýüklenildi')
      queryClient.invalidateQueries(['subcategories'])
    },
    onError: (err) => {
      toast.error(err)
    },
  })

  return { mutate, isPending, isSuccess, isError }
}

const useSubDeleteCategory = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => deleteSubCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['subcategories'])
      toast.success('Bölümçäniň maglumatlary üstünlikli pozuldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

const useSubDeleteCategories = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (data) => deleteSubCategories(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['subcategories'])
      toast.success('Bölümçäniň maglumatlary üstünlikli pozuldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}
const useSubGetCategory = (id) => {
  const {
    isFetching: isLoading,
    isError,
    isSuccess,
    data: category,
  } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['subcategory', id],
    queryFn: () => getSubCategory(id),
    retry: false,
  })
  return { isError, isLoading, isSuccess, category }
}

const useSubUpdateCategory = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: ({ id, data }) => updateSubCategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['subcategories'])
      toast.success('Bölümçäniň maglumatlary  üstünlikli sazlanyldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}
const useGetSubCategories = (queryKey = {}) => {
  const { data, isFetching, isError, isSuccess, refetch, error } = useQuery({
    queryKey: ['subcategories', queryKey],
    queryFn: () => getSubCategories(queryKey?.value), // ✅ pass the actual queryKey, not query?.value
    refetchOnWindowFocus: false,
    refetchOnMount: true,
  })
  return { data, isFetching, isSuccess, isError, error }
}
export {
  useSubCreateCategory,
  useSubDeleteCategory,
  useSubGetCategory,
  useSubUpdateCategory,
  useSubDeleteCategories,
  useGetSubCategories,
}
