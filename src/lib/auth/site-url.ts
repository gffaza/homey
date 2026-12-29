function stripTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

function asHttpUrl(value: string | undefined) {
  const trimmed = value?.trim();

  if (!trimmed) {
    return null;
  }

  try {
    const url = new URL(trimmed);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }

    return stripTrailingSlash(url.origin);
  } catch {
    return null;
  }
}

export function getSiteUrl() {
  const configured = asHttpUrl(process.env.NEXT_PUBLIC_SITE_URL);

  if (configured) {
    return configured;
  }

  const vercelHost = process.env.VERCEL_URL?.trim();

  if (vercelHost) {
    const vercelUrl = asHttpUrl(
      vercelHost.startsWith("http://") || vercelHost.startsWith("https://")
        ? vercelHost
        : `https://${vercelHost}`,
    );

    if (vercelUrl) {
      return vercelUrl;
    }
  }

  return "http://localhost:3000";
}
