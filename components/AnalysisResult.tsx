
import React from 'react';
import type { FractureAnalysisResponse } from '../types';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { AlertIcon } from './icons/AlertIcon';

interface AnalysisResultProps {
  result: FractureAnalysisResponse;
}

export const AnalysisResult: React.FC<AnalysisResultProps> = ({ result }) => {
  const { fracture_detected, fracture_location, suggested_treatment } = result;

  const resultCardClass = `w-full p-6 rounded-lg border ${
    fracture_detected ? 'bg-amber-50 border-amber-200' : 'bg-green-50 border-green-200'
  }`;

  const resultHeaderClass = `text-2xl font-bold flex items-center ${
    fracture_detected ? 'text-amber-800' : 'text-green-800'
  }`;

  return (
    <div className={resultCardClass}>
      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-shrink-0">
          {fracture_detected ? <AlertIcon className="text-amber-500" /> : <CheckCircleIcon className="text-green-500" />}
        </div>
        <div className="flex-grow">
          <h2 className={resultHeaderClass}>
            {fracture_detected ? 'Potential Fracture Detected' : 'No Fracture Detected'}
          </h2>
          
          <div className="mt-4 space-y-4 text-slate-700">
            {fracture_detected ? (
              <>
                <div>
                  <h3 className="font-semibold text-slate-800">Location:</h3>
                  <p>{fracture_location || 'Location not specified.'}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Suggested Next Steps:</h3>
                  <p>{suggested_treatment || 'Consult a medical professional for advice.'}</p>
                </div>
              </>
            ) : (
              <p>The AI analysis did not find clear evidence of a bone fracture in this X-ray.</p>
            )}
            <p className="mt-4 text-sm text-slate-500 italic">
              <strong>Important:</strong> This is an AI-generated analysis and should not be considered a medical diagnosis. Always consult with a qualified healthcare provider for any health concerns.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
