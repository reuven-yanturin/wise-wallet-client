import { createRouter, createWebHistory } from "vue-router"
import { authState, familyInvitationKey, finishGoogleLogin, restoreSession } from '@/plugins/auth.js'

const routes = [
  {
    name: 'family-invite',
    path: '/family/invite',
    component: () => import('@/pages/family/FamilyInvite.vue'),
  },
  {
    name: 'family',
    path: '/family',
    component: () => import('@/pages/family/Family.vue'),
  },
  {
    name: 'login',
    path: '/login',
    component: () => import('@/pages/auth/Login.vue'),
  },
  {
    name: 'google-callback',
    path: '/login/callback/:state',
    component: () => import('@/pages/auth/Login.vue'),
  },
  {
    name: "dashboard",
    path: "/",
    component: () => import("@/pages/dashboard/DashBoard.vue"),
  },
  {
    name: "categories",
    path: "/categories",
    component: () => import("@/pages/categories/Categories.vue"),
  },
  {
    name: "category-create",
    meta: { ownerOnly: true },
    path: "/categories/create",
    component: () => import("@/pages/categories/category/CategoryCreate.vue"),
  },
  {
    name: "category",
    path: "/categories/:categoryId",
    props: true,
    component: () => import("@/pages/categories/category/Category.vue"),
  },
  {
    name: "users",
    meta: { adminOnly: true },
    path: "/users",
    component: () => import("@/pages/users/Users.vue"),
  },
  {
    name: "user-create",
    meta: { adminOnly: true },
    path: "/users/create",
    component: () => import("@/pages/users/user/UserCreate.vue"),
  },
  {
    name: "user",
    meta: { adminOnly: true },
    path: "/users/:userId",
    props: true,
    component: () => import("@/pages/users/user/User.vue"),
  },
  {
    name: "accounts",
    path: "/accounts",
    component: () => import("@/pages/accounts/Accounts.vue"),
  },
  {
    name: "account-create",
    path: "/accounts/create",
    component: () => import("@/pages/accounts/account/AccountCreate.vue"),
  },
  {
    name: "account",
    path: "/accounts/:accountId",
    props: true,
    component: () => import("@/pages/accounts/account/Account.vue"),
  },

  {
    path: "/transactions",
    component: () => import("@/pages/transactions/TransactionsRoot.vue"),
    children: [
      {
        name: "transactions",
        path: "",
        component: () => import("@/pages/transactions/Transactions.vue"),
      },
      {
        name: "transactions-recurring",
        path: "recurring",
        component: () => import("@/pages/transactions/TransactionsRecurring.vue"),
      }
    ]
  },
  {
    name: "transaction-create",
    path: "/transactions/create",
    component: () => import("@/pages/transactions/transaction/TransactionCreate.vue"),
  },
  {
    name: "transaction",
    path: "/transactions/:transactionId",
    props: true,
    component: () => import("@/pages/transactions/transaction/Transaction.vue"),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// // Workaround for https://github.com/vitejs/vite/issues/11804
// router.onError((err, to) => {
//   if (err?.message?.includes?.('Failed to fetch dynamically imported module')) {
//     if (!localStorage.getItem('vuetify:dynamic-reload')) {
//       console.log('Reloading page to fix dynamic import error')
//       localStorage.setItem('vuetify:dynamic-reload', 'true')
//       location.assign(to.fullPath)
//     } else {
//       console.error('Dynamic import error, reloading page did not fix it', err)
//     }
//   } else {
//     console.error(err)
//   }
// })

// router.isReady().then(() => {
//   localStorage.removeItem('vuetify:dynamic-reload')
// })

router.beforeEach(async to => {
  if (to.name === 'family-invite' && to.hash) {
    const token = to.hash.slice(1)
    if (/^[A-Za-z0-9_-]{43}$/.test(token)) sessionStorage.setItem(familyInvitationKey, token)
    else sessionStorage.removeItem(familyInvitationKey)
    return { name: 'family-invite', replace: true }
  }
  if (to.name === 'google-callback') {
    const error = await finishGoogleLogin(to.params.state, to.query.code)
    return error
      ? { name: 'login', query: { error }, replace: true }
      : { name: sessionStorage.getItem(familyInvitationKey) ? 'family-invite' : 'dashboard', replace: true }
  }
  if (to.name === 'login') return authState.user ? { name: 'dashboard' } : true

  let user
  try {
    user = authState.user || await restoreSession()
  } catch {
    return { name: 'login', query: { error: 'unavailable' } }
  }
  if (!user) return { name: 'login' }
  if (!user.family && !['family', 'family-invite'].includes(to.name) && !to.meta.adminOnly) {
    return { name: 'family' }
  }
  if (to.meta.ownerOnly && user.family?.role !== 'owner') return { name: 'categories' }
  if (to.meta.adminOnly && !user.isAdmin) return { name: 'dashboard' }
})

export default router
