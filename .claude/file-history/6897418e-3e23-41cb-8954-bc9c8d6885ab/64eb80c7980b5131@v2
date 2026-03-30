export function Slider({ value, onChange, min = 1, max = 30, step = 1, label, unit = 's' }) {
  const pct = ((value - min) / (max - min)) * 100

  return (
    <div className="space-y-2">
      {label && (
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-400">{label}</span>
          <span className="font-mono text-sm text-primary font-medium">
            {value}{unit}
          </span>
        </div>
      )}
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-2 appearance-none rounded-full cursor-pointer"
          style={{
            background: `linear-gradient(to right, #C8A97E 0%, #C8A97E ${pct}%, #2A2A2A ${pct}%, #2A2A2A 100%)`,
          }}
        />
      </div>
      <style>{`
        input[type='range']::-webkit-slider-thumb {
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #C8A97E;
          cursor: pointer;
          border: 2px solid #0A0A0A;
          box-shadow: 0 0 0 3px rgba(200,169,126,0.2);
        }
        input[type='range']::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #C8A97E;
          cursor: pointer;
          border: 2px solid #0A0A0A;
        }
      `}</style>
    </div>
  )
}
