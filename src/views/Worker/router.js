const workerRoutes = [
  {
    name: 'worker',
    path: '/worker',
    component: () => import('./Page.vue'),
    meta: {
      auth: true,
      role: ['superadmin'],
    },
  },
  {
    path: '/worker/new',
    name: 'new-worker',
    meta: {
      auth: true,
      role: ['superadmin'],
    },
    component: () => import('./Create.vue'),
  },
  {
    path: '/worker/:id',
    name: 'update-worker',
    component: () => import('./Update.vue'),
  },
]

export default workerRoutes
