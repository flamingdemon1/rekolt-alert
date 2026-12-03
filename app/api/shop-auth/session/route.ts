import { getCurrentShopUser } from "../../../backend/shop-auth/server-session";

export async function GET() {
  const user = await getCurrentShopUser();
  return Response.json(
    { user: user ? { username: user.username } : null },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}