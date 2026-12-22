import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';

const { Carousel } = DEMO_COMPONENTS;

const PLACES = [
  { name: 'Lofoten', note: 'Red cabins under sharp peaks', sky: 'from-sky-300 to-indigo-500', near: '#1e1b4b', far: '#4338ca' },
  { name: 'Atacama', note: 'The driest desert on Earth', sky: 'from-amber-200 to-orange-500', near: '#7c2d12', far: '#c2410c' },
  { name: 'Azores', note: 'Green craters in the Atlantic', sky: 'from-teal-200 to-emerald-500', near: '#064e3b', far: '#047857' },
  { name: 'Hokkaido', note: 'Powder snow and quiet towns', sky: 'from-slate-200 to-slate-400', near: '#334155', far: '#64748b' },
  { name: 'Wadi Rum', note: 'Sandstone at sunset', sky: 'from-rose-300 to-red-500', near: '#7f1d1d', far: '#b91c1c' },
];

export const meta = { id: 'carousel', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([Carousel.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
  return (
    <div key={demoKey} className="w-full max-w-2xl px-1 py-6 sm:px-4">
      <Carousel aria-label="Places to visit" loop autoplay={5000} slideClassName="basis-[85%] sm:basis-[60%]">
        {PLACES.map(({ name, note, sky, near, far }) => (
          <article key={name} className={`relative h-64 overflow-hidden rounded-2xl bg-gradient-to-b ${sky}`}>
            <svg aria-hidden viewBox="0 0 400 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-3/4 w-full">
              <path d="M0 110 70 50 130 95 210 20 290 100 340 65 400 105V200H0Z" fill={far} />
              <path d="M0 150 60 115 140 150 230 95 320 145 400 120V200H0Z" fill={near} />
            </svg>
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <h3 className="text-lg font-semibold text-white">{name}</h3>
              <p className="text-sm text-white/85">{note}</p>
            </div>
          </article>
        ))}
      </Carousel>
    </div>
  );
}
