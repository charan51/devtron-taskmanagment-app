<template>
  <header class="app-header">
    <div class="container">
      <div class="logo">goa</div>
      <nav class="nav-menu">
        <router-link to="/">Home</router-link>
        <router-link to="/dashboard">Dashboard</router-link>
        <router-link v-if="isAuthenticated" to="/profile">Profile</router-link>
        <a v-if="isAuthenticated" @click="handleLogout" href="#">Logout</a>
        <router-link v-else to="/login">Login</router-link>
      </nav>
    </div>
  </header>
</template>

<script>
export default {
  name: 'AppHeader',
  data() {
    return {
      appName: 'goa',
    };
  },
  computed: {
    isAuthenticated() {
      return !!localStorage.getItem('token');
    },
  },
  methods: {
    handleLogout() {
      localStorage.removeItem('token');
      this.$router.push('/login');
    },
  },
};
</script>

<style scoped>
.app-header {
  background: #fff;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  padding: 1rem 0;
}
.container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 1rem;
}
.logo {
  font-size: 1.5rem;
  font-weight: bold;
}
.nav-menu {
  display: flex;
  gap: 1.5rem;
}
.nav-menu a {
  text-decoration: none;
  color: #666;
  cursor: pointer;
}
.nav-menu a:hover {
  color: #007bff;
}
</style>
