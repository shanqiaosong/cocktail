<script setup>
// import HomePage from './components/HomePage.vue';
import {
  NConfigProvider,
  NGlobalStyle,
  NMessageProvider,
  NDialogProvider,
  darkTheme,
} from 'naive-ui';
import CocktailsList from "./components/CocktailsList.vue";
/**
 * js 文件下使用这个做类型提示
 * @type import('naive-ui').GlobalThemeOverrides
 */
const themeOverrides = {
  common: {
    baseColor: '#000000'
    // primaryColor: 'rgba(220,220,220,0.15)'
  },
  // ...
}

// ...
</script>

<template>
  <NConfigProvider
    :theme-overrides="themeOverrides"
    :theme="darkTheme"
  >
    <NMessageProvider>
      <NDialogProvider>
        <NGlobalStyle />
        <CocktailsList />
      </NDialogProvider>
    </NMessageProvider>
  </NConfigProvider>
</template>

<style scoped></style>
