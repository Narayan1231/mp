
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { AnalysisResult } from './components/AnalysisResult';
import { Spinner } from './components/Spinner';
import { AlertIcon } from './components/icons/AlertIcon';
import { validateXrayImage, analyzeFracture } from './services/geminiService';
import type { ValidationResponse, FractureAnalysisResponse } from './types';
import { AnalysisStep } from './types';

export default function App(): React.ReactElement {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [analysisStep, setAnalysisStep] = useState<AnalysisStep>(AnalysisStep.Idle);
  const [analysisResult, setAnalysisResult] = useState<FractureAnalysisResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resetState = useCallback(() => {
    setImageFile(null);
    if (imageUrl) {
      URL.revokeObjectURL(imageUrl);
    }
    setImageUrl(null);
    setAnalysisStep(AnalysisStep.Idle);
    setAnalysisResult(null);
    setErrorMessage(null);
  }, [imageUrl]);

  const handleImageUpload = useCallback(async (file: File) => {
    resetState();
    setImageFile(file);
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setAnalysisStep(AnalysisStep.Validating);

    try {
      const validationRes: ValidationResponse = await validateXrayImage(file);
      if (!validationRes.is_xray) {
        setErrorMessage(validationRes.reason || 'The uploaded image is not a valid medical X-ray of a bone.');
        setAnalysisStep(AnalysisStep.Error);
        return;
      }

      setAnalysisStep(AnalysisStep.Analyzing);
      const fractureRes: FractureAnalysisResponse = await analyzeFracture(file);
      setAnalysisResult(fractureRes);
      setAnalysisStep(AnalysisStep.Complete);

    } catch (error) {
      console.error(error);
      const message = error instanceof Error ? error.message : 'An unknown error occurred during analysis.';
      setErrorMessage(`Analysis failed: ${message}`);
      setAnalysisStep(AnalysisStep.Error);
    }
  }, [resetState]);

  const getStatusMessage = (): string => {
    switch (analysisStep) {
      case AnalysisStep.Validating:
        return 'Step 1/2: Validating X-Ray image...';
      case AnalysisStep.Analyzing:
        return 'Step 2/2: Image validated. Analyzing for fractures...';
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col items-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900">X-Ray Fracture Detector</h1>
          <p className="mt-2 text-lg text-slate-600">Upload an X-ray to have it analyzed by AI for potential bone fractures.</p>
          <p className="mt-1 text-sm text-red-600 font-semibold">Disclaimer: This tool is for informational purposes only and is not a substitute for professional medical advice.</p>
        </header>

        <main className="bg-white rounded-xl shadow-lg p-6 md:p-8">
          {!imageFile && (
            <ImageUploader onImageUpload={handleImageUpload} />
          )}

          {imageFile && (
            <div className="flex flex-col items-center">
              <div className="w-full max-w-md mb-6">
                <img src={imageUrl!} alt="Uploaded X-Ray" className="rounded-lg shadow-md w-full object-contain" />
              </div>

              {(analysisStep === AnalysisStep.Validating || analysisStep === AnalysisStep.Analyzing) && (
                <div className="text-center p-4 bg-blue-50 rounded-lg w-full">
                  <div className="flex justify-center items-center">
                    <Spinner />
                    <p className="ml-3 text-lg font-medium text-blue-800">{getStatusMessage()}</p>
                  </div>
                </div>
              )}

              {analysisStep === AnalysisStep.Error && errorMessage && (
                <div className="w-full p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200 flex items-start">
                  <div className="flex-shrink-0 mr-3">
                    <AlertIcon />
                  </div>
                  <div>
                    <h3 className="font-bold">Analysis Error</h3>
                    <p>{errorMessage}</p>
                  </div>
                </div>
              )}

              {analysisStep === AnalysisStep.Complete && analysisResult && (
                <AnalysisResult result={analysisResult} />
              )}
              
              <button
                onClick={resetState}
                className="mt-8 px-6 py-2 bg-slate-600 text-white font-semibold rounded-lg shadow-md hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-opacity-75 transition-colors"
              >
                Analyze Another Image
              </button>
            </div>
          )}
        </main>

        <footer className="text-center mt-8 text-slate-500 text-sm">
            <p>Powered by Google Gemini. AI analysis may not be 100% accurate.</p>
        </footer>
      </div>
    </div>
  );
}
