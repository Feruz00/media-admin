import http from '@/utils/http'

const server = import.meta.env.VITE_API_URL

const createFaculty = (data) => {
  return new Promise((resolve, reject) => {
    http
      .post(`${server}/api/faculty`, data, {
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

const getFaculties = (queryKey) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/faculty`, {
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

const getFaculty = (id) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/faculty/${id}`, { withCredentials: true })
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

const deleteFaculty = (id) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/faculty/${id}`, { withCredentials: true })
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

const deleteFaculties = (data) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/faculty/`, {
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
const updateFaculty = (id, data) => {
  return new Promise((resolve, reject) => {
    http
      .patch(`${server}/api/faculty/${id}`, data, { withCredentials: true })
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

const importExcelFacultyInfo = (data) => {
  return new Promise((resolve, reject) => {
    http
      .post(`${server}/api/faculty/import`, data, {
        withCredentials: true,
        // headers: { 'Content-Type': 'multipart/form-data' },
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

const importExcelFacultyUsersInfo = (data) => {
  return new Promise((resolve, reject) => {
    http
      .post(`${server}/api/faculty/import/users`, data, {
        withCredentials: true,
        // headers: { 'Content-Type': 'multipart/form-data' },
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
export {
  createFaculty,
  updateFaculty,
  deleteFaculty,
  getFaculty,
  getFaculties,
  importExcelFacultyInfo,
  importExcelFacultyUsersInfo,
  deleteFaculties,
}
