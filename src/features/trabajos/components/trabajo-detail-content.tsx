"use client";

import React, { Suspense } from "react";
import { TrabajoDetail } from "../components/trabajo-detail";
import { TrabajoDetailSkeleton } from "./trabajo-detail-skeleton";

interface TrabajoDetailContentProps {
  id: string;
}

export function TrabajoDetailContent({ id }: TrabajoDetailContentProps) {
  return (
    <Suspense fallback={<TrabajoDetailSkeleton />}>
      <TrabajoDetail id={id} />
    </Suspense>
  );
}
