import http from '@/utils/http'

const server = import.meta.env.VITE_API_URL

const createCourse = (data) => {
  return new Promise((resolve, reject) => {
    http
      .post(`${server}/api/courses`, data, {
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

const getCourses = (queryKey) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/courses`, {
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

const getCourse = (id) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/courses/${id}`, { withCredentials: true })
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

const deleteCourse = (id) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/courses/${id}`, { withCredentials: true })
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

const deleteCourses = (data) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/courses/`, {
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

const updateCourse = (id, data) => {
  return new Promise((resolve, reject) => {
    http
      .patch(`${server}/api/courses/${id}`, data, { withCredentials: true })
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

export { createCourse, updateCourse, deleteCourse, getCourse, getCourses, deleteCourses }
