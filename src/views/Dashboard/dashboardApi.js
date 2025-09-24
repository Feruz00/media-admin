import axios from 'axios'

const server = import.meta.env.VITE_API_URL

const getDashboard = (queryKey) => {
  return new Promise((resolve, reject) => {
    axios
      .get(`${server}/api/dashboard`, {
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
export { getDashboard }
