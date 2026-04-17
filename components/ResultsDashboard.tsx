import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface SetbacksType {
  front: number;
  rear: number;
  side: number;
}

interface FARCalcType {
  plotFAR: number;
  roadFAR: number;
  finalFAR: number;
}

interface ResultsDashboardProps {
  farCalc: FARCalcType;
  setbacks: SetbacksType;
  plotSizeSqft: number;
  buildableArea: number;
  footprintSqft: number;
  approxFloors: number;
  groundCoveragePercent: number;
  roadWidthMeters: number;
  zoneTypes: ('residential' | 'commercial')[];
  warnings: string[];
}

export default function ResultsDashboard({
  farCalc,
  setbacks,
  plotSizeSqft,
  buildableArea,
  footprintSqft,
  approxFloors,
  groundCoveragePercent,
  roadWidthMeters,
  zoneTypes,
  warnings,
}: ResultsDashboardProps) {
  const complianceStatus = warnings.length === 0 ? 'Valid' : 'Warning';
  const statusColor = complianceStatus === 'Valid' ? 'bg-green-100 text-green-900' : 'bg-amber-100 text-amber-900';

  return (
    <div className="space-y-4">
      {/* FAR Card - Highlighted */}
      <Card className="p-8 bg-gradient-to-br from-blue-600 to-blue-800 text-white shadow-lg">
        <div className="text-sm font-semibold opacity-90 mb-2">FINAL FAR</div>
        <div className="text-5xl font-bold mb-4">{farCalc.finalFAR.toFixed(2)}</div>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <div className="opacity-75">Plot FAR</div>
            <div className="text-xl font-semibold">{farCalc.plotFAR.toFixed(2)}</div>
          </div>
          <div>
            <div className="opacity-75">Road FAR</div>
            <div className="text-xl font-semibold">{farCalc.roadFAR.toFixed(2)}</div>
          </div>
          <div>
            <div className="opacity-75">Buildable</div>
            <div className="text-xl font-semibold">{buildableArea.toFixed(0)} sq ft</div>
          </div>
        </div>
      </Card>

      {/* Setbacks Card */}
      <Card className="p-6 shadow-lg">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Setback Requirements (meters)</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-red-50 p-4 rounded-lg border border-red-200">
            <div className="text-xs font-semibold text-red-700 mb-1">FRONT</div>
            <div className="text-3xl font-bold text-red-900">{setbacks.front.toFixed(1)}</div>
            <div className="text-xs text-red-600 mt-2">meters from road</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="text-xs font-semibold text-green-700 mb-1">REAR</div>
            <div className="text-3xl font-bold text-green-900">{setbacks.rear.toFixed(1)}</div>
            <div className="text-xs text-green-600 mt-2">meters from back</div>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="text-xs font-semibold text-blue-700 mb-1">SIDE</div>
            <div className="text-3xl font-bold text-blue-900">{setbacks.side.toFixed(1)}</div>
            <div className="text-xs text-blue-600 mt-2">meters on each side</div>
          </div>
        </div>
      </Card>

      {/* Ground Coverage Card */}
      <Card className="p-6 shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Footprint & Floor Analysis</h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-700 font-semibold">Ground Coverage Rule:</span>
            <Badge className="text-lg px-3 py-1">{groundCoveragePercent}%</Badge>
          </div>
          
          <div className="bg-orange-50 p-3 rounded-lg border border-orange-200">
            <div className="text-sm text-gray-600 mb-1">Maximum by Ground Coverage %</div>
            <div className="text-lg font-semibold text-gray-900">{(plotSizeSqft * (groundCoveragePercent / 100)).toFixed(0)} sq ft</div>
            <div className="text-xs text-gray-500 mt-1">
              {plotSizeSqft.toFixed(0)} sq ft × {groundCoveragePercent}% = restricts footprint
            </div>
          </div>

          <div className="bg-purple-50 p-3 rounded-lg border border-purple-200">
            <div className="text-sm text-gray-600 mb-1">Buildable by Setback Limits</div>
            <div className="text-lg font-semibold text-gray-900">{footprintSqft.toFixed(0)} sq ft</div>
            <div className="text-xs text-gray-500 mt-1">
              Maximum after subtracting front, rear, and side setbacks
            </div>
          </div>

          <div className="bg-white p-3 rounded-lg border-2 border-green-300">
            <div className="text-sm text-gray-600 mb-1">ACTUAL FOOTPRINT (Limiting Factor)</div>
            <div className="text-2xl font-bold text-green-700">{footprintSqft.toFixed(0)} sq ft</div>
            <div className="text-xs text-green-600 mt-1">
              = MIN(coverage allowed, setback available)
            </div>
          </div>

          <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
            <div className="text-sm text-gray-600 mb-1">Usable Area per Floor (70% efficiency)</div>
            <div className="text-xl font-bold text-blue-900">{(footprintSqft * 0.7).toFixed(0)} sq ft</div>
            <div className="text-xs text-blue-700 mt-1">
              Accounts for lifts, stairs, columns, parking, shafts, etc.
            </div>
          </div>

          <div className="bg-green-50 p-3 rounded-lg border border-green-200">
            <div className="text-sm text-gray-600 mb-1">Realistic Floors Possible</div>
            <div className="text-3xl font-bold text-green-900">{approxFloors}</div>
            <div className="text-xs text-green-700 mt-1">
              Includes -1 for ground parking + road width constraints
            </div>
          </div>
        </div>
      </Card>

      {/* Summary Card */}
      <Card className="p-6 shadow-lg">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Project Summary</h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-600">Total Plot Area</span>
            <span className="font-semibold">{plotSizeSqft.toFixed(0)} sq ft</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-600">Total Buildable Area (FAR)</span>
            <span className="font-semibold">{buildableArea.toFixed(0)} sq ft</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-600">Actual Footprint (after setbacks)</span>
            <span className="font-semibold">{footprintSqft.toFixed(0)} sq ft</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-600">Usable per Floor (70% efficiency)</span>
            <span className="font-semibold">{(footprintSqft * 0.7).toFixed(0)} sq ft</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-600 font-semibold">Realistic Floors</span>
            <span className="font-bold text-lg text-green-600">{approxFloors}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-600">Road Width</span>
            <span className="font-semibold">{roadWidthMeters.toFixed(2)} m</span>
          </div>
          <div className="flex justify-between pb-2">
            <span className="text-gray-600">Zone Type</span>
            <span className="font-semibold">
              {zoneTypes.join(' + ').charAt(0).toUpperCase() + zoneTypes.join(' + ').slice(1)}
            </span>
          </div>
        </div>
      </Card>

      {/* Compliance Status */}
      <div className={`p-4 rounded-lg ${statusColor} border-2 border-current`}>
        <div className="flex items-center justify-between">
          <span className="font-bold text-lg">Compliance Status: {complianceStatus}</span>
          <Badge className={statusColor}>{warnings.length === 0 ? '✓' : '⚠'}</Badge>
        </div>
      </div>
    </div>
  );
}
