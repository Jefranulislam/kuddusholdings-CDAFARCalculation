import { Card } from '@/components/ui/card';

interface SetbacksType {
  front: number;
  rear: number;
  side: number;
}

interface PlotVisualizerProps {
  plotDimension: number;
  footprintDimension: number;
  setbacks: SetbacksType;
}

export default function PlotVisualizer({
  plotDimension,
  footprintDimension,
  setbacks,
}: PlotVisualizerProps) {
  // Convert dimensions to pixels for visualization (scale down)
  const scale = 300 / Math.max(plotDimension, 100);
  const plotWidth = plotDimension * scale;
  const footprintWidth = footprintDimension * scale;

  // Calculate positions
  const sideMargin = setbacks.side * scale;
  const frontMargin = setbacks.front * scale;
  const footprintX = sideMargin;
  const footprintY = frontMargin;

  return (
    <Card className="p-8 shadow-lg bg-gradient-to-br from-gray-50 to-gray-100">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Plot Visualization (2D View)</h2>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* SVG Diagram */}
        <div className="flex-1 flex items-center justify-center">
          <svg
            width={Math.min(plotWidth + 60, 500)}
            height={Math.min(plotWidth + 60, 500)}
            className="border-2 border-gray-300 rounded-lg bg-white"
          >
            {/* Outer Plot (Land Boundary) */}
            <rect
              x="30"
              y="30"
              width={plotWidth}
              height={plotWidth}
              fill="#f0f9ff"
              stroke="#0ea5e9"
              strokeWidth="3"
            />

            {/* Buildable Area (Footprint) */}
            <rect
              x={30 + footprintX}
              y={30 + footprintY}
              width={footprintWidth}
              height={footprintWidth}
              fill="#86efac"
              stroke="#15803d"
              strokeWidth="2"
              opacity="0.7"
            />

            {/* Setback Zones - Shaded */}
            {/* Front Setback */}
            <rect
              x="30"
              y="30"
              width={plotWidth}
              height={frontMargin}
              fill="#fecaca"
              opacity="0.3"
            />

            {/* Side Setbacks */}
            <rect x="30" y="30" width={sideMargin} height={plotWidth} fill="#fecaca" opacity="0.3" />
            <rect
              x={30 + plotWidth - sideMargin}
              y="30"
              width={sideMargin}
              height={plotWidth}
              fill="#fecaca"
              opacity="0.3"
            />

            {/* Labels */}
            <text x="35" y="20" fontSize="12" fontWeight="bold" fill="#1f2937">
              PLOT VIEW (Top)
            </text>

            {/* Dimension lines and labels */}
            {/* Front Setback Label */}
            <text
              x={30 + plotWidth / 2 - 30}
              y={30 + frontMargin / 2 + 5}
              fontSize="11"
              fontWeight="bold"
              fill="#991b1b"
            >
              Front: {setbacks.front.toFixed(1)}m
            </text>

            {/* Side Setback Label */}
            <text x="35" y={30 + plotWidth / 2 + 5} fontSize="11" fontWeight="bold" fill="#991b1b">
              Side: {setbacks.side.toFixed(1)}m
            </text>

            {/* Buildable Area Label */}
            <text
              x={30 + footprintX + footprintWidth / 2 - 40}
              y={30 + footprintY + footprintWidth / 2 + 5}
              fontSize="12"
              fontWeight="bold"
              fill="#15803d"
            >
              BUILDABLE
            </text>

            {/* Legend */}
            <rect x="30" y={plotWidth + 45} width="12" height="12" fill="#f0f9ff" stroke="#0ea5e9" />
            <text x="50" y={plotWidth + 55} fontSize="11" fill="#1f2937">
              Plot Boundary
            </text>

            <rect x="200" y={plotWidth + 45} width="12" height="12" fill="#86efac" stroke="#15803d" />
            <text x="220" y={plotWidth + 55} fontSize="11" fill="#1f2937">
              Buildable Area
            </text>

            <rect x="350" y={plotWidth + 45} width="12" height="12" fill="#fecaca" opacity="0.5" />
            <text x="370" y={plotWidth + 55} fontSize="11" fill="#1f2937">
              Setback Zones
            </text>
          </svg>
        </div>

        {/* Details Panel */}
        <div className="flex-1 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Setback Details</h3>
            <div className="space-y-3">
              <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                <div className="font-semibold text-red-900 mb-1">Front Setback</div>
                <div className="text-2xl font-bold text-red-700">{setbacks.front.toFixed(1)} m</div>
                <div className="text-sm text-red-600 mt-2">Minimum distance from road</div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="font-semibold text-blue-900 mb-1">Rear Setback</div>
                <div className="text-2xl font-bold text-blue-700">{setbacks.rear.toFixed(1)} m</div>
                <div className="text-sm text-blue-600 mt-2">Minimum distance from rear boundary</div>
              </div>

              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="font-semibold text-green-900 mb-1">Side Setback (Each)</div>
                <div className="text-2xl font-bold text-green-700">{setbacks.side.toFixed(1)} m</div>
                <div className="text-sm text-green-600 mt-2">Minimum distance from side boundaries</div>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="text-sm text-gray-700 space-y-2">
              <p>
                <strong>Note:</strong> This visualization shows a 2D top-down view of your plot with
                setback zones marked in red.
              </p>
              <p>
                The <strong>green area</strong> represents the maximum buildable footprint based on
                your ground coverage percentage.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
