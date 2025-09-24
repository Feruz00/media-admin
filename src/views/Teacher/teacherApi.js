import http from '@/utils/http'

const server = import.meta.env.VITE_API_URL

const createTeacher = (data) => {
  return new Promise((resolve, reject) => {
    http
      .post(`${server}/api/teacher`, data, {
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

const getTeachers = (queryKey) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/teacher`, {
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

const getTeacher = (id) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/teacher/${id}`, { withCredentials: true })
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

const deleteTeacher = (id) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/teacher/${id}`, { withCredentials: true })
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

const deleteTeachers = (data) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/teacher/`, {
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
const updateTeacher = (id, data) => {
  return new Promise((resolve, reject) => {
    http
      .patch(`${server}/api/teacher/${id}`, data, { withCredentials: true })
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

export { createTeacher, updateTeacher, getTeacher, getTeachers, deleteTeacher, deleteTeachers }
