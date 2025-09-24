import http from '@/utils/http'

const server = import.meta.env.VITE_API_URL

const createWorker = (data) => {
  return new Promise((resolve, reject) => {
    http
      .post(`${server}/api/worker`, data, {
        withCredentials: true,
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

const getWorkers = (queryKey) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/worker`, {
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

const getWorker = (id) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/worker/${id}`, { withCredentials: true })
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

const deleteWorker = (id) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/worker/${id}`, { withCredentials: true })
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

const deleteWorkers = (data) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/worker/`, {
        data: {
          ids: data,
        },
        withCredentials: true,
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
const updateWorker = (id, data) => {
  return new Promise((resolve, reject) => {
    http
      .patch(`${server}/api/worker/${id}`, data, { withCredentials: true })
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

export { createWorker, updateWorker, getWorker, getWorkers, deleteWorker, deleteWorkers }
