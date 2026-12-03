import {
  assertSameOrigin,
  createSessionCookie,
  loginShopUser,
  logShopAuthFailure,
  ShopAuthError,
} from "../../../backend/shop-auth/auth.service";

/** Verifies the stored derivation and returns a new HTTP-only session cookie. */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const payload = (await request.json()) as {
      username?: string;
      password?: string;
    };
    const session = await loginShopUser(
      String(payload.username ?? ""),
      String(payload.password ?? ""),
    );

    return Response.json(
      { user: { username: session.user.username } },
      {
        headers: {
          "set-cookie": createSessionCookie(
            session.token,
            session.expiresAt,
            request.url,
          ),
        },
      },
    );
  } catch (error) {
    logShopAuthFailure("login", error);
    const status = error instanceof ShopAuthError ? error.status : 503;
    const code =
      error instanceof ShopAuthError ? error.code : "auth_unavailable";
    return Response.json({ error: code }, { status });
  }
}
