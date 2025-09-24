import axios from 'axios'

const server = import.meta.env.VITE_API_URL
const createThumbnail = (data, onProgress) => {
  // console.log(server)
  return new Promise((resolve, reject) => {
    axios({
      method: 'POST',
      url: `${server}/api/thumbnails`,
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

const deleteThumbnail = (id) => {
  return new Promise((resolve, reject) => {
    axios
      .delete(`${server}/api/thumbnails/${id}`, { withCredentials: true })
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

const permanentlyThumbnail = (id) => {
  return new Promise((resolve, reject) => {
    axios
      .delete(`${server}/api/thumbnails/permanently/${id}`, { withCredentials: true })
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

const restoreThumbnail = (id) => {
  return new Promise((resolve, reject) => {
    axios
      .put(`${server}/api/thumbnails/restore/${id}`, {}, { withCredentials: true })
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

export { createThumbnail, deleteThumbnail, permanentlyThumbnail, restoreThumbnail }
