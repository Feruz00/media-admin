import axios from 'axios'

const server = import.meta.env.VITE_API_URL
const createFile = (data, onProgress) => {
  // console.log(server)
  return new Promise((resolve, reject) => {
    axios({
      method: 'POST',
      url: `${server}/api/videos`,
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

const deleteFile = (id) => {
  return new Promise((resolve, reject) => {
    axios
      .delete(`${server}/api/videos/${id}`, { withCredentials: true })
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

const permanentlyFile = (id) => {
  return new Promise((resolve, reject) => {
    axios
      .delete(`${server}/api/videos/permanently/${id}`, { withCredentials: true })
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

const restoreFile = (id) => {
  return new Promise((resolve, reject) => {
    axios
      .put(`${server}/api/videos/restore/${id}`, {}, { withCredentials: true })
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

export { createFile, deleteFile, permanentlyFile, restoreFile }
