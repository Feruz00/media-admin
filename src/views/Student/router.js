const studentRoutes = [
  {
    name: 'student',
    path: '/student',
    component: () => import('./Page.vue'),
    meta: {
      auth: true,
      role: ['superadmin', 'admin'],
    },
  },
  {
    path: '/student/new',
    name: 'new-student',
    meta: {
      auth: true,
      role: ['superadmin'],
    },
    component: () => import('./Create.vue'),
  },
  {
    path: '/student/:id',
    name: 'update-student',
    component: () => import('./Update.vue'),
  },
]

export default studentRoutes
