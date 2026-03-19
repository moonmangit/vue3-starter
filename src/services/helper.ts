import type axios from "axios"

export type ServiceContext = {
    api: ReturnType<typeof axios.create>
}