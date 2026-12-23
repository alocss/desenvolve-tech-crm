import { z } from "zod";
import { authorize, apiError, badJson, jsonBody } from "@/lib/api";
import { createLead } from "@/lib/services";

export async function POST(request: Request) {
  const denied = await authorize(request); if (denied) return denied;
  try {
    const inputs = z.array(z.unknown()).min(1).parse(await jsonBody(request));
    const created = [], errors = [];
    for (const [index, input] of inputs.entries()) {
      try { created.push({ index, lead: await createLead(input) }); }
      catch (error) {
        const response = apiError(error);
        errors.push({ index, status: response.status, ...await response.json() });
      }
    }
    return Response.json({ created, errors }, { status: errors.length ? 200 : 201 });
  } catch (error) { return badJson(error); }
}
