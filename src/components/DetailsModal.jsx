import React from 'react';

const prettifyKey = (k) => {
  if (!k) return k;
  return k
    .replace(/_/g, ' ')
    .replace(/(^|\s)\S/g, (t) => t.toUpperCase())
    .replace(/Fiyat Try/i, 'Fiyat (TRY)');
};

const serializeValue = (val) => {
  if (val === null || val === undefined) return String(val);
  if (typeof val === 'object') return JSON.stringify(val, null, 2);
  return String(val);
};

const DetailsModal = ({ item, onClose }) => {
  if (!item) return null;

  const rows = Object.entries(item);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative bg-white rounded-lg shadow-xl max-w-3xl w-full mx-auto overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <h3 className="text-lg font-semibold">Ürün Detayları</h3>
            <p className="text-sm text-gray-500">Detaylı teknik bilgiler ve özellikler</p>
          </div>
          <button onClick={onClose} className="text-gray-600 hover:text-gray-800">✕</button>
        </div>

        <div className="p-6 max-h-[70vh] overflow-auto">
          <div className="grid grid-cols-1 gap-2">
            {rows.map(([key, value]) => (
              <div key={key} className="flex gap-4 py-2 border-b items-start">
                <div className="w-40 text-sm font-medium text-gray-700">{prettifyKey(key)}</div>
                <div className="text-sm text-gray-800 whitespace-pre-wrap">{serializeValue(value)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailsModal;
