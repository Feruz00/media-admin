import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { useToast } from 'vue-toastification'
import { getArchives, removeArchive, restoreArchive } from './archiveApi'

const toast = useToast()

const useGetArchieves = (keys) => {
  const { isFetching, isLoading, error, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['archives', keys],
    queryFn: () => getArchives(keys.value),
  })
  return { isError, isLoading, error, isSuccess, data, isFetching }
}

const useRestoreArchieve = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (data) => restoreArchive(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['archives'])
      toast.success('Maglumatlar üstünlikli dikeldildi')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

const useRemoveArchieve = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (data) => removeArchive(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['archives'])
      toast.success('Maglumatlar üstünlikli pozuldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })

  return { mutate, isPending, isSuccess, isError }
}
export { useGetArchieves, useRestoreArchieve, useRemoveArchieve }
