const categoriesRoutes = [
  {
    name: 'categories',
    path: '/categories',
    component: () => import('./Page.vue'),
    meta: {
      auth: true,
      role: ['superadmin'],
    },
  },
  {
    name: 'new-category',
    path: '/categories/new',
    component: () => import('./Create.vue'),
    meta: {
      auth: true,
      role: ['superadmin'],
    },
  },

  {
    name: 'update-category',
    path: '/categories/:id',
    component: () => import('./Update.vue'),
    meta: {
      auth: true,
      role: ['superadmin'],
    },
  },
]
export default categoriesRoutes
