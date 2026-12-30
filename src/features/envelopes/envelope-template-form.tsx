"use client";

import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  saveEnvelopeTemplateAction,
  type EnvelopeActionState,
} from "@/features/envelopes/actions";
import { bpsToPercent } from "@/lib/envelopes";
import { cn } from "@/lib/utils";

const initialState: EnvelopeActionState = { error: null, ok: false };

const PRESETS = [
  { label: "50/20/30", living: 50, wants: 20, future: 30 },
  { label: "50/30/20", living: 50, wants: 30, future: 20 },
  { label: "40/20/40", living: 40, wants: 20, future: 40 },
] as const;

export function EnvelopeTemplateForm({
  livingBps,
  wantsBps,
  futureBps,
}: {
  livingBps: number;
  wantsBps: number;
  futureBps: number;
}) {
  const [livingPercent, setLivingPercent] = useState(bpsToPercent(livingBps));
  const [wantsPercent, setWantsPercent] = useState(bpsToPercent(wantsBps));
  const [futurePercent, setFuturePercent] = useState(bpsToPercent(futureBps));
  const [state, action, pending] = useActionState(
    saveEnvelopeTemplateAction,
    initialState,
  );
  const total = livingPercent + wantsPercent + futurePercent;

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="livingPercent" value={String(livingPercent)} />
      <input type="hidden" name="wantsPercent" value={String(wantsPercent)} />
      <input type="hidden" name="futurePercent" value={String(futurePercent)} />

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Template cepat</p>
        <div className="grid grid-cols-3 gap-2">
          {PRESETS.map((preset) => {
            const selected =
              livingPercent === preset.living &&
              wantsPercent === preset.wants &&
              futurePercent === preset.future;

            return (
              <button
                key={preset.label}
                type="button"
                className={cn(
                  "min-h-11 rounded-xl border text-sm font-medium",
                  selected && "border-foreground",
                )}
                onClick={() => {
                  setLivingPercent(preset.living);
                  setWantsPercent(preset.wants);
                  setFuturePercent(preset.future);
                }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <PercentField
          id="living-percent"
          label="Kebutuhan"
          value={livingPercent}
          onChange={setLivingPercent}
        />
        <PercentField
          id="wants-percent"
          label="Keinginan"
          value={wantsPercent}
          onChange={setWantsPercent}
        />
        <PercentField
          id="future-percent"
          label="Masa depan"
          value={futurePercent}
          onChange={setFuturePercent}
        />
      </div>

      <p className="text-sm text-muted-foreground">Jumlah {total}%</p>
      {state.error ? (
        <p className="text-sm text-destructive" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.ok ? (
        <p className="text-sm text-muted-foreground">Template amplop tersimpan.</p>
      ) : null}
      <Button
        type="submit"
        className="min-h-11"
        disabled={pending || total !== 100}
      >
        {pending ? "Menyimpan..." : "Simpan template"}
      </Button>
    </form>
  );
}

function PercentField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        inputMode="numeric"
        className="h-11"
        value={String(value)}
        onChange={(event) => {
          const next = event.target.value.replace(/\D/g, "");
          const parsed = next === "" ? 0 : Number(next);
          onChange(Math.min(100, parsed));
        }}
      />
    </div>
  );
}
