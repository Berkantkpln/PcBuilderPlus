import { useState, useEffect } from 'react';
import { loadAllData, COMPONENT_ORDER, COMPONENT_NAMES, MULTIPLE_SELECTION_COMPONENTS } from './data/loader';
import ComponentPicker from './components/ComponentPicker';
import Summary from './components/Summary';
import Sidebar from './components/Sidebar';

function App() {
  const [data, setData] = useState({});
  const [selections, setSelections] = useState({});
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    loadAllData().then(loadedData => {
      setData(loadedData);
      setLoading(false);
      
      // Load from localStorage
      const savedSelections = localStorage.getItem('pc_builder_selections');
      if (savedSelections) {
        try {
          setSelections(JSON.parse(savedSelections));
        } catch (e) {
          console.error('Failed to load saved selections:', e);
        }
      }
      
      // Initialize empty selections
      const initialSelections = {};
      COMPONENT_ORDER.forEach(key => {
        initialSelections[key] = null;
      });
      setSelections(prev => ({ ...initialSelections, ...prev }));
    });
  }, []);

  // Save to localStorage when selections change
  useEffect(() => {
    if (Object.keys(selections).length > 0) {
      localStorage.setItem('pc_builder_selections', JSON.stringify(selections));
    }
  }, [selections]);

  // Handle scroll to shrink/expand navbar
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      setIsScrolled(scrollTop > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSelect = (componentType, component) => {
    setSelections(prev => {
      // Check if this component supports multiple selections
      if (MULTIPLE_SELECTION_COMPONENTS.includes(componentType)) {
        const currentList = prev[componentType] || [];
        
        // Always add to list (allow duplicates)
        return {
          ...prev,
          [componentType]: [...currentList, component]
        };
      } else {
        // Single selection
        return {
          ...prev,
          [componentType]: component
        };
      }
    });
  };

  const handleRemove = (componentType, itemId) => {
    setSelections(prev => {
      const currentList = prev[componentType];
      if (!Array.isArray(currentList)) return prev;
      
      // Find first occurrence and remove it
      const index = currentList.findIndex(item => item.id === itemId);
      if (index === -1) return prev;
      
      const newList = [...currentList];
      newList.splice(index, 1);
      
      return {
        ...prev,
        [componentType]: newList.length > 0 ? newList : null
      };
    });
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleNext = () => {
    if (currentStep < COMPONENT_ORDER.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleReset = () => {
    if (confirm('Tüm seçimleri sıfırlamak istediğinize emin misiniz?')) {
      const emptySelections = {};
      COMPONENT_ORDER.forEach(key => {
        emptySelections[key] = null;
      });
      setSelections(emptySelections);
      localStorage.removeItem('pc_builder_selections');
      setCurrentStep(0);
    }
  };

  const handleStepClick = (stepIndex) => {
    setCurrentStep(stepIndex);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Veriler yükleniyor...</p>
        </div>
      </div>
    );
  }

  const currentComponentType = COMPONENT_ORDER[currentStep];
  const currentComponentData = data[currentComponentType] || [];

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Left Sidebar */}
      <div className="w-80 flex-shrink-0">
        <Sidebar
          currentStep={currentStep}
          steps={COMPONENT_ORDER}
          selections={selections}
          onStepClick={handleStepClick}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        <div className="p-8 flex-grow">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-4">
              <button
                onClick={handlePrevious}
                disabled={currentStep === 0}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-300"
              >
                ← Önceki
              </button>
              <button
                onClick={handleNext}
                disabled={currentStep === COMPONENT_ORDER.length - 1}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-300"
              >
                Sonraki →
              </button>
            </div>
            <button
              onClick={handleReset}
              className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-all duration-300"
            >
              Sıfırla
            </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
            {/* Main Content - 3 columns */}
            <div className="xl:col-span-3 space-y-6">
              {/* Current Component Picker */}
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-blue-100/20">
                <h2 className="text-2xl font-bold mb-6 text-blue-900">
                  {COMPONENT_NAMES[currentComponentType]} Seçin
                </h2>
                <ComponentPicker
                  componentType={currentComponentType}
                  data={currentComponentData}
                  selections={selections}
                  onSelect={handleSelect}
                  componentName={COMPONENT_NAMES[currentComponentType]}
                />
              </div>
            </div>

            {/* Sidebar - Summary (1 column) */}
            <div className="xl:col-span-1">
              <Summary selections={selections} onRemove={handleRemove} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="bg-gray-800 text-white py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-sm">
              PcBuilder+ © 2024 - Tüm parçalar örnek verilerdir
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
