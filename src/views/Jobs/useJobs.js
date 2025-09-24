import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'

import { useToast } from 'vue-toastification'
import { createJob, deleteJob, deleteJobs, getJob, getJobs, updateJob } from './jobsApi'

const toast = useToast()

const useCreateJob = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: createJob,
    onSuccess: () => {
      queryClient.invalidateQueries(['jobs'])
      toast.success('Hünäriň maglumatlary üstünlikli ýüklenildi')
    },
    onError: (err) => {
      toast.error(err)
    },
  })

  return { mutate, isPending, isSuccess, isError }
}

const useDeleteJob = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => deleteJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['jobs'])
      toast.success('Hünäriň maglumatlary üstünlikli pozuldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}
const useDeleteJobs = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (data) => deleteJobs(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['jobs'])
      toast.success('Hünäriň maglumatlary üstünlikli pozuldy')
    },
    onError: (err) => {
      console.log(err)
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}
const useGetJob = (id) => {
  const { isFetching, isLoading, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['Job', id],
    queryFn: () => getJob(id),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching }
}

const useGetJobs = (keys) => {
  const { isFetching, isLoading, isError, isSuccess, data, error } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['jobs', keys],
    queryFn: () => getJobs(keys ? keys.value : {}),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching, error }
}

const useUpdateJob = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: ({ id, data }) => updateJob(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['jobs'])
      toast.success('Hünäriň maglumatlary  üstünlikli sazlanyldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

const useUplodExcelJobInfo = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: importExcelJobInfo,
    onSuccess: () => {
      queryClient.invalidateQueries(['jobs'])
      toast.success('Hünäriň maglumatlary üstünlikli import edildi')
    },
    onError: (err) => {
      toast.error(err)
    },
  })

  return { mutate, isPending, isSuccess, isError }
}

const useUplodExcelJobUsersInfo = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: importExcelJobUsersInfo,
    onSuccess: () => {
      queryClient.invalidateQueries(['jobs'])
      toast.success('Fakultede jogapkärleriň maglumatlary üstünlikli import edildi')
    },
    onError: (err) => {
      toast.error(err)
    },
  })

  return { mutate, isPending, isSuccess, isError }
}

export {
  useCreateJob,
  useDeleteJob,
  useGetJobs,
  useGetJob,
  useUpdateJob,
  useUplodExcelJobUsersInfo,
  useUplodExcelJobInfo,
  useDeleteJobs,
}
