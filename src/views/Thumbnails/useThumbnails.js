import { useMutation, useQuery } from '@tanstack/vue-query'

import { useToast } from 'vue-toastification'
import {
  createThumbnail,
  deleteThumbnail,
  permanentlyThumbnail,
  restoreThumbnail,
} from './thumbnailsApi'
import { ref } from 'vue'

const toast = useToast()

const useCreateThumbnail = () => {
  const uploadProgress = ref(0)

  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (data) => {
      return new Promise((resolve, reject) => {
        createThumbnail(data, (progress) => {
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

const useDeleteThumbnail = () => {
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => deleteThumbnail(id),
    onSuccess: () => {
      toast.success('Faýl maglumatlary üstünlikli pozuldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

const usePermanentlyThumbnail = () => {
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => permanentlyThumbnail(id),
    onSuccess: () => {
      toast.success('Faýl üstünlikli pozuldy')
    },
    onError: (err) => {
      // console.log(err)
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

const useRestoreThumbnail = () => {
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => restoreThumbnail(id),
    onSuccess: () => {
      toast.success('Faýl üstünlikli dikeldildi')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}
export { useCreateThumbnail, useDeleteThumbnail, usePermanentlyThumbnail, useRestoreThumbnail }
