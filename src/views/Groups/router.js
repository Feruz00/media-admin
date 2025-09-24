const groupsRoutes = [
  {
    name: 'groups',
    path: '/groups',
    component: () => import('./Page.vue'),
    meta: {
      auth: true,
      role: ['admin'],
    },
  },
]
export default groupsRoutes
