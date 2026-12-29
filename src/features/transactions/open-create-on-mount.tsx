"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useTransactionComposer } from "@/features/transactions/composer";

export function OpenCreateOnMount() {
  const { openCreate } = useTransactionComposer();
  const router = useRouter();

  useEffect(() => {
    openCreate();
    router.replace("/transaksi");
  }, [openCreate, router]);

  return null;
}
