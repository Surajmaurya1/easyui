import React from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';

const { WaveSlider } = DEMO_COMPONENTS;

export const WaveSliderShowcase: React.FC = () => {
  return (
    <div className="flex justify-center px-5 py-8 antialiased">
      <WaveSlider />
    </div>
  );
};

export default WaveSliderShowcase;
