import { motion } from 'framer-motion';
import { CandlestickChart } from '../../../ui/CandlestickChart';
import type { ComponentPreviewProps } from '../types';

export default function CandlestickChartPreview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="flex min-h-52 w-full items-center justify-center overflow-hidden px-3 py-2 select-none">
      <motion.div
        animate={{ scale: isHovered ? 1.02 : 1 }}
        transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
        className="w-full max-w-[360px] origin-center"
      >
        <CandlestickChart
          symbol="NVDA"
          name="NVIDIA Corporation"
          exchange="NASDAQ"
          height={112}
          defaultTimeframe="3M"
          timeframes={[]}
          ariaLabel="NVIDIA candlestick chart preview"
        />
      </motion.div>
    </div>
  );
}
