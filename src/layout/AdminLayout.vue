<template>
  <div class="flex h-screen min-h-screen select-none" v-if="!isLoggedOut">
    <!-- Sidebar -->
    <div
      :class="collapsed.collapsed ? 'w-0 overflow-hidden' : ' w-80'"
      class="bg-gray-800 text-white transition-all duration-300 overflow-y-auto"
    >
      <div class="flex items-center justify-center h-16">
        <div class="text-xl font-semibold" v-if="!collapsed.collapsed">Media portal</div>
      </div>
      <nav class="mt-2">
        <ul class="flex flex-col gap-1 text-sm overflow-y-auto" v-if="!collapsed.collapsed">
          <template v-for="item in items" :key="item.name">
            <li
              v-if="!item.children"
              :class="{ 'bg-gray-700': $route.name === item.name }"
              class="flex items-center p-2 pl-4 hover:bg-gray-700 transition cursor-pointer"
            >
              <router-link :to="{ name: item.name }" class="flex items-center w-full">
                <component :is="item.icon" class="text-white text-sm" />
                <span class="ml-4 flex flex-row gap-2 text-sm items-center">{{ item.label }}</span>
              </router-link>
            </li>

            <!-- Dropdown group -->
            <li v-else class="group">
              <div
                class="flex items-center justify-between p-2 pl-4 hover:bg-gray-700 transition cursor-pointer"
                @click="toggleExpand(item.name)"
              >
                <div class="flex items-center">
                  <component :is="item.icon" class="text-white text-sm" />
                  <span class="ml-4 text-sm">{{ item.label }}</span>
                </div>
                <svg
                  class="w-4 h-4 ml-2 transform transition-transform duration-300"
                  :class="{ 'rotate-180': expandedMenus.includes(item.name) }"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 9l-7 7-7-7"
                  ></path>
                </svg>
              </div>

              <transition name="slide-fade">
                <ul v-if="expandedMenus.includes(item.name)">
                  <li
                    v-for="sub in item.children"
                    :key="sub.name"
                    :class="{ 'bg-gray-700': $route.name === sub.name }"
                    class="hover:bg-gray-700 transition cursor-pointer pl-12"
                  >
                    <router-link :to="{ name: sub.name }" class="block p-2">
                      {{ sub.label }}
                    </router-link>
                  </li>
                </ul>
              </transition>
            </li>
          </template>
        </ul>
      </nav>
    </div>

    <!-- Main Layout -->
    <div class="flex-1 flex flex-col">
      <header
        class="bg-white shadow-md pl-4 pr-7 py-2 flex items-center justify-between border-b border-b-gray-200 box-border"
      >
        <MenuUnfoldOutlined
          v-if="collapsed.collapsed"
          @click.prevent="collapsed.toggleCollapse"
          class="text-gray-800 focus:outline-none cursor-pointer text-xl"
        />
        <MenuFoldOutlined
          v-else
          @click.prevent="collapsed.toggleCollapse"
          class="text-gray-800 focus:outline-none cursor-pointer text-xl"
        />

        <a-dropdown
          :trigger="['click']"
          :arrow="{ pointAtCenter: false }"
          v-model:open="dropdownVisible"
        >
          <div class="flex items-center gap-3 cursor-pointer">
            <a-avatar
              v-if="user?.image?.path"
              :src="getImageUrl(user.image.path)"
              class="transition-all duration-200"
            />
            <a-avatar
              v-else
              class="flex items-center justify-center bg-gradient-to-r from-blue-400 to-indigo-500 text-white transition-all duration-200"
            >
              <template #icon>
                <UserOutlined class="text-lg -translate-y-1" />
              </template>
            </a-avatar>
            <span class="text-sm font-semibold text-gray-800 truncate max-w-[150px]">
              {{ user?.username || 'Guest' }}
            </span>
          </div>

          <template #overlay>
            <a-menu
              class="bg-white rounded-xl shadow-xl border border-gray-100 w-72 py-2 transition-all duration-300"
            >
              <a-menu-item
                key="client"
                class="flex items-center px-4 py-3 hover:bg-gray-100 rounded-md transition-colors duration-150"
              >
                <UserSwitchOutlined class="text-lg text-blue-500 mr-3" />
                <a href="/" class="text-gray-800 hover:text-blue-600 font-medium"
                  >Ulanyjy tarapa geçmek</a
                >
              </a-menu-item>
              <a-menu-item
                key="logout"
                @click.prevent="logout"
                class="flex items-center px-4 py-3 hover:bg-gray-100 rounded-md transition-colors duration-150"
              >
                <PoweroffOutlined class="text-lg text-red-500 mr-3" />
                <span class="text-gray-800 hover:text-red-600 font-medium">Ulgamdan çykmak</span>
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </header>

      <main class="flex-1 p-4 bg-gray-100 overflow-y-auto">
        <router-view />
      </main>
    </div>
  </div>
  <VueQueryDevtools />
