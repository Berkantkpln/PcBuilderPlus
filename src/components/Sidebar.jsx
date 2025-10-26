import React from 'react';
import { COMPONENT_NAMES } from '../data/loader';

const Sidebar = ({ currentStep, steps, selections, onStepClick }) => {
  return (
    <div className="bg-gradient-to-br from-blue-900 to-blue-950 text-white p-4 h-screen sticky top-0 overflow-y-auto scrollbar-thin scrollbar-thumb-blue-700 scrollbar-track-blue-900/50">
      <div className="mb-8 sticky top-0 bg-gradient-to-br from-blue-900 to-blue-950 py-2 -mt-2 -mx-4 px-4">
        <h1 className="text-2xl font-bold text-yellow-400 flex items-center gap-2">
          <span className="text-3xl">🖥️</span> PcBuilder+
        </h1>
        <p className="text-sm text-blue-300 mt-1">Parça seçim sihirbazı</p>
      </div>

      <nav className="space-y-2">
        {steps.map((step, index) => {
          const isSelected = selections[step] && 
            (Array.isArray(selections[step]) ? selections[step].length > 0 : true);
          
          return (
            <button
              key={step}
              onClick={() => onStepClick(index)}
              className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-300 group relative ${
                index === currentStep
                  ? 'bg-yellow-400/20 hover:bg-yellow-400/30'
                  : isSelected
                  ? 'bg-blue-800/50 hover:bg-blue-800/70'
                  : 'hover:bg-blue-800/30'
              }`}
            >
              <div className="flex items-center gap-3">
                <div 
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold transition-all duration-300 ${
                    index === currentStep
                      ? 'bg-yellow-400 text-blue-900'
                      : isSelected
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-800 text-blue-300'
                  }`}
                >
                  {isSelected ? '✓' : index + 1}
                </div>
                <div>
                  <div className={`font-medium ${
                    index === currentStep
                      ? 'text-yellow-400'
                      : isSelected
                      ? 'text-blue-200'
                      : 'text-blue-300'
                  }`}>
                    {COMPONENT_NAMES[step]}
                  </div>
                  {isSelected && (
                    <div className="text-xs text-blue-400 line-clamp-1">
                      {Array.isArray(selections[step])
                        ? `${selections[step].length} parça seçildi`
                        : selections[step].ad || selections[step].marka}
                    </div>
                  )}
                </div>
              </div>
              
                {/* Progress line */}
              <div className="absolute left-[1.55rem] top-12 bottom-0 w-0.5 bg-blue-800/50 -z-10" 
                   style={{ display: index === steps.length - 1 ? 'none' : 'block' }} />
                   
              {/* Active indicator */}
              {index === currentStep && (
                <div className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom gradient */}
      <div className="sticky bottom-0 h-8 bg-gradient-to-t from-blue-900/90 to-transparent -mx-4 -mb-4" />
    </div>
  );
};

export default Sidebar;