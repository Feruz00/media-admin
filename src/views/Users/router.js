const usersRoutes = [
  {
    name: 'users',
    path: '/users',
    component: () => import('./Page.vue'),
    meta: {
      auth: true,
      role: ['admin'],
    },
  },

  {
    name: 'new-user',
    path: '/users/new',
    component: () => import('./Create.vue'),
    meta: {
      auth: true,
      role: ['admin'],
    },
  },
  {
    name: 'update-user',
    path: '/users/:id',
    component: () => import('./Update.vue'),
    meta: {
      auth: true,
      role: ['admin'],
    },
  },
]
export default usersRoutes
