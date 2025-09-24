import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'

import { useToast } from 'vue-toastification'
import {
  createFaculty,
  deleteFaculties,
  deleteFaculty,
  getFaculties,
  getFaculty,
  importExcelFacultyInfo,
  importExcelFacultyUsersInfo,
  updateFaculty,
} from './facultyApi'

const toast = useToast()

const useCreateFaculty = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: createFaculty,
    onSuccess: () => {
      queryClient.invalidateQueries(['faculties'])
      toast.success('Fakultediň maglumatlary üstünlikli ýüklenildi')
    },
    onError: (err) => {
      toast.error(err)
    },
  })

  return { mutate, isPending, isSuccess, isError }
}

const useDeleteFaculty = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => deleteFaculty(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['faculties'])
      toast.success('Fakultediň maglumatlary üstünlikli pozuldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}
const useDeleteFaculties = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (data) => deleteFaculties(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['faculties'])
      toast.success('Fakultediň maglumatlary üstünlikli pozuldy')
    },
    onError: (err) => {
      console.log(err)
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}
const useGetFaculty = (id) => {
  const { isFetching, isLoading, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['faculty', id],
    queryFn: () => getFaculty(id),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching }
}

const useGetFaculties = (keys) => {
  const { isFetching, isLoading, isError, isSuccess, data, error } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['faculties', keys],
    queryFn: () => getFaculties(keys ? keys.value : {}),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching, error }
}

const useUpdateFaculty = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: ({ id, data }) => updateFaculty(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['faculties'])
      toast.success('Fakultediň maglumatlary  üstünlikli sazlanyldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

const useUplodExcelFacultyInfo = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: importExcelFacultyInfo,
    onSuccess: () => {
      queryClient.invalidateQueries(['faculties'])
      toast.success('Fakultediň maglumatlary üstünlikli import edildi')
    },
    onError: (err) => {
      toast.error(err)
    },
  })

  return { mutate, isPending, isSuccess, isError }
}

const useUplodExcelFacultyUsersInfo = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: importExcelFacultyUsersInfo,
    onSuccess: () => {
      queryClient.invalidateQueries(['faculties'])
      toast.success('Fakultede jogapkärleriň maglumatlary üstünlikli import edildi')
    },
    onError: (err) => {
      toast.error(err)
    },
  })

  return { mutate, isPending, isSuccess, isError }
}

export {
  useCreateFaculty,
  useDeleteFaculty,
  useGetFaculties,
  useGetFaculty,
  useUpdateFaculty,
  useUplodExcelFacultyUsersInfo,
  useUplodExcelFacultyInfo,
  useDeleteFaculties,
}
