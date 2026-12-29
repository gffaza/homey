"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import {
  deletePushSubscriptionAction,
  savePushSubscriptionAction,
} from "@/features/push/actions";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }

  return outputArray;
}

function subscribeToPushSupport() {
  return () => {};
}

function getPushSupport() {
  return "serviceWorker" in navigator && "PushManager" in window;
}

function getServerPushSupport() {
  return false;
}

export function PushManager() {
  const supported = useSyncExternalStore(
    subscribeToPushSupport,
    getPushSupport,
    getServerPushSupport,
  );
  const [subscribed, setSubscribed] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

  useEffect(() => {
    if (!supported) {
      return;
    }

    void navigator.serviceWorker.ready.then(async (registration) => {
      const current = await registration.pushManager.getSubscription();
      setSubscribed(Boolean(current));
    });
  }, [supported]);

  async function enableNotifications() {
    if (!publicKey) {
      setMessage("Kunci notifikasi belum diatur di server.");
      return;
    }

    setPending(true);
    setMessage(null);

    try {
      const permission = await Notification.requestPermission();

      if (permission !== "granted") {
        setMessage("Izin notifikasi ditolak. Aktifkan lewat pengaturan browser.");
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });
      const result = await savePushSubscriptionAction(
        JSON.parse(JSON.stringify(subscription)),
      );

      if (!result.ok) {
        setMessage(result.error);
        return;
      }

      setSubscribed(true);
      setMessage("Notifikasi aktif. Ringkasan pagi akan dikirim jam 07.00 WIB.");
    } catch {
      setMessage("Tidak bisa mengaktifkan notifikasi. Coba lagi.");
    } finally {
      setPending(false);
    }
  }

  async function disableNotifications() {
    setPending(true);
    setMessage(null);

    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();

      if (subscription) {
        await deletePushSubscriptionAction(subscription.endpoint);
        await subscription.unsubscribe();
      }

      setSubscribed(false);
      setMessage("Notifikasi dimatikan.");
    } catch {
      setMessage("Tidak bisa mematikan notifikasi. Coba lagi.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-base font-semibold">Notifikasi</h2>
      <p className="text-sm text-muted-foreground">
        Terima ringkasan tagihan dan reminder setiap pagi. Di iPhone, pasang
        Homey ke layar utama dulu.
      </p>
      {!supported ? (
        <p className="text-sm text-muted-foreground">
          Browser ini belum mendukung notifikasi web.
        </p>
      ) : subscribed ? (
        <Button
          type="button"
          variant="outline"
          className="min-h-11 w-full"
          disabled={pending}
          onClick={() => void disableNotifications()}
        >
          {pending ? "Memproses..." : "Matikan notifikasi"}
        </Button>
      ) : (
        <Button
          type="button"
          className="min-h-11 w-full"
          disabled={pending}
          onClick={() => void enableNotifications()}
        >
          {pending ? "Mengaktifkan..." : "Aktifkan notifikasi"}
        </Button>
      )}
      {message ? (
        <p className="text-sm text-muted-foreground" role="status">
          {message}
        </p>
      ) : null}
    </section>
  );
}
