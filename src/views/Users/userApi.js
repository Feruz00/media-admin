import http from '@/utils/http'
import axios from 'axios'

const server = import.meta.env.VITE_API_URL

const createUser = (data) => {
  return new Promise((resolve, reject) => {
    axios
      .post(`${server}/api/users`, data, {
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

const getUsers = (queryKey) => {
  return new Promise((resolve, reject) => {
    axios
      .get(`${server}/api/users`, {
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

const getUser = (id) => {
  return new Promise((resolve, reject) => {
    axios
      .get(`${server}/api/users/${id}`, { withCredentials: true })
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

const deleteUser = (id) => {
  return new Promise((resolve, reject) => {
    axios
      .delete(`${server}/api/users/${id}`, { withCredentials: true })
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

const updateUser = (id, data) => {
  return new Promise((resolve, reject) => {
    axios
      .patch(`${server}/api/users/${id}`, data, { withCredentials: true })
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

const importExcelUser = (data) => {
  return new Promise((resolve, reject) => {
    axios
      .post(`${server}/api/users/import`, data, {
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
const getUserComments = (id, queryKey = {}) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/users/${id}/comments`, { withCredentials: true, params: queryKey })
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
const getUserViews = (id, queryKey) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/users/${id}/views`, { withCredentials: true, params: queryKey })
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
  createUser,
  updateUser,
  deleteUser,
  getUser,
  getUsers,
  importExcelUser,
  getUserViews,
  getUserComments,
}
