import { getCurrentUser } from "@/server/session";
import { listSaved } from "@/services/saved-service";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "signed-out" }, { status: 401 });
  return Response.json(await listSaved(user.id), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
