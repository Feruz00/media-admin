import { useMutation, useQuery } from '@tanstack/vue-query'

import { useToast } from 'vue-toastification'
import {
  createFile,
  deleteFile,
  getFile,
  getFiles,
  permanentlyFile,
  restoreFile,
  uploadFiles,
} from './filesApi'
import { ref } from 'vue'

const toast = useToast()

const useCreateFile = () => {
  const uploadProgress = ref(0)

  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (data) => {
      return new Promise((resolve, reject) => {
        createFile(data, (progress) => {
          uploadProgress.value = progress
        })
          .then(resolve)
          .catch(reject)
      })
    },
    onSuccess: () => {
      toast.success('Faýl üstünlikli ýüklenildi')

      setTimeout(() => {
        uploadProgress.value = 0
      }, 3000)
    },
    onError: (err) => {
      toast.error(err)
    },
  })

  return { mutate, isPending, isSuccess, isError, uploadProgress }
}
const useUploadFiles = () => {
  const uploadProgress = ref(0)

  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (data) => {
      return new Promise((resolve, reject) => {
        uploadFiles(data, (progress) => {
          uploadProgress.value = progress
        })
          .then(resolve)
          .catch(reject)
      })
    },
    onSuccess: () => {
      toast.success('Faýl üstünlikli ýüklenildi')
      uploadProgress.value = 0
    },
    onError: (err) => {
      toast.error(err)
      uploadProgress.value = 0
    },
  })

  return { mutate, isPending, isSuccess, isError, uploadProgress }
}
const useDeleteFile = () => {
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => deleteFile(id),
    onSuccess: () => {
      toast.success('Faýl maglumatlary üstünlikli pozuldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

const useGetFiles = () => {
  const {
    isFetching: isLoading,
    isError,
    isSuccess,
    data: files,
  } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['files'],
    queryFn: getFiles,
    retry: false,
  })
  return { isError, isLoading, isSuccess, files }
}
const useGetFile = (id) => {
  const {
    isFetching: isLoading,
    isError,
    isSuccess,
    data: files,
  } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['file', id],
    queryFn: () => getFile(id),
    retry: false,
  })
  return { isError, isLoading, isSuccess, files }
}

const usePermanentlyFile = () => {
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => permanentlyFile(id),
    onSuccess: () => {
      // console.log('usutnlikli piozad')
      toast.success('Faýl üstünlikli pozuldy')
    },
    onError: (err) => {
      // console.log(err)
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

const useRestoreFile = () => {
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => restoreFile(id),
    onSuccess: () => {
      toast.success('Faýl üstünlikli dikeldildi')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}
export {
  useUploadFiles,
  useCreateFile,
  useDeleteFile,
  useGetFile,
  useGetFiles,
  usePermanentlyFile,
  useRestoreFile,
}
