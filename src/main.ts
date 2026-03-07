import router from "./assets/router";
import App from "./App.vue";
import { Icon } from "@iconify/vue";
import { i18n } from "./assets/i18n";
import { createPinia } from "pinia";
import { createApp } from "vue";
import "./assets/style/index.css";

const app = createApp(App);

// Initialize Pinia and use it in the app
const pinia = createPinia();

app.component("AppIcon", Icon);

app.use(pinia);
app.use(i18n);
app.use(router);

app.mount("#app");
