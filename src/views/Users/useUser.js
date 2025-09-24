import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import {
  createUser,
  deleteUser,
  getUser,
  getUserComments,
  getUsers,
  getUserViews,
  updateUser,
} from './userApi'
import { useToast } from 'vue-toastification'

const toast = useToast()

const useGetUsers = (keys) => {
  const { isFetching, isLoading, error, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['users', keys],
    queryFn: () => getUsers(keys.value),
  })
  return { isError, isLoading, error, isSuccess, data, isFetching }
}

const useGetUser = (id) => {
  const { isFetching, isLoading, error, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['users', id],
    queryFn: () => getUser(id?.value),
  })
  return { isError, isLoading, error, isSuccess, data, isFetching }
}

const useDeleteUser = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['users'])
      toast.success('Maglumatlar üstünlikli pozuldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

const useUpdateUser = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: ({ id, data }) => updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['users'])
      toast.success('Maglumatlar üstünlikli pozuldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

const useCreateUser = () => {
  const queryClient = useQueryClient()
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries(['users'])
      toast.success('Maglumatlar üstünlikli ýüklenildi')
    },
    onError: (err) => {
      toast.error(err)
    },
  })

  return { mutate, isPending, isSuccess, isError }
}

export function useGetUserViews(userId, queryKey) {
  return useQuery({
    queryKey: ['user-views', userId, queryKey],
    queryFn: () => getUserViews(userId, queryKey?.value),
    enabled: !!userId,
  })
}
export function useGetUserComments(userId, queryKey) {
  return useQuery({
    queryKey: ['user-comments', userId, queryKey],
    queryFn: () => getUserComments(userId, queryKey?.value),
    enabled: !!userId,
  })
}
export { useGetUsers, useDeleteUser, useCreateUser, useGetUser, useUpdateUser }
