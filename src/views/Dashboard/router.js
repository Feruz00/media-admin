const dashboardRoutes = [
  {
    name: 'dashboard',
    path: '/',
    component: () => import('./Page.vue'),
    meta: {
      auth: true,
      role: ['admin', 'superadmin'],
    },
  },
]
export default dashboardRoutes