</template>

<script setup>
import { ref, watch, watchEffect, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import useAuthStore from '@/stores/auth'
import useCollapse from '@/stores/collapse'
import { useLogout } from '@/views/Login/useAuth'
import {
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  UserOutlined,
  LogoutOutlined,
  AppstoreOutlined,
  BankOutlined,
  AuditOutlined,
  ExperimentOutlined,
  PlaySquareOutlined,
  DeleteOutlined,
  BarChartOutlined,
  DoubleRightOutlined,
  HddOutlined,
  DashboardOutlined,
  SnippetsOutlined,
  TeamOutlined,
  SolutionOutlined,
  ToolOutlined,
  UserSwitchOutlined,
  WechatOutlined,
  PoweroffOutlined,
  SlackOutlined,
} from '@ant-design/icons-vue'
import { getImageUrl } from '@/utils/functions'

const { viewItem, user } = useAuthStore()
const collapsed = useCollapse()
const router = useRouter()
const isLoggedOut = ref(false)
const { signout } = useLogout()
const expandedMenus = ref([])

const toggleExpand = (name) => {
  if (expandedMenus.value.includes(name)) {
    expandedMenus.value = expandedMenus.value.filter((nm) => nm !== name)
  } else {
    expandedMenus.value.push(name)
  }
}

const menuItems = [
  {
    label: 'Baş sahypa',
    name: 'dashboard',
    roles: ['superadmin', 'admin'],
    icon: SlackOutlined,
  },
  { label: 'Bölümler', name: 'categories', roles: ['superadmin'], icon: HddOutlined },
  { label: 'Fakultetler', name: 'faculty', roles: ['superadmin', 'admin'], icon: AppstoreOutlined },
  {
    label: 'Kafedralar',
    name: 'department',
    roles: ['superadmin', 'admin'],
    icon: BankOutlined,
  },
  {
    label: 'Hünärler',
    name: 'jobs',
    roles: ['superadmin', 'admin'],
    icon: SolutionOutlined,
  },
  {
    label: 'Dersler',
    name: 'courses',
    roles: ['superadmin', 'admin'],
    icon: AuditOutlined,
  },
  {
    label: 'Ulanyjylar',
    name: 'users',
    roles: ['superadmin', 'admin'],
    icon: UserSwitchOutlined,
    children: [
      { label: 'Mugallymlar', name: 'teacher', roles: ['superadmin', 'admin'] },
      { label: 'Talyplar', name: 'student', roles: ['superadmin', 'admin'] },
      { label: 'Işgärler', name: 'worker', roles: ['superadmin'] },
    ],
  },
  {
    label: 'Medialar',
    name: 'media',
    roles: ['admin', 'superadmin'],
    icon: PlaySquareOutlined,
    children: [
      { label: 'Bölüm Wideolar', name: 'media-category', roles: ['superadmin'] },
      { label: 'Ders Wideolar', name: 'media-courses', roles: ['admin', 'superadmin'] },
      { label: 'Shortlar', name: 'media-short', roles: ['admin', 'superadmin'] },
    ],
  },
  {
    label: 'Hasabatlar',
    name: 'report',
    roles: ['superadmin', 'admin'],
    icon: BarChartOutlined,
    children: [
      {
        label: 'Mugallym boýunça hasabat',
        name: 'report-uploaded',
        roles: ['admin', 'superadmin'],
      },
      { label: 'Talyplar boýunça', name: 'report-viewed', roles: ['admin', 'superadmin'] },
    ],
  },
  { label: 'Gelen hatlar', name: 'feedback', roles: ['superadmin'], icon: WechatOutlined },
  { label: 'Bedre', name: 'archieve', roles: ['superadmin'], icon: DeleteOutlined },
]

const items = ref([])

const logout = () => {
  signout(
    {},
    {
      onSuccess: () => {
        window.location.href = '/login'
        return
      },
    },
  )
}

watch(
  () => user,
  (newUser) => {
    if (!newUser) isLoggedOut.value = true
  },
)

const reload = () => {
  items.value = []
  for (const menu of menuItems) {
    if (menu.children) {
      let newChildrens = []
      menu.children.forEach((subMenu) => {
        if (subMenu.roles.includes(user.role)) {
          newChildrens.push(subMenu)
        }
      })
      if (newChildrens.length) {
        items.value.push({
          ...menu,
          children: newChildrens,
        })
      }
    } else {
      if (menu.roles.includes(user.role)) {
        items.value.push(menu)
      }
    }
  }
}

onMounted(() => {
  reload()
})
</script>

<style scoped>
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.3s ease;
}
.slide-fade-enter-from,
.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
