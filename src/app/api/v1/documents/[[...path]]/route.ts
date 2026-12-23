import { resourceRoute } from "@/lib/module-api";
const handle = resourceRoute("documents");
export { handle as GET, handle as POST };
