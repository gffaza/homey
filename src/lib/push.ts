import { sendNotification, setVapidDetails, WebPushError } from "web-push";

type PushTarget = {
  endpoint: string;
  p256dh: string;
  auth: string;
};

function getVapidConfig() {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT ?? "mailto:homey@localhost";

  if (!publicKey || !privateKey) {
    throw new Error("Kunci VAPID belum diatur.");
  }

  return { publicKey, privateKey, subject };
}

export function configureWebPush() {
  const { publicKey, privateKey, subject } = getVapidConfig();
  setVapidDetails(subject, publicKey, privateKey);
}

export async function sendPushNotification(
  target: PushTarget,
  payload: { title: string; body: string; url: string },
) {
  try {
    await sendNotification(
      {
        endpoint: target.endpoint,
        keys: {
          p256dh: target.p256dh,
          auth: target.auth,
        },
      },
      JSON.stringify(payload),
    );
    return { ok: true as const, gone: false };
  } catch (error) {
    if (error instanceof WebPushError && (error.statusCode === 404 || error.statusCode === 410)) {
      return { ok: false as const, gone: true };
    }

    return { ok: false as const, gone: false };
  }
}
