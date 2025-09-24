import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { useToast } from 'vue-toastification'
import { getReport, getReportStudentViews, getReportTeacherUploaded } from './reportApi'

const toast = useToast()

const useGetReport = (keys) => {
  const { isFetching, isLoading, error, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['reports', keys],
    queryFn: () => getReport(keys.value),
  })
  return { isError, isLoading, error, isSuccess, data, isFetching }
}
const useGetTeacherUploaded = (keys) => {
  const { isFetching, isLoading, error, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['reports-uploaded', keys],
    queryFn: () => getReportTeacherUploaded(keys?.value),
  })
  return { isError, isLoading, error, isSuccess, data, isFetching }
}

const useGetStudentViews = (keys) => {
  const { isFetching, isLoading, error, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['reports-views', keys],
    queryFn: () => getReportStudentViews(keys?.value),
  })
  return { isError, isLoading, error, isSuccess, data, isFetching }
}
export { useGetReport, useGetTeacherUploaded, useGetStudentViews }
