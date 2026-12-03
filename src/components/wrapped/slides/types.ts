import type { ComponentType } from "react";

import type { WrappedData } from "@/lib/wrapped/types";

export type Surface = "cobalt" | "sun" | "ink" | "gum" | "tangerine" | "mint" | "lilac";

export interface SlideProps {
  data: WrappedData;
}

export interface SlideDefinition {
  id: string;
  /** Full-screen colour for this slide; see [data-surface] in globals.css. */
  surface: Surface;
  /** Auto-advance time. The final slide should set null to stay put. */
  durationMs: number | null;
  Component: ComponentType<SlideProps>;
  /** Leave a slide out when its data is unavailable rather than faking it. */
  isAvailable?: (data: WrappedData) => boolean;
}
