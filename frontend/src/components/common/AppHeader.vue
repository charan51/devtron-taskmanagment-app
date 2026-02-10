<template>
  <header class="app-header">
    <div class="container">
      <div class="logo">test</div>
      <nav class="nav-menu">
        <router-link to="/">Home</router-link>
        <router-link to="/dashboard">Dashboard</router-link>
      </nav>
    </div>
  </header>
</template>

<script>
export default {
  name: 'AppHeader'
};
</script>
