"use client";

import { useState } from "react";
import { ThreeViewer } from "@/components/3d/three-viewer";
import { BedSimulator } from "@/components/3d/bed-simulator";
import { FileUpload } from "@/components/file-upload";
import PrinterSelector from "@/components/printer-selector";
import { ErrorBoundary } from "@/components/error-boundary";

export default function Home() {
  const [fileData, setFileData] = useState(null);
  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState('');
  const [modelDimensions, setModelDimensions] = useState(null);
  const [selectedPrinter, setSelectedPrinter] = useState(null);

  const handleFileLoad = ({ data, name, type }) => {
    console.log('handleFileLoad called with:', { name, type, dataLength: data?.length || data?.byteLength });
    setFileData(data);
    setFileName(name);
    setFileType(type);
    // Clear previous model data
    setModelDimensions(null);
    setSelectedPrinter(null);
  };

  const handleClearFile = () => {
    console.log('handleClearFile called');
    setFileData(null);
    setFileName('');
    setFileType('');
    setModelDimensions(null);
    setSelectedPrinter(null);
  };

  const handleDimensionsCalculated = (dimensions) => {
    console.log('Model dimensions calculated:', dimensions);
    setModelDimensions(dimensions);
  };

  const handlePrinterSelect = (printer) => {
    console.log('Printer selected:', printer);
    setSelectedPrinter(printer);
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold">3D Viewer Demo</h1>
            <p className="text-muted-foreground">
              {fileData
                ? `Viewing: ${fileName}`
                : 'Upload an STL or OBJ file to view, or interact with the default cube'
              }
            </p>
          </div>

          <FileUpload
            onFileLoad={handleFileLoad}
            currentFileName={fileName}
            onClearFile={handleClearFile}
          />

          <ErrorBoundary>
            <div className="space-y-6">
              {/* Original 3D Viewer */}
              <div>
                <h2 className="text-xl font-semibold mb-3">3D Model Viewer</h2>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <ThreeViewer
                      fileData={fileData}
                      fileName={fileName}
                      fileType={fileType}
                      onDimensionsCalculated={handleDimensionsCalculated}
                    />
                  </div>
                  <div className="lg:col-span-1">
                    {fileData && modelDimensions && (
                      <PrinterSelector
                        modelDimensions={modelDimensions}
                        selectedPrinter={selectedPrinter}
                        onPrinterSelect={handlePrinterSelect}
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Bed Simulator - only show when printer is selected */}
              {fileData && selectedPrinter && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-xl font-semibold">
                      Printer Bed Simulator - {selectedPrinter.name}
                    </h2>
                    <div className="text-sm text-gray-600">
                      Right-click + drag to pan • Mouse wheel to zoom • Left-click + drag to rotate
                    </div>
                  </div>
                  <BedSimulator
                    fileData={fileData}
                    fileName={fileName}
                    fileType={fileType}
                    printer={selectedPrinter}
                    onDimensionsCalculated={handleDimensionsCalculated}
                    modelDimensions={modelDimensions}
                  />
                </div>
              )}
            </div>
          </ErrorBoundary>

          <div className="text-center text-sm text-muted-foreground space-y-1">
            <p>Controls: Left click + drag to rotate • Right click + drag to pan • Scroll to zoom</p>
            <p>Supported formats: STL, OBJ • Built with Next.js, Three.js, React-Three-Fiber, and TailwindCSS</p>
          </div>
        </div>
      </main>
    </div>
  );
}