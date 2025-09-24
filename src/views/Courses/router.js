const coursesRoutes = [
  {
    name: 'courses',
    path: '/courses',
    component: () => import('./Page.vue'),
    meta: {
      auth: true,
      role: ['superadmin', 'admin'],
    },
  },

  {
    name: 'new-course',
    path: '/courses/new',
    component: () => import('./Create.vue'),
    meta: {
      auth: true,
      role: ['superadmin'],
    },
  },
  {
    name: 'update-course',
    path: '/courses/:id',
    component: () => import('./Update.vue'),
    meta: {
      auth: true,
      role: ['superadmin'],
    },
  },
]
export default coursesRoutes
