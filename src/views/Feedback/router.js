const feedbackRoutes = [
  {
    name: 'feedback',
    path: '/feedback',
    component: () => import('./Page.vue'),
    meta: {
      auth: true,
      role: ['superadmin'],
    },
  },
]

export default feedbackRoutes
