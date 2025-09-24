import axios from 'axios'

const server = import.meta.env.VITE_API_URL

const login = (data) => {
  return new Promise((resolve, reject) => {
    axios
      .post(`${server}/api/auth/`, data, { withCredentials: true })
      .then((res) => {
        const { data } = res

        resolve(data)
      })
      .catch((err) => {
        // if (err.response?.data) {
        //   reject(err.response.data.errors[0].message)
        // }
        reject('Serwerde näsazlyk bar')
      })
  })
}

const logout = () => {
  return new Promise((resolve, reject) => {
    axios
      .get(`${server}/api/auth/logout`, { withCredentials: true })
      .then((res) => {
        const { data } = res

        resolve(data)
      })
      .catch((err) => {
        // // console.log(err);
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

const currentUser = () => {
  return new Promise((resolve, reject) => {
    axios
      .get(`${server}/api/auth`, { withCredentials: true })
      .then((res) => {
        const { data } = res
        resolve(data)
      })
      .catch((err) => {
        // console.log(err)
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

const update = (data) => {
  return new Promise((resolve, reject) => {
    axios
      .put(`${server}/api/auth/`, data, { withCredentials: true })
      .then((res) => {
        resolve()
      })
      .catch((err) => {
        // // console.log(err);
        // console.log(err)
        reject(err?.response?.data?.message || 'Serwerde näsazlyk bar')
      })
  })
}

export { logout, login, currentUser, update }
