import { NextResponse, type NextRequest } from "next/server";

const ALLOWED_PATHS = ["/age-gate", "/legal", "/_next", "/favicon.ico", "/robots.txt", "/sitemap.xml"];
const botRegex =
  /googlebot|bingbot|yandex|duckduckbot|baiduspider|slurp|facebookexternalhit|twitterbot|linkedinbot|applebot|semrushbot|ahrefsbot/i;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (ALLOWED_PATHS.some((path) => pathname.startsWith(path))) {
    const response = NextResponse.next();
    applySecurityHeaders(response);
    return response;
  }

  const userAgent = request.headers.get("user-agent") ?? "";
  if (botRegex.test(userAgent)) {
    const response = NextResponse.next();
    applySecurityHeaders(response);
    return response;
  }

  const ageVerified = request.cookies.get("age_verified")?.value === "true";
  if (!ageVerified) {
    const url = request.nextUrl.clone();
    url.pathname = "/age-gate";
    return NextResponse.redirect(url);
  }

  const response = NextResponse.next();
  applySecurityHeaders(response);
  return response;
}

export const config = {
  matcher: ["/((?!api).*)"]
};

function applySecurityHeaders(response: NextResponse) {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' https: data:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' https:; font-src 'self' data:;"
  );
}
