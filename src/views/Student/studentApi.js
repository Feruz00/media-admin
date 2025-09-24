import http from '@/utils/http'

const server = import.meta.env.VITE_API_URL

const createStudent = (data) => {
  return new Promise((resolve, reject) => {
    http
      .post(`${server}/api/student`, data, {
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

const getStudents = (queryKey) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/student`, {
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

const getStudent = (id) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/student/${id}`, { withCredentials: true })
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

const deleteStudent = (id) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/student/${id}`, { withCredentials: true })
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

const deleteStudents = (data) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/student/`, {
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
const updateStudent = (id, data) => {
  return new Promise((resolve, reject) => {
    http
      .patch(`${server}/api/student/${id}`, data, { withCredentials: true })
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

export { createStudent, updateStudent, getStudent, getStudents, deleteStudent, deleteStudents }
