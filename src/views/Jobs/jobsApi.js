import http from '@/utils/http'

const server = import.meta.env.VITE_API_URL

const createJob = (data) => {
  return new Promise((resolve, reject) => {
    http
      .post(`${server}/api/jobs`, data, {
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

const getJobs = (queryKey) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/jobs`, {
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

const getJob = (id) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/jobs/${id}`, { withCredentials: true })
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

const deleteJob = (id) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/jobs/${id}`, { withCredentials: true })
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

const deleteJobs = (data) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/jobs/`, {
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
const updateJob = (id, data) => {
  return new Promise((resolve, reject) => {
    http
      .patch(`${server}/api/jobs/${id}`, data, { withCredentials: true })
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

export { createJob, updateJob, deleteJob, getJob, getJobs, deleteJobs }
