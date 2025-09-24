import { useMutation, useQuery } from '@tanstack/vue-query'

import { useToast } from 'vue-toastification'
import { createPicture, deletePicture, permanentlyPicture, restorePicture } from './picturesApi'
import { ref } from 'vue'

const toast = useToast()

const useCreatePicture = () => {
  const uploadProgress = ref(0)

  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (data) => {
      return new Promise((resolve, reject) => {
        createPicture(data, (progress) => {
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

const useDeletePicture = () => {
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => deletePicture(id),
    onSuccess: () => {
      toast.success('Faýl maglumatlary üstünlikli pozuldy')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}

const usePermanentlyPicture = () => {
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => permanentlyPicture(id),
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

const useRestorePicture = () => {
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: (id) => restorePicture(id),
    onSuccess: () => {
      toast.success('Faýl üstünlikli dikeldildi')
    },
    onError: (err) => {
      toast.error(err)
    },
  })
  return { mutate, isPending, isSuccess, isError }
}
export { useCreatePicture, useDeletePicture, usePermanentlyPicture, useRestorePicture }
