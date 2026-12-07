"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, Suspense } from "react";
import fetaLogo from "@/components/brand/feta-logo.png";
import type { Progress } from "./trophy-canvas";

// three.js only loads in the browser, and only once the stage is near the viewport.
const TrophyCanvas = dynamic(() => import("./trophy-canvas"), { ssr: false, loading: () => <Emblem /> });

/** Stand-in until the model loads, or when there's no trophy.glb (or it fails to load). */
function Emblem() {
  return (
    <div className="flex size-full items-center justify-center">
      <div className="relative flex aspect-square w-[min(70vw,26rem)] items-center justify-center bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--gold)_22%,transparent),transparent)]">
        <Image
          src={fetaLogo}
          alt=""
          sizes="(min-width: 1024px) 320px, 60vw"
          loading="eager"
          className="w-3/4 mix-blend-lighten [mask-composite:intersect] [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent),linear-gradient(transparent,#000_7%,#000_93%,transparent)]"
        />
      </div>
    </div>
  );
}

class ModelBoundary extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <Emblem /> : this.props.children;
  }
}

/** The pinned centrepiece: the 3D trophy when a model exists, else the Feta emblem. */
export function TrophyStage({ modelUrl, progress, still, load, active, hint }: { modelUrl: string | null; progress: Progress; still: boolean; load: boolean; active: boolean; hint?: string }) {
  if (!modelUrl || !load) return <Emblem />;
  return (
    <ModelBoundary>
      <Suspense fallback={<Emblem />}>
        <TrophyCanvas url={modelUrl} progress={progress} still={still} active={active} hint={hint} />
      </Suspense>
    </ModelBoundary>
  );
}
