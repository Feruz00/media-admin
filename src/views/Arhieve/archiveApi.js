import axios from 'axios'

const server = import.meta.env.VITE_API_URL

const restoreArchive = (data) => {
  return new Promise((resolve, reject) => {
    axios
      .post(`${server}/api/archive/restore`, data, {
        withCredentials: true,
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
const removeArchive = (data) => {
  return new Promise((resolve, reject) => {
    axios
      .post(`${server}/api/archive/remove`, data, {
        withCredentials: true,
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
const getArchives = (queryKey) => {
  return new Promise((resolve, reject) => {
    axios
      .get(`${server}/api/archive`, {
        params: queryKey,
        withCredentials: true,
      })
      .then((res) => {
        const { data } = res
        // console.log('geldim', data.data)
        resolve(data)
      })
      .catch((err) => {
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}
export { getArchives, removeArchive, restoreArchive }
