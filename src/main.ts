import { createApp } from "vue";
import "./assets/style/index.css";
import App from "./App.vue";
import router from "./assets/router";

const app = createApp(App);

app.use(router);

app.mount("#app");
