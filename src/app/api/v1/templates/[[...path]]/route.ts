import { resourceRoute } from "@/lib/module-api";
const handle = resourceRoute("templates");
export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };
