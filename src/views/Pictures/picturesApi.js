import axios from 'axios'

const server = import.meta.env.VITE_API_URL
const createPicture = (data, onProgress) => {
  // console.log(server)
  return new Promise((resolve, reject) => {
    axios({
      method: 'POST',
      url: `${server}/api/pictures`,
      onUploadProgress: (progressEvent) => {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
        // console.log(percent)
        if (onProgress) {
          onProgress(percent)
        }
      },
      withCredentials: true,

      data,
    })
      .then((res) => {
        const { data } = res
        resolve(data)
      })
      .catch((err) => {
        console.log(err)
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

const deletePicture = (id) => {
  return new Promise((resolve, reject) => {
    axios
      .delete(`${server}/api/pictures/${id}`, { withCredentials: true })
      .then((res) => {
        const { data } = res
        resolve(data)
      })
      .catch((err) => {
        console.log(err)
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

const permanentlyPicture = (id) => {
  return new Promise((resolve, reject) => {
    axios
      .delete(`${server}/api/pictures/permanently/${id}`, { withCredentials: true })
      .then((res) => {
        const { data } = res
        resolve(data)
      })
      .catch((err) => {
        // console.log(err)
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

const restorePicture = (id) => {
  return new Promise((resolve, reject) => {
    axios
      .put(`${server}/api/pictures/restore/${id}`, {}, { withCredentials: true })
      .then((res) => {
        const { data } = res
        resolve(data)
      })
      .catch((err) => {
        // console.log(err);
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

export { createPicture, deletePicture, permanentlyPicture, restorePicture }
