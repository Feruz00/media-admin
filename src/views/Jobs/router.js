const jobsRoutes = [
  {
    name: 'jobs',
    path: '/jobs',
    component: () => import('./Page.vue'),
    meta: {
      auth: true,
      role: ['superadmin', 'admin'],
    },
  },
  {
    name: 'new-jobs',
    path: '/jobs/new',
    component: () => import('./CreateJob.vue'),
    meta: {
      auth: true,
      role: ['superadmin'],
    },
  },
  {
    name: 'update-jobs',
    path: '/jobs/:id',
    component: () => import('./UpdateJob.vue'),
    meta: {
      auth: true,
      role: ['superadmin'],
    },
  },
]
export default jobsRoutes
