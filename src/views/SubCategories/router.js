const subcategoriesRoutes = [
  {
    name: 'subcategories',
    path: '/subcategories',
    component: () => import('./Page.vue'),
    meta: {
      auth: true,
      role: ['superadmin'],
    },
  },
  {
    name: 'new-subcategory',
    path: '/subcategories/new',
    component: () => import('./Create.vue'),
    meta: {
      auth: true,
      role: ['superadmin'],
    },
  },

  {
    name: 'update-subcategory',
    path: '/subcategories/:id',
    component: () => import('./Update.vue'),
    meta: {
      auth: true,
      role: ['superadmin'],
    },
  },
]
export default subcategoriesRoutes
