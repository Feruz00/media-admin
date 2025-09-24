const departmentRoutes = [
  {
    name: 'department',
    path: '/department',
    component: () => import('./Page.vue'),
    meta: {
      auth: true,
      role: ['superadmin', 'admin'],
    },
  },
  {
    name: 'new-department',
    path: '/department/new',
    component: () => import('./CreateDepartment.vue'),
    meta: {
      auth: true,
      role: ['superadmin'],
    },
  },
  {
    name: 'update-department',
    path: '/department/:id',
    component: () => import('./UpdateDepartment.vue'),
    meta: {
      auth: true,
      role: ['superadmin'],
    },
  },
]

export default departmentRoutes
