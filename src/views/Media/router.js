const mediaRoutes = [
  {
    path: '/media',
    redirect: '/media/courses',
  },
  {
    path: '/media/courses',
    name: 'media-courses',
    component: () => import('./Courses/Page.vue'),
    meta: {
      auth: true,
      role: ['superadmin', 'admin'],
    },
  },

  {
    path: '/media/courses/new',
    name: 'new-media-courses',
    component: () => import('./Courses/Create.vue'),
    meta: {
      auth: true,
      role: ['superadmin', 'admin'],
    },
  },

  {
    path: '/media/courses/:id',
    name: 'update-media-courses',
    component: () => import('./Courses/Update.vue'),
    meta: {
      auth: true,
      role: ['superadmin', 'admin'],
    },
  },

  {
    path: '/media/category',
    name: 'media-category',
    component: () => import('./Categories/Page.vue'),
    meta: {
      auth: true,
      role: ['superadmin', 'admin'],
    },
  },

  {
    path: '/media/category/new',
    name: 'new-media-category',
    component: () => import('./Categories/Create.vue'),
    meta: {
      auth: true,
      role: ['superadmin', 'admin'],
    },
  },

  {
    path: '/media/category/:id',
    name: 'update-media-category',
    component: () => import('./Categories/Update.vue'),
    meta: {
      auth: true,
      role: ['superadmin', 'admin'],
    },
  },

  //shorts

  {
    path: '/media/short',
    name: 'media-short',
    component: () => import('./Shorts/Page.vue'),
    meta: {
      auth: true,
      role: ['superadmin', 'admin'],
    },
  },

  {
    path: '/media/short/new',
    name: 'new-media-short',
    component: () => import('./Shorts/Create.vue'),
    meta: {
      auth: true,
      role: ['superadmin', 'admin'],
    },
  },

  {
    path: '/media/short/:id',
    name: 'update-media-short',
    component: () => import('./Shorts/Update.vue'),
    meta: {
      auth: true,
      role: ['superadmin', 'admin'],
    },
  },
]

export default mediaRoutes
