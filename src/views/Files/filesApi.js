import axios from 'axios'
import http from '../../utils/http'
const server = import.meta.env.VITE_API_URL
const createFile = (data, onProgress) => {
  // console.log(server)
  return new Promise((resolve, reject) => {
    axios({
      method: 'POST',
      url: `${server}/api/upload`,
      onUploadProgress: (progressEvent) => {
        // let { loaded, total } = progressEvent
        // console.log((loaded / total) * 100)
        const percent = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total,
        )
        // console.log(percent)
        if (onProgress) {
          onProgress(percent)
        }
      },
      withCredentials: true,
      // headers: {
      //   'Content-Type': 'multipart/form-data',
      // },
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

const uploadFiles = (data, onProgress) => {
  return new Promise((resolve, reject) => {
    http
      .post(`${server}/api/upload/multi`, data, {
        withCredentials: true,
        onUploadProgress: (progressEvent) => {
          const percent = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total,
          )
          if (onProgress) {
            onProgress(percent)
          }
        },
      })
      .then((res) => {
        const { data } = res
        resolve(data)
      })
      .catch((err) => {
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

const getFiles = () => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/upload`, { withCredentials: true })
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

const getFile = (id) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/upload/${id}`, { withCredentials: true })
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

const deleteFile = (id) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/upload/${id}`, { withCredentials: true })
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
    http
      .delete(`${server}/api/upload/permanently/${id}`, {
        withCredentials: true,
      })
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
    http
      .put(`${server}/api/upload/restore/${id}`, {}, { withCredentials: true })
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

export {
  createFile,
  deleteFile,
  getFile,
  getFiles,
  uploadFiles,
  permanentlyFile,
  restoreFile,
}
