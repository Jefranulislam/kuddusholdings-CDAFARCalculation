'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import PlotVisualizer from '@/components/PlotVisualizer';
import ResultsDashboard from '@/components/ResultsDashboard';

export default function Home() {
  const [plotSize, setPlotSize] = useState<number>(2.5);
  const [plotSizeUnit, setPlotSizeUnit] = useState<'katha' | 'sqft' | 'sqm'>('katha');
  const [roadWidth, setRoadWidth] = useState<number>(12);
  const [roadWidthUnit, setRoadWidthUnit] = useState<'m' | 'ft'>('m');
  const [zoneTypes, setZoneTypes] = useState<('residential' | 'commercial')[]>(['residential']);
  const [roadSurrender, setRoadSurrender] = useState<number>(0);
  const [isCornerPlot, setIsCornerPlot] = useState<boolean>(false);
  const [groundCoveragePercent, setGroundCoveragePercent] = useState<number>(55);
  const [isCustomGroundCoverage, setIsCustomGroundCoverage] = useState<boolean>(false);

  // Conversion functions
  const convertToSquareFeet = (size: number, unit: 'katha' | 'sqft' | 'sqm'): number => {
    switch (unit) {
      case 'katha':
        return size * 720; // 1 katha = 720 sq ft
      case 'sqm':
        return size * 10.764; // 1 sqm = 10.764 sq ft
      case 'sqft':
        return size;
      default:
        return size;
    }
  };

  const convertToKatha = (sqft: number): number => sqft / 720;
  const convertToSqm = (sqft: number): number => sqft / 10.764;

  const plotSizeSqft = convertToSquareFeet(plotSize, plotSizeUnit);
  const roadWidthMeters = roadWidthUnit === 'ft' ? roadWidth * 0.3048 : roadWidth;

  // Get setback rules based on plot size
  const getSetbackRules = () => {
    const katha = convertToKatha(plotSizeSqft);
    if (katha <= 2) return { front: 1.5, rear: 1.0, side: 0.8 };
    if (katha <= 3) return { front: 1.5, rear: 1.0, side: 1.0 };
    if (katha <= 4) return { front: 1.5, rear: 1.5, side: 1.0 };
    if (katha <= 5) return { front: 1.5, rear: 2.0, side: 1.25 };
    return { front: 1.5, rear: 2.0, side: 1.5 };
  };

  // Get default ground coverage based on zone type
  const getDefaultGroundCoverage = () => {
    if (zoneTypes.includes('commercial') && zoneTypes.includes('residential')) return 60; // Mixed
    if (zoneTypes.includes('commercial')) return 65; // Commercial
    return 55; // Residential
  };

  // Update ground coverage when zone changes
  const handleZoneTypeChange = (type: 'residential' | 'commercial', checked: boolean) => {
    let updatedZones = [...zoneTypes];
    if (checked) {
      updatedZones.push(type);
    } else {
      updatedZones = updatedZones.filter((z) => z !== type);
    }
    if (updatedZones.length === 0) updatedZones = ['residential'];
    setZoneTypes(updatedZones);

    // Reset ground coverage to default if not custom
    if (!isCustomGroundCoverage) {
      if (updatedZones.includes('commercial') && updatedZones.includes('residential')) {
        setGroundCoveragePercent(60);
      } else if (updatedZones.includes('commercial')) {
        setGroundCoveragePercent(65);
      } else {
        setGroundCoveragePercent(55);
      }
    }
  };

  // FAR Calculation Logic
  const calculateFAR = () => {
    // Plot-based FAR (simplified rules)
    let plotFAR = 2.5; // Default
    const katha = convertToKatha(plotSizeSqft);

    if (katha <= 2) plotFAR = 2.0;
    else if (katha <= 3) plotFAR = 2.5;
    else if (katha <= 4) plotFAR = 3.0;
    else if (katha <= 5) plotFAR = 3.5;
    else plotFAR = 4.0;

    // Road-based FAR
    let roadFAR = 4.0; // Default for wide roads
    if (roadWidthMeters < 6) roadFAR = 1.5;
    else if (roadWidthMeters < 9) roadFAR = 2.5;
    else if (roadWidthMeters < 12) roadFAR = 3.5;

    // Final FAR
    let finalFAR = Math.min(plotFAR, roadFAR);

    // Extra FAR for road surrender
    if (roadSurrender > 0) {
      const extraFAR = (roadSurrender / 0.3) * 0.05;
      finalFAR += Math.min(extraFAR, 0.2);
    }

    return {
      plotFAR,
      roadFAR,
      finalFAR: parseFloat(finalFAR.toFixed(3)),
    };
  };

  const farCalc = calculateFAR();
  const setbacks = getSetbackRules();

  // Calculate buildable area
  const buildableArea = plotSizeSqft * farCalc.finalFAR;

  // CORRECT FOOTPRINT CALCULATION: Based on setbacks, not just ground coverage %
  // Assume square plot for simplification (can be refined with actual width/depth)
  const plotDimension = Math.sqrt(plotSizeSqft);
  
  // Convert setback meters to feet
  const metersToFeet = 3.28084;
  const setbackFrontFt = setbacks.front * metersToFeet;
  const setbackRearFt = setbacks.rear * metersToFeet;
  const setbackSideFt = setbacks.side * metersToFeet;
  
  // Calculate buildable dimensions (after subtracting setbacks)
  const buildableWidthFt = plotDimension - (2 * setbackSideFt);
  const buildableDepthFt = plotDimension - (setbackFrontFt + setbackRearFt);
  
  // Real footprint from setback calculation
  const realFootprintSqft = Math.max(0, buildableWidthFt * buildableDepthFt);
  
  // Ground coverage is a LIMIT - use the minimum of real footprint vs allowed coverage
  const maxAllowedFootprintSqft = plotSizeSqft * (groundCoveragePercent / 100);
  const footprintSqft = Math.min(realFootprintSqft, maxAllowedFootprintSqft);
  
  const footprintDimension = Math.sqrt(footprintSqft);

  // FLOOR CALCULATION WITH REAL-WORLD CONSTRAINTS
  const FLOOR_EFFICIENCY = 0.7; // 70% usable space per floor
  const usableFloorAreaSqft = footprintSqft * FLOOR_EFFICIENCY;
  
  // Basic floor count from FAR with proper floor calculation
  let calculatedFloors = 0;
  if (usableFloorAreaSqft > 0) {
    calculatedFloors = Math.floor(buildableArea / usableFloorAreaSqft);
  }
  
  // Deduct 1 floor for ground parking
  let floorsWithParking = Math.max(1, calculatedFloors - 1);
  
  // Road width constraint on max floors
  let maxFloorsByRoad = Infinity;
  if (roadWidthMeters < 3) maxFloorsByRoad = 3;
  else if (roadWidthMeters < 6) maxFloorsByRoad = 6;
  else if (roadWidthMeters < 9) maxFloorsByRoad = 8;
  // else 9m+ allows unlimited floors
  
  // Final floor count is the minimum of parking-adjusted and road-constrained
  const approxFloors = Math.min(floorsWithParking, maxFloorsByRoad);

  // Validations
  const warnings: string[] = [];
  if (roadWidthMeters < 6) warnings.push('Road width less than 6m may restrict FAR');
  if (groundCoveragePercent > getDefaultGroundCoverage())
    warnings.push(`Ground coverage exceeds recommended ${getDefaultGroundCoverage()}%`);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">CDA FAR & Setback Calculator</h1>
          <p className="text-lg text-gray-600">Calculate FAR, setbacks, and ground coverage based on CDA 2008 rules</p>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Panel */}
          <Card className="p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Plot Information</h2>

            {/* Plot Size */}
            <div className="mb-6">
              <Label className="text-base font-semibold mb-2 block">Plot Size</Label>
              <p className="text-xs text-gray-500 mb-2">Enter value first, then select unit</p>
              <div className="space-y-2">
                <Input
                  type="number"
                  value={plotSize}
                  onChange={(e) => setPlotSize(parseFloat(e.target.value) || 0)}
                  placeholder="Enter size value"
                  className="w-full"
                  step="0.1"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => setPlotSizeUnit('katha')}
                    className={`flex-1 py-2 px-3 rounded font-medium transition ${
                      plotSizeUnit === 'katha'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Katha
                  </button>
                  <button
                    onClick={() => setPlotSizeUnit('sqft')}
                    className={`flex-1 py-2 px-3 rounded font-medium transition ${
                      plotSizeUnit === 'sqft'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Sq Ft
                  </button>
                  <button
                    onClick={() => setPlotSizeUnit('sqm')}
                    className={`flex-1 py-2 px-3 rounded font-medium transition ${
                      plotSizeUnit === 'sqm'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Sq M
                  </button>
                </div>
              </div>
              <div className="mt-3 p-3 bg-blue-50 rounded border border-blue-200">
                <p className="text-xs font-semibold text-blue-900">Conversion:</p>
                <p className="text-sm text-blue-800 mt-1">
                  {plotSize} {plotSizeUnit.toUpperCase()} = {plotSizeSqft.toFixed(2)} sq ft = {convertToSqm(plotSizeSqft).toFixed(2)} sq m
                </p>
              </div>
            </div>

            {/* Road Width */}
            <div className="mb-6">
              <Label className="text-base font-semibold mb-2 block">Road Width</Label>
              <div className="flex gap-3">
                <Input
                  type="number"
                  value={roadWidth}
                  onChange={(e) => setRoadWidth(parseFloat(e.target.value) || 0)}
                  placeholder="Enter width"
                  className="flex-1"
                  step="0.5"
                />
                <Select value={roadWidthUnit} onValueChange={(val: any) => setRoadWidthUnit(val)}>
                  <option value="m">Meters (m)</option>
                  <option value="ft">Feet (ft)</option>
                </Select>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {roadWidthMeters.toFixed(2)} m / {(roadWidthMeters * 3.28084).toFixed(2)} ft
              </p>
            </div>

            {/* Zone Type - Multi Select */}
            <div className="mb-6">
              <Label className="text-base font-semibold mb-3 block">Zone Type</Label>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Checkbox
                    id="residential"
                    checked={zoneTypes.includes('residential')}
                    onCheckedChange={(checked) =>
                      handleZoneTypeChange('residential', checked as boolean)
                    }
                  />
                  <Label htmlFor="residential" className="font-normal cursor-pointer">
                    Residential
                  </Label>
                </div>
                <div className="flex items-center gap-3">
                  <Checkbox
                    id="commercial"
                    checked={zoneTypes.includes('commercial')}
                    onCheckedChange={(checked) =>
                      handleZoneTypeChange('commercial', checked as boolean)
                    }
                  />
                  <Label htmlFor="commercial" className="font-normal cursor-pointer">
                    Commercial
                  </Label>
                </div>
              </div>
              {zoneTypes.includes('commercial') && zoneTypes.includes('residential') && (
                <Badge className="mt-3 bg-blue-200 text-blue-900">Mixed Use</Badge>
              )}
            </div>

            {/* Road Surrender / Land Surrender */}
            <div className="mb-6">
              <Label className="text-base font-semibold mb-2 block">
                Road Land Surrender (meters)
              </Label>
              <Input
                type="number"
                value={roadSurrender}
                onChange={(e) => setRoadSurrender(parseFloat(e.target.value) || 0)}
                placeholder="Enter land surrender amount"
                step="0.1"
                min="0"
              />
              <p className="text-xs text-gray-500 mt-1">
                Extra FAR: +{Math.min((roadSurrender / 0.3) * 0.05, 0.2).toFixed(3)} (max +0.2)
              </p>
            </div>

            {/* Corner Plot */}
            <div className="mb-6 flex items-center gap-3">
              <Checkbox
                id="cornerPlot"
                checked={isCornerPlot}
                onCheckedChange={(checked) => setIsCornerPlot(checked as boolean)}
              />
              <Label htmlFor="cornerPlot" className="font-normal cursor-pointer">
                Corner Plot
              </Label>
            </div>

            {/* Ground Coverage */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex justify-between items-center mb-3">
                <Label className="text-base font-semibold">Ground Coverage</Label>
                <div className="flex gap-2">
                  <Badge variant={isCustomGroundCoverage ? 'default' : 'secondary'}>
                    {groundCoveragePercent}%
                  </Badge>
                </div>
              </div>

              <Slider
                value={[groundCoveragePercent]}
                onValueChange={(val) => {
                  setGroundCoveragePercent(val[0]);
                  setIsCustomGroundCoverage(true);
                }}
                min={30}
                max={80}
                step={1}
                className="mb-3"
              />

              <div className="text-xs text-gray-600 space-y-1">
                <p>Default: {getDefaultGroundCoverage()}%</p>
                <p>Adjustable Range: 30% - 80%</p>
                {isCustomGroundCoverage && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setGroundCoveragePercent(getDefaultGroundCoverage());
                      setIsCustomGroundCoverage(false);
                    }}
                    className="mt-2"
                  >
                    Reset to Default
                  </Button>
                )}
              </div>
            </div>

            {/* Warnings */}
            {warnings.length > 0 && (
              <Alert className="bg-amber-50 border-amber-200">
                <AlertDescription className="text-amber-800">
                  {warnings.map((w, i) => (
                    <div key={i}>• {w}</div>
                  ))}
                </AlertDescription>
              </Alert>
            )}
          </Card>

          {/* Results Panel */}
          <ResultsDashboard
            farCalc={farCalc}
            setbacks={setbacks}
            plotSizeSqft={plotSizeSqft}
            buildableArea={buildableArea}
            footprintSqft={footprintSqft}
            approxFloors={approxFloors}
            groundCoveragePercent={groundCoveragePercent}
            roadWidthMeters={roadWidthMeters}
            zoneTypes={zoneTypes}
            warnings={warnings}
          />
        </div>

        {/* Visualization */}
        <div className="mt-8">
          <PlotVisualizer
            plotDimension={plotDimension}
            footprintDimension={footprintDimension}
            setbacks={setbacks}
          />
        </div>
      </div>
    </div>
  );
}
