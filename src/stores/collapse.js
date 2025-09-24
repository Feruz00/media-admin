import { defineStore } from 'pinia'
import { ref } from 'vue'

const useCollapse = defineStore('collapse', () => {
  const collapsed = ref(false)
  const showCollapse = () => {
    collapsed.value = true
  }
  const hideCollapse = () => {
    collapsed.value = false
  }
  const toggleCollapse = () => {
    collapsed.value = !collapsed.value
  }

  return {
    collapsed,
    showCollapse,
    hideCollapse,
    toggleCollapse,
  }
})

export default useCollapse
