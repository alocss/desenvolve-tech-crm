import { extendedRoute } from "@/lib/extended-api";
const handle = extendedRoute("contracts");
export { handle as GET, handle as POST, handle as PUT };
