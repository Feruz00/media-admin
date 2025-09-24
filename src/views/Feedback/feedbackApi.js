import http from '@/utils/http'

const server = import.meta.env.VITE_API_URL

const getFeedbacks = (queryKey) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/Feedback`, {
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

const getFeedback = (id) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/feedback/${id}`, { withCredentials: true })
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

const deleteFeedback = (id) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/feedback/${id}`, { withCredentials: true })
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

const deleteFeedbacks = (data) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`${server}/api/feedback/`, {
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

export { deleteFeedback, getFeedback, getFeedbacks, deleteFeedbacks }
