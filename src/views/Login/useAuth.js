import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { login, logout, currentUser, update } from './authApi'
import { useToast } from 'vue-toastification'
import useAuthStore from '@/stores/auth'

const toast = useToast()

const useLogin = () => {
  const authStore = useAuthStore()
  const queryClient = useQueryClient()

  const {
    mutate: signin,
    isPending: isLoading,
    isSuccess,
    isError,
  } = useMutation({
    mutationFn: (data) => login(data),
    onSuccess: (data) => {
      const { user } = data.data

      authStore.setUser(user)

      queryClient.invalidateQueries(['auth'])
      toast.success('Ulanyjy ulgama ustunlikli girdi')
      return data
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { signin, isLoading, isSuccess, isError }
}

// Hook for logging out
const useLogout = () => {
  const authStore = useAuthStore()
  const queryClient = useQueryClient()
  const {
    mutate: signout,
    isLoading,
    isSuccess,
    isError,
  } = useMutation({
    mutationFn: () => logout(),
    onSuccess: () => {
      toast.success('Ulanyjy üstünlikli çykdy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { signout, isLoading, isSuccess, isError }
}

// Hook for fetching current user
const useCurrentUser = () => {
  const authStore = useAuthStore()

  return useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['auth'],
    queryFn: currentUser,
    retry: false,
    onSuccess: (data) => {
      // console.log('icinde')
      authStore.setUser(data.data)

      //toast.success('Ulanyjy maglumatlary getirildi')
    },
    onError: (err) => {
      authStore.clearUser()
      //toast.error(err)
    },
  })
}

const useUpdate = () => {
  const queryClient = useQueryClient()

  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (data) => update(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['auth'])
      //toast.success('Ulanyjy maglumatlary  ustunlikli üýtgedildi')
    },
    onError: (err) => {
      //toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

export { useLogin, useLogout, useCurrentUser, useUpdate }
