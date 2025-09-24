import { useQuery } from '@tanstack/vue-query'
import { getDashboard } from './dashboardApi'

const useDashboard = (keys) => {
  const { isFetching, isLoading, error, isError, isSuccess, data } = useQuery({
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
    queryKey: ['dashboard', keys],
    queryFn: () => getDashboard(keys.value),
  })
  return { isError, isLoading, error, isSuccess, data, isFetching }
}

export { useDashboard }
