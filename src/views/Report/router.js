const reportRoutes = [
  {
    name: 'report',
    path: '/report',
    redirect: '/report/uploaded',
  },
  {
    name: 'report-uploaded',
    path: '/report/uploaded',
    component: () => import('./UplodedTeachers.vue'),
    meta: {
      auth: true,
      role: ['admin', 'superadmin'],
    },
  },
  {
    name: 'report-viewed',
    path: '/report/viewed',
    component: () => import('./ViewedStudents.vue'),
    meta: {
      auth: true,
      role: ['admin', 'superadmin'],
    },
  },
]
export default reportRoutes
