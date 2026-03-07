import { createApp } from "vue";
import "./assets/style/index.css";
import App from "./App.vue";
import router from "./assets/router";
import { createPinia } from "pinia";
import { Icon } from "@iconify/vue";

const app = createApp(App);

const pinia = createPinia();

app.use(pinia);
app.component("AppIcon", Icon);

app.use(router);
app.mount("#app");
