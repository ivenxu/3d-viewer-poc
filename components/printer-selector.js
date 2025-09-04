import { useState } from 'react';
import printerSpecs from '../lib/printer-specs.json';

export default function PrinterSelector({ modelDimensions, onPrinterSelect, selectedPrinter }) {
  const [expanded, setExpanded] = useState(false);

  const checkFit = (printer, dimensions) => {
    if (!dimensions) return { fits: true };
    
    const fitsX = dimensions.x <= printer.x;
    const fitsY = dimensions.y <= printer.y;  
    const fitsZ = dimensions.z <= printer.z;
    
    const fits = fitsX && fitsY && fitsZ;
    
    return {
      fits,
      issues: {
        x: !fitsX ? `Width ${dimensions.x.toFixed(1)}mm exceeds ${printer.x}mm` : null,
        y: !fitsY ? `Depth ${dimensions.y.toFixed(1)}mm exceeds ${printer.y}mm` : null,
        z: !fitsZ ? `Height ${dimensions.z.toFixed(1)}mm exceeds ${printer.z}mm` : null
      }
    };
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-900">Printer Selection</h3>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          {expanded ? 'Hide' : 'Show'} Details
        </button>
      </div>
      
      <div className="space-y-2">
        {printerSpecs.map((printer, index) => {
          const fitResult = checkFit(printer, modelDimensions);
          const isSelected = selectedPrinter?.name === printer.name;
          
          return (
            <div key={index} className="relative">
              <button
                onClick={() => onPrinterSelect(printer)}
                className={`w-full text-left p-3 rounded-md border transition-colors ${
                  isSelected 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900">{printer.name}</div>
                    <div className="text-sm text-gray-500">
                      {printer.x} × {printer.y} × {printer.z} mm
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {modelDimensions && (
                      <div className={`px-2 py-1 rounded text-xs font-medium ${
                        fitResult.fits 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {fitResult.fits ? 'Fits' : 'Too Large'}
                      </div>
                    )}
                    
                    {isSelected && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    )}
                  </div>
                </div>
              </button>
              
              {/* Fit Issues Details */}
              {expanded && !fitResult.fits && modelDimensions && (
                <div className="mt-2 ml-3 p-2 bg-red-50 border-l-2 border-red-200 text-sm">
                  <div className="font-medium text-red-800 mb-1">Issues:</div>
                  <ul className="text-red-700 space-y-1">
                    {Object.entries(fitResult.issues).map(([axis, issue]) => 
                      issue && <li key={axis}>• {issue}</li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      {/* Model Dimensions Summary */}
      {modelDimensions && (
        <div className="mt-4 pt-3 border-t border-gray-200">
          <div className="text-sm text-gray-600">
            <div className="font-medium mb-1">Current Model Size:</div>
            <div>W: {modelDimensions.x.toFixed(1)}mm × D: {modelDimensions.y.toFixed(1)}mm × H: {modelDimensions.z.toFixed(1)}mm</div>
          </div>
        </div>
      )}
    </div>
  );
}
