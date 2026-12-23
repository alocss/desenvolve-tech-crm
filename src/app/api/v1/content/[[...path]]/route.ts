import { resourceRoute } from "@/lib/module-api";
const handle = resourceRoute("content");
export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };
