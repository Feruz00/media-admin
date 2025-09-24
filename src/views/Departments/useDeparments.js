import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'

import { useToast } from 'vue-toastification'
import {
  createDepartment,
  deleteDepartment,
  deleteDepartments,
  getDepartment,
  getDepartments,
  updateDepartment,
} from './departmentApi'

const toast = useToast()

const useCreateDepartment = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: createDepartment,
    onSuccess: () => {
      queryClient.invalidateQueries(['deparments'])
      toast.success('Kafedranyň maglumatlary üstünlikli ýüklenildi')
    },
    onError: (err) => {
      toast.error(err)
    },
  })

  return { mutate, isPending, isSuccess, isError }
}

const useDeleteDepartment = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => deleteDepartment(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['deparments'])
      toast.success('Kafedranyň maglumatlary üstünlikli pozuldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}
const useDeleteDepartments = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (data) => deleteDepartments(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['deparments'])
      toast.success('Kafedranyň maglumatlary üstünlikli pozuldy')
    },
    onError: (err) => {
      console.log(err)
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}
const useGetDepartment = (id) => {
  const { isFetching, isLoading, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['deparment', id],
    queryFn: () => getDepartment(id),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching }
}

const useGetDepartments = (keys) => {
  const { isFetching, isLoading, isError, isSuccess, data, error } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['deparments', keys],
    queryFn: () => getDepartments(keys ? keys.value : {}),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching, error }
}

const useUpdateDepartment = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: ({ id, data }) => updateDepartment(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['deparments'])
      toast.success('Kafedranyň maglumatlary  üstünlikli sazlanyldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

export {
  useCreateDepartment,
  useDeleteDepartment,
  useDeleteDepartments,
  useGetDepartment,
  useGetDepartments,
  useUpdateDepartment,
}
