import React from 'react';

interface ControlsProps {
  yearRange: [number, number];
  setYearRange: (range: [number, number]) => void;
  minYear: number;
  maxYear: number;
}

const Controls: React.FC<ControlsProps> = ({ yearRange, setYearRange, minYear, maxYear }) => {
  const [start, end] = yearRange;

  const handleStartChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Ensure start handle doesn't go past the end handle
    const newStart = Math.min(Number(e.target.value), end - 1);
    setYearRange([newStart, end]);
  };
  
  const handleEndChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Ensure end handle doesn't go past the start handle
    const newEnd = Math.max(Number(e.target.value), start + 1);
    setYearRange([start, newEnd]);
  };

  const range = maxYear - minYear;
  const rangePercentageStart = range > 0 ? ((start - minYear) / range) * 100 : 0;
  const rangePercentageEnd = range > 0 ? ((end - minYear) / range) * 100 : 100;

  return (
    <>
      {/* This style block enables pointer events only for the slider's thumb,
          allowing two sliders to be layered on top of each other. The top slider's
          track will be transparent to clicks, passing them to the slider below. */}
      <style>{`
        input[type=range]::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 20px;
            height: 20px;
            background: #22d3ee;
            border: 3px solid #161B22;
            border-radius: 50%;
            cursor: pointer;
            margin-top: -8px; /* Centers the thumb on the track */
        }
        input[type=range]::-moz-range-thumb {
            width: 16px;
            height: 16px;
            background: #22d3ee;
            border: 3px solid #161B22;
            border-radius: 50%;
            cursor: pointer;
        }

        .slider-thumb-only {
          pointer-events: none;
        }
        .slider-thumb-only::-webkit-slider-thumb {
          pointer-events: auto;
        }
        .slider-thumb-only::-moz-range-thumb {
          pointer-events: auto;
        }
        .slider-thumb-only::-ms-thumb {
          pointer-events: auto;
        }
      `}</style>
      <div className="mt-4">
         <div className="relative w-full">
          <div className="flex justify-between text-xs text-gray-400 mb-2">
              <span>{minYear}</span>
              <span>{maxYear}</span>
          </div>
          <div className="relative h-2">
              <div className="absolute w-full h-1 bg-neutral-700 rounded-full top-1/2 -translate-y-1/2"></div>
              <div 
                  className="absolute h-1 bg-cyan-500 rounded-full top-1/2 -translate-y-1/2"
                  style={{ left: `${rangePercentageStart}%`, right: `${100 - rangePercentageEnd}%` }}
              ></div>
               {/* Start year slider (bottom layer) */}
               <input
                  type="range"
                  min={minYear}
                  max={maxYear}
                  value={start}
                  onChange={handleStartChange}
                  className="absolute w-full h-2 appearance-none bg-transparent pointer-events-auto disabled:pointer-events-none"
                  style={{ zIndex: 3 }}
                  disabled={minYear >= maxYear -1}
              />
              {/* End year slider (top layer, only thumb is clickable) */}
              <input
                  type="range"
                  min={minYear}
                  max={maxYear}
                  value={end}
                  onChange={handleEndChange}
                  className="absolute w-full h-2 appearance-none bg-transparent slider-thumb-only disabled:pointer-events-none"
                  style={{ zIndex: 4 }}
                  disabled={minYear >= maxYear -1}
              />
          </div>
           <div className="text-center mt-4 font-bold text-lg text-white">
              {start} - {end}
          </div>
        </div>
      </div>
    </>
  );
};

export default Controls;