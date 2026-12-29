import { afterEach, describe, expect, test } from "vitest";

import { getSiteUrl } from "@/lib/auth/site-url";

const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const originalVercelUrl = process.env.VERCEL_URL;

afterEach(() => {
  if (originalSiteUrl === undefined) {
    delete process.env.NEXT_PUBLIC_SITE_URL;
  } else {
    process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
  }

  if (originalVercelUrl === undefined) {
    delete process.env.VERCEL_URL;
  } else {
    process.env.VERCEL_URL = originalVercelUrl;
  }
});

describe("getSiteUrl", () => {
  test("memakai NEXT_PUBLIC_SITE_URL dan membuang garis miring di akhir", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://homey.example/";
    process.env.VERCEL_URL = "preview.vercel.app";

    expect(getSiteUrl()).toBe("https://homey.example");
  });

  test("mengabaikan nilai yang bukan http atau https", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "javascript:alert(1)";
    delete process.env.VERCEL_URL;

    expect(getSiteUrl()).toBe("http://localhost:3000");
  });

  test("memakai VERCEL_URL jika SITE_URL kosong", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    process.env.VERCEL_URL = "homey-preview.vercel.app";

    expect(getSiteUrl()).toBe("https://homey-preview.vercel.app");
  });
});
