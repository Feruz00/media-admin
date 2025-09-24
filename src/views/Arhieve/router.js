const arhieveRoutes = [
  {
    name: 'archieve',
    path: '/archieve',
    component: () => import('./Page.vue'),
    meta: {
      auth: true,
      role: ['superadmin'],
    },
  },
]
export default arhieveRoutes
