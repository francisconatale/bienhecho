"use client";

import React, { Suspense } from "react";
import { TrabajoDetail } from "../components/trabajo-detail";

interface TrabajoDetailContentProps {
  id: string;
}

export function TrabajoDetailContent({ id }: TrabajoDetailContentProps) {
  return (
    <Suspense fallback={null}>
      <TrabajoDetail id={id} />
    </Suspense>
  );
}
