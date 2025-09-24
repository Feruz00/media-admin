const teacherRoutes = [
  {
    name: 'teacher',
    path: '/teacher',
    component: () => import('./Page.vue'),
    meta: {
      auth: true,
      role: ['superadmin', 'admin'],
    },
  },

  {
    path: '/teachers/new',
    name: 'new-teacher',
    meta: {
      auth: true,
      role: ['superadmin'],
    },
    component: () => import('./Create.vue'),
  },
  {
    path: '/teachers/:id',
    name: 'update-teacher',
    component: () => import('./Update.vue'),
  },
]

export default teacherRoutes
