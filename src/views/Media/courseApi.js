import http from '@/utils/http'

const server = import.meta.env.VITE_API_URL

const createMedia = (data) => {
  return new Promise((resolve, reject) => {
    http
      .post(`${server}/api/media`, data, {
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

const getMedia = (id) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/media/${id}`, { withCredentials: true })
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

const updateMedia = (id, data) => {
  return new Promise((resolve, reject) => {
    http
      .patch(`${server}/api/media/${id}`, data, { withCredentials: true })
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

const deleteMedia = (id) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/media/${id}`, { withCredentials: true })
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

const deleteMedias = (data) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/media/`, {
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

const getCourseMedias = (courseId, query = {}) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/media/courses/${courseId}`, {
        params: query,
        withCredentials: true,
      })
      .then((res) => resolve(res.data))
      .catch((err) => reject(err?.response?.data?.message || 'Serwerde näsazlyk bar'))
  })
}

const getAllCourseMedias = (query = {}) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/media/courses`, {
        params: query,
        withCredentials: true,
      })
      .then((res) => resolve(res.data))
      .catch((err) => reject(err?.response?.data?.message || 'Serwerde näsazlyk bar'))
  })
}

const getAllCategoryMedias = (query = {}) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/media/category`, {
        params: query,
        withCredentials: true,
      })
      .then((res) => resolve(res.data))
      .catch((err) => reject(err?.response?.data?.message || 'Serwerde näsazlyk bar'))
  })
}
const getCategoryMedias = (categoryId, query = {}) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/media/category/${categoryId}`, {
        params: query,
        withCredentials: true,
      })
      .then((res) => resolve(res.data))
      .catch((err) => reject(err?.response?.data?.message || 'Serwerde näsazlyk bar'))
  })
}
const getCategorySubCategoryMedias = (categoryId, subcategoryId, query = {}) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/media/category/${categoryId}/${subcategoryId}`, {
        params: query,
        withCredentials: true,
      })
      .then((res) => resolve(res.data))
      .catch((err) => reject(err?.response?.data?.message || 'Serwerde näsazlyk bar'))
  })
}

const getShorts = (query = {}) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/media/shorts-list`, {
        params: query,
        withCredentials: true,
      })
      .then((res) => resolve(res.data))
      .catch((err) => reject(err?.response?.data?.message || 'Serwerde näsazlyk bar'))
  })
}

export {
  getCourseMedias,
  getAllCourseMedias,
  createMedia,
  getMedia,
  updateMedia,
  deleteMedia,
  deleteMedias,
  getAllCategoryMedias,
  getCategoryMedias,
  getCategorySubCategoryMedias,
  getShorts,
}
