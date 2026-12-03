import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { DensityLens } = DEMO_COMPONENTS;

export const meta = { id: 'density-lens', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([DensityLens.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  void props;
return (
        <div className="py-4 sm:py-6 w-full max-w-xl mx-auto overflow-hidden">
          <DensityLens lensSize={140} zoomScale={2}>
            <div className="p-4 sm:p-6 md:p-8 rounded-2xl bg-surface border border-border space-y-3 sm:space-y-4 shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-border pb-2.5">
                <h4 className="text-xs font-semibold text-text-primary font-mono leading-tight">
                  Microservice Cluster Topology
                </h4>
                <span className="text-[10px] font-mono text-emerald-400 shrink-0">
                  STATUS: HEALTHY
                </span>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed break-words">
                Hover your cursor across this surface to inspect sub-pixel details, high-density telemetry data, and underlying node architecture without expanding layout.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center text-[10px] font-mono text-text-subtle">
                <div className="p-2 rounded bg-surface-raised border border-border truncate text-text-secondary" title="NODE_US_EAST_1">
                  NODE_US_EAST_1
                </div>
                <div className="p-2 rounded bg-surface-raised border border-border truncate text-text-secondary" title="NODE_EU_CENTRAL">
                  NODE_EU_CENTRAL
                </div>
                <div className="p-2 rounded bg-surface-raised border border-border truncate text-text-secondary" title="NODE_AP_SOUTH">
                  NODE_AP_SOUTH
                </div>
              </div>
            </div>
          </DensityLens>
        </div>
      );
}
