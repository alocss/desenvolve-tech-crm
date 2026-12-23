import { extendedRoute } from "@/lib/extended-api";
const handle = extendedRoute("prompts");
export { handle as GET, handle as PATCH };
