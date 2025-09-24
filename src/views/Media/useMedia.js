import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { useToast } from 'vue-toastification'
import {
  createMedia,
  deleteMedia,
  deleteMedias,
  getAllCategoryMedias,
  getAllCourseMedias,
  getMedia,
  getShorts,
  updateMedia,
} from './courseApi'

const toast = useToast()

const useCreateMedia = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: createMedia,
    onSuccess: () => {
      queryClient.invalidateQueries(['course-medias'])
      queryClient.invalidateQueries(['category-medias'])
      queryClient.invalidateQueries(['short-medias'])
      toast.success('Medianyň maglumatlary üstünlikli ýüklenildi')
    },
    onError: (err) => {
      toast.error(err)
    },
  })

  return { mutate, isPending, isSuccess, isError }
}

const useDeleteMedia = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => deleteMedia(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['medias'])
      toast.success('Medianyň maglumatlary üstünlikli pozuldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}
const useDeleteMedias = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (data) => deleteMedias(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['medias'])
      toast.success('Medianyň maglumatlary üstünlikli pozuldy')
    },
    onError: (err) => {
      console.log(err)
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

const useGetMedia = (id) => {
  const { isFetching, isLoading, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['media', id],
    queryFn: () => getMedia(id),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching }
}

const useUpdateMedia = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: ({ id, data }) => updateMedia(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['course-medias'])

      queryClient.invalidateQueries(['category-medias'])

      queryClient.invalidateQueries(['short-medias'])

      queryClient.refetchQueries(['course-medias'])
      queryClient.refetchQueries(['category-medias'])
      queryClient.refetchQueries(['short-medias'])
      toast.success('Medianyň maglumatlary  üstünlikli sazlanyldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

const useGetAllCourseMedia = (query) => {
  const { isFetching, isLoading, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['course-medias', query],
    queryFn: () => getAllCourseMedias(query?.value),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching }
}

const useGetAllCategoryMedias = (query) => {
  const { isFetching, isLoading, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['category-medias', query],
    queryFn: () => getAllCategoryMedias(query?.value),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching }
}

const useGetShorts = (query) => {
  const { isFetching, isLoading, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['short-medias', query],
    queryFn: () => getShorts(query?.value),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching }
}

export {
  useCreateMedia,
  useDeleteMedia,
  useDeleteMedias,
  useUpdateMedia,
  useGetMedia,
  useGetAllCourseMedia,
  useGetAllCategoryMedias,
  useGetShorts,
}
