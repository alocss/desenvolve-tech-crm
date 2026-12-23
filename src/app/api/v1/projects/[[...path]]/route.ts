import { resourceRoute } from "@/lib/module-api";
const handle = resourceRoute("projects");
export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };
