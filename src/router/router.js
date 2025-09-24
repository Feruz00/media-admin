import { createRouter, createWebHistory } from 'vue-router'

import loginRoutes from '@/views/Login/router'
import groupsRoutes from '@/views/Groups/router'
import facultyRoutes from '@/views/Faculty/router'
import departmentRoutes from '@/views/Departments/router'
import useAuthStore from '@/stores/auth'
import jobsRoutes from '@/views/Jobs/router'
import usersRoutes from '@/views/Users/router'
import mediaRoutes from '@/views/Media/router'
import arhieveRoutes from '@/views/Arhieve/router'
import reportRoutes from '@/views/Report/router'
import categoriesRoutes from '@/views/Categories/router'
import subcategoriesRoutes from '@/views/SubCategories/router'
import dashboardRoutes from '@/views/Dashboard/router'
import teacherRoutes from '@/views/Teacher/router'
import studentRoutes from '@/views/Student/router'
import workerRoutes from '@/views/Worker/router'
import coursesRoutes from '@/views/Courses/router'
import feedbackRoutes from '@/views/Feedback/router'

const routes = [
  ...loginRoutes,

  {
    name: 'admin',
    path: '/',
    meta: {
      auth: true,
    },

    component: () => import('../layout/AdminLayout.vue'),
    children: [
      ...groupsRoutes,
      ...facultyRoutes,
      ...departmentRoutes,
      ...jobsRoutes,
      ...usersRoutes,
      ...mediaRoutes,
      ...arhieveRoutes,
      ...reportRoutes,
      ...categoriesRoutes,
      ...dashboardRoutes,
      ...subcategoriesRoutes,
      ...teacherRoutes,
      ...studentRoutes,
      ...workerRoutes,
      ...mediaRoutes,
      ...coursesRoutes,
      ...feedbackRoutes,

      {
        path: '/:pathMatch(.*)*',
        name: 'not-found',
        component: () => import('@/views/NotFound.vue'),
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory('/admin'),
  routes,
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  if (!authStore.user && !authStore.isLoading) {
    await authStore.fetchCurrentUser()
  }

  if (authStore.user?.role === 'user' && to.name !== 'login') {
    return next({ name: 'login' })
  }
  if (to.meta?.auth) {
    if (!authStore.isLoggedIn) {
      return next({ name: 'login' })
    }
    if (to.meta.role) {
      if (!to.meta.role.includes(authStore.user?.role)) {
        return next({ name: 'not-found' })
      }
    }
  }
  if (to.name === 'admin') return next({ name: 'dashboard' })

  return next()
})

export default router
