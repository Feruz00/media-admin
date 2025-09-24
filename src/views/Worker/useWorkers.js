import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'

import { useToast } from 'vue-toastification'
import {
  createWorker,
  deleteWorker,
  deleteWorkers,
  getWorker,
  getWorkers,
  updateWorker,
} from './workerApi'

const toast = useToast()

const useCreateWorker = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: createWorker,
    onSuccess: () => {
      queryClient.invalidateQueries(['workers'])
      toast.success('Işgäriň maglumatlary üstünlikli ýüklenildi')
    },
    onError: (err) => {
      toast.error(err)
    },
  })

  return { mutate, isPending, isSuccess, isError }
}

const useDeleteWorker = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => deleteWorker(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['workers'])
      toast.success('Işgäriň maglumatlary üstünlikli pozuldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}
const useDeleteWorkers = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (data) => deleteWorkers(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['workers'])
      toast.success('Işgäriň maglumatlary üstünlikli pozuldy')
    },
    onError: (err) => {
      console.log(err)
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}
const useGetWorker = (id) => {
  const { isFetching, isLoading, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['worker', id],
    queryFn: () => getWorker(id),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching }
}

const useGetWorkers = (keys) => {
  const { isFetching, isLoading, isError, isSuccess, data, error } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['workers', keys],
    queryFn: () => getWorkers(keys ? keys.value : {}),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching, error }
}

const useUpdateWorker = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: ({ id, data }) => updateWorker(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['workers'])
      toast.success('Işgäriň maglumatlary  üstünlikli sazlanyldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

export {
  useCreateWorker,
  useDeleteWorker,
  useDeleteWorkers,
  useGetWorker,
  useGetWorkers,
  useUpdateWorker,
}
