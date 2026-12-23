import { extendedRoute } from "@/lib/extended-api";
const handle = extendedRoute("accelerator");
export { handle as GET, handle as POST, handle as PATCH };
