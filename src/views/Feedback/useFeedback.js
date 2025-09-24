import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'

import { useToast } from 'vue-toastification'
import { deleteFeedback, deleteFeedbacks, getFeedback, getFeedbacks } from './feedbackApi'

const toast = useToast()

const useDeleteFeedback = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => deleteFeedback(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['feedbacks'])
      toast.success('Maglumat üstünlikli pozuldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}
const useDeleteFeedbacks = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (data) => deleteFeedbacks(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['feedbacks'])
      toast.success('Maglumatlary üstünlikli pozuldy')
    },
    onError: (err) => {
      console.log(err)
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}
const useGetFeedback = (id) => {
  const { isFetching, isLoading, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['feedback', id],
    queryFn: () => getFeedback(id),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching }
}

const useGetFeedbacks = (keys) => {
  const { isFetching, isLoading, isError, isSuccess, data, error } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['feedbacks', keys],
    queryFn: () => getFeedbacks(keys ? keys.value : {}),
    retry: false,
  })
  return { isError, isLoading, isSuccess, data, isFetching, error }
}

export { useDeleteFeedback, useGetFeedbacks, useGetFeedback, useDeleteFeedbacks }
