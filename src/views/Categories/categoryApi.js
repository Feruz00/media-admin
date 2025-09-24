import http from '../../utils/http'
const server = import.meta.env.VITE_API_URL

const createCategory = (data) => {
  return new Promise((resolve, reject) => {
    http
      .post(`${server}/api/category`, data, {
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

const getCategories = (queryKey = {}) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/category`, {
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

const getCategory = (id) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/category/${id}`, { withCredentials: true })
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

const deleteCategory = (id) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/category/${id}`, { withCredentials: true })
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

const deleteCategories = (data) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/category/`, {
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
        // console.log(err);
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}
const updateCategory = (id, data) => {
  return new Promise((resolve, reject) => {
    http
      .patch(`${server}/api/category/${id}`, data, { withCredentials: true })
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
  createCategory,
  getCategories,
  getCategory,
  deleteCategory,
  updateCategory,
  deleteCategories,
}
