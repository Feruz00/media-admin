const facultyRoutes = [
  {
    name: 'faculty',
    path: '/faculty',
    component: () => import('./Page.vue'),
    meta: {
      auth: true,
      role: ['superadmin', 'admin'],
    },
  },
  {
    name: 'new-faculty',
    path: '/faculty/new',
    component: () => import('./CreateFaculty.vue'),
    meta: {
      auth: true,
      role: ['superadmin'],
    },
  },
  {
    name: 'update-faculty',
    path: '/faculty/:id',
    component: () => import('./UpdateFaculty.vue'),
    meta: {
      auth: true,
      role: ['superadmin'],
    },
  },
]

export default facultyRoutes
