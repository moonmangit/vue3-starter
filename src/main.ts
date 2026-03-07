import { createApp } from "vue";
import "./assets/style/index.css";
import App from "./App.vue";
import router from "./assets/router";
import { createPinia } from "pinia";

const app = createApp(App);

const pinia = createPinia();

app.use(pinia);

app.use(router);
app.mount("#app");
