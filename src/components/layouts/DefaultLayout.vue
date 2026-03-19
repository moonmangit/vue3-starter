<template>
  <div>
    <header>default layout header</header>
    <ul>
      <li>
        <RouterLink to="/">
          Home
        </RouterLink>
      </li>
      <li>
        <RouterLink to="/about">
          About
        </RouterLink>
      </li>
    </ul>
    <main>
      <slot />
      <footer>default layout footer</footer>
    </main>
  </div>
</template>

<script lang="ts" setup></script>

<style></style>
