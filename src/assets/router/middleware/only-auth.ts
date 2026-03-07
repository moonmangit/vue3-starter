import type { NavigationGuard } from "vue-router";
import { useUserStore } from "../../../stores/user";

export default (() => {
    const userStore = useUserStore()

    console.log("only auth middleware", userStore.$state.value)

}) as NavigationGuard;