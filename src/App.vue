<template>
  <VApp>
    <VLayout>
      <SideBar v-if="user" />

      <VAppBar v-if="user">
        <VSpacer />

        <VMenu>
          <template #activator="{ props }">
            <VBtn v-bind="props" icon class="me-6">
              <VAvatar
                color="brown"
                size="large"
              >
                <span class="text-h5">{{ initials }}</span>
              </VAvatar>
            </VBtn>
          </template>

          <VList>
            <VListItem :title="user.email" />
            <VListItem title="Logout" :disabled="loggingOut" @click="signOut" />
          </VList>
        </VMenu>
      </VAppBar>

      <VMain style="background-color: #F1F5F0;">
        <RouterView />
      </VMain>

      <VSnackbar v-model="logoutFailed">
        Could not sign out. Please try again.
      </VSnackbar>

      <Toast />
    </VLayout>
  </VApp>
</template>

<script>
import Toast from "@/components/Toast.vue"
import SideBar from "@/components/SideBar.vue"
import { authState, logout } from '@/plugins/auth.js'

export default {
  components: {
    SideBar,
    Toast
  },

  data: () => ({
    loggingOut: false,
    logoutFailed: false
  }),

  computed: {
    user: () => authState.user,

    initials() {
      return [this.user?.firstName, this.user?.lastName].filter(Boolean).map(name => name[0].toUpperCase()).join('')
    }
  },

  methods: {
    async signOut() {
      this.loggingOut = true

      try {
        await logout()

        await this.$router.replace({ name: 'login' })
      } catch {
        this.logoutFailed = true
      } finally {
        this.loggingOut = false
      }
    }
  }
}
</script>
