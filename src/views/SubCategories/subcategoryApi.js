import http from '../../utils/http'
const server = import.meta.env.VITE_API_URL

const createSubCategory = (data) => {
  return new Promise((resolve, reject) => {
    http
      .post(`${server}/api/subcategory`, data, {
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

const getSubCategories = (queryKey = {}) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/subcategory`, {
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

const getSubCategory = (id) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/subcategory/${id}`, { withCredentials: true })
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

const deleteSubCategory = (id) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/subcategory/${id}`, { withCredentials: true })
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

const deleteSubCategories = (data) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/subcategory/`, {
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
const updateSubCategory = (id, data) => {
  return new Promise((resolve, reject) => {
    http
      .patch(`${server}/api/subcategory/${id}`, data, { withCredentials: true })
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
  createSubCategory,
  getSubCategories,
  getSubCategory,
  deleteSubCategory,
  updateSubCategory,
  deleteSubCategories,
}
