import http from '@/utils/http'
import axios from 'axios'

const server = import.meta.env.VITE_API_URL

const getReport = (queryKey) => {
  return new Promise((resolve, reject) => {
    axios
      .get(`${server}/api/report`, {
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
const getReportTeacherUploaded = (queryKey) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/report/upload`, {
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

const getReportStudentViews = (queryKey) => {
  return new Promise((resolve, reject) => {
    http
      .get(`${server}/api/report/views`, {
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
export { getReport, getReportTeacherUploaded, getReportStudentViews }
