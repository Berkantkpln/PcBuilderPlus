import { COMPONENT_NAMES, COMPONENT_ORDER } from '../data/loader';
import { useState } from 'react';
import PurchaseModal from './PurchaseModal';

const Summary = ({ selections, onRemove }) => {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const calculateTotal = () => {
    return Object.values(selections).reduce((total, component) => {
      if (!component) return total;
      // Handle both single selections and arrays (multiple selections)
      if (Array.isArray(component)) {
        return total + component.reduce((sum, item) => sum + (item.fiyat_try || 0), 0);
      }
      return total + (component.fiyat_try || 0);
    }, 0);
  };

  const [isPurchaseOpen, setIsPurchaseOpen] = useState(false);

  return (
    <div className="bg-blue-900 text-white rounded-lg shadow-2xl p-6 sticky top-4">
      <h2 className="text-2xl font-extrabold mb-4 text-yellow-400 border-b border-yellow-400/50 pb-2">
        Seçilen Parçalar
      </h2>
      <div className="space-y-4 mb-6 max-h-[60vh] overflow-y-auto pr-2">
        {Object.entries(selections).map(([key, component]) => {
          if (!component || (Array.isArray(component) && component.length === 0)) return null;

          // Handle multiple selections - group by id and show count
          if (Array.isArray(component)) {
            // Group by id and count
            const grouped = component.reduce((acc, item) => {
              if (!acc[item.id]) {
                acc[item.id] = { item, count: 0 };
              }
              acc[item.id].count++;
              return acc;
            }, {});

            return Object.entries(grouped).map(([id, { item, count }]) => (
              <div key={`${key}-${id}`} className="flex justify-between items-start pb-3 border-b border-blue-700/50">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-yellow-400">
                    {COMPONENT_NAMES[key]} {count > 1 && `(x${count})`}
                  </p>
                  <p className="text-sm text-blue-200">{item.ad || item.marka}</p>
                </div>
                <div className="text-right ml-4 flex items-center gap-2">
                  <p className="text-sm font-medium text-white">{formatPrice(item.fiyat_try * count)}</p>
                  {onRemove && (
                    <button
                      onClick={() => onRemove(key, id)}
                      className="text-red-400 hover:text-red-300 text-xs transition-colors"
                      title="Kaldır"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            ));
          }

          // Handle single selection
          return (
            <div key={key} className="flex justify-between items-start pb-3 border-b border-blue-700/50">
              <div className="flex-1">
                <p className="text-sm font-semibold text-yellow-400">
                  {COMPONENT_NAMES[key]}
                </p>
                <p className="text-sm text-blue-200">{component.ad || component.marka}</p>
              </div>
              <div className="text-right ml-4">
                <p className="text-sm font-medium text-white">{formatPrice(component.fiyat_try)}</p>
              </div>
            </div>
          );
        })}
        {Object.keys(selections).filter(key => !selections[key] || (Array.isArray(selections[key]) && selections[key].length === 0)).length === Object.keys(selections).length && (
          <p className="text-blue-400 text-sm">Henüz parça seçilmedi</p>
        )}
      </div>

      <div className="border-t border-yellow-400/50 pt-4">
        <div className="flex justify-between items-center">
          <span className="text-xl font-bold text-yellow-400">Toplam:</span>
          <span className="text-2xl font-extrabold text-yellow-400">
            {formatPrice(calculateTotal())}
          </span>
        </div>
      </div>
      {/* Buy button - show when all required components selected */}
      {(() => {
        const allSelected = COMPONENT_ORDER.every((key) => {
          const comp = selections[key];
          if (Array.isArray(comp)) return comp.length > 0;
          return !!comp;
        });
        return allSelected ? (
          <div className="mt-6">
            <button
              onClick={() => setIsPurchaseOpen(true)}
              className="w-full bg-yellow-400 text-blue-900 py-3 rounded-lg font-bold text-lg hover:bg-yellow-300 transition-colors shadow-lg shadow-yellow-400/30"
            >
              Satın Al
            </button>
          </div>
        ) : null;
      })()}

      {isPurchaseOpen && (
        <PurchaseModal
          selections={selections}
          total={calculateTotal()}
          onClose={() => setIsPurchaseOpen(false)}
        />
      )}
    </div>
  );
};

export default Summary;