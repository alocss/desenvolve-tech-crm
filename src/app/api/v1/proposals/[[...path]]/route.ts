import { extendedRoute } from "@/lib/extended-api";
const handle = extendedRoute("proposals");
export { handle as GET, handle as POST, handle as DELETE };
