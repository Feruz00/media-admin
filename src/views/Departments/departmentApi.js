import http from '@/utils/http'

const server = import.meta.env.VITE_API_URL

const createDepartment = (data) => {
  return new Promise((resolve, reject) => {
    http
      .post(`${server}/api/department`, data, {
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

const getDepartments = (queryKey) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/department`, {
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

const getDepartment = (id) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/department/${id}`, { withCredentials: true })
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

const deleteDepartment = (id) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/department/${id}`, { withCredentials: true })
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

const deleteDepartments = (data) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/department/`, {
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
const updateDepartment = (id, data) => {
  return new Promise((resolve, reject) => {
    http
      .patch(`${server}/api/department/${id}`, data, { withCredentials: true })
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
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getDepartment,
  getDepartments,
  deleteDepartments,
}
