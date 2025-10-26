import React from 'react';
import { COMPONENT_NAMES } from '../data/loader';

const formatPrice = (price) => {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price);
};

const prettifyName = (key) => {
  if (!key) return key;
  return key
    .replace(/_/g, ' ')
    .replace(/(^|\s)\S/g, (t) => t.toUpperCase());
};

const PurchaseModal = ({ selections, total, onClose }) => {
  const rows = [];

  Object.entries(selections).forEach(([key, comp]) => {
    if (!comp) return;
    if (Array.isArray(comp)) {
      const grouped = comp.reduce((acc, item) => {
        if (!acc[item.id]) acc[item.id] = { item, count: 0 };
        acc[item.id].count++;
        return acc;
      }, {});
      Object.values(grouped).forEach(({ item, count }) => {
        rows.push({
          compKey: key,
          name: COMPONENT_NAMES[key] || prettifyName(key),
          title: item.ad || item.marka || item.id,
          price: (item.fiyat_try || 0) * count,
          count,
          image: item.image || null
        });
      });
    } else {
      rows.push({
        compKey: key,
        name: COMPONENT_NAMES[key] || prettifyName(key),
        title: comp.ad || comp.marka || comp.id,
        price: comp.fiyat_try || 0,
        count: 1,
        image: comp.image || null
      });
    }
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-xl shadow-2xl max-w-4xl w-full mx-auto overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b bg-red-50">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center text-white font-bold text-lg shadow">PC</div>
            <div>
              <h3 className="text-lg font-semibold text-red-700">Satın Alma Özeti</h3>
              <p className="text-sm text-red-500">Seçtiğiniz parçaların özeti ve toplam fiyat</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="text-red-600 hover:text-red-800 px-3 py-1 rounded bg-red-100">Kapat</button>
          </div>
        </div>

        <div className="p-6">
          <div className="max-h-[60vh] overflow-auto">
            <div className="grid grid-cols-1 gap-4">
              {rows.map((r, idx) => (
              <div key={idx} className="flex items-center gap-4 p-3 rounded-lg border hover:shadow-sm transition">
                <div className="w-16 h-12 flex-shrink-0 bg-gray-100 rounded overflow-hidden flex items-center justify-center text-gray-500">
                  {r.image ? (
                    <img src={r.image} alt={r.title} className="object-cover w-full h-full" />
                  ) : (
                    <div className="text-xs font-semibold">{r.name.split(' ').map(s => s[0]).join('')}</div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-gray-800">{r.name} {r.count > 1 && <span className="text-xs text-gray-500">(x{r.count})</span>}</div>
                      <div className="text-xs text-gray-500 truncate">{r.title}</div>
                    </div>
                    <div className="text-sm font-semibold text-gray-800">{formatPrice(r.price)}</div>
                  </div>
                </div>
              </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t pt-4">
            <div>
              <div className="text-sm text-red-500">Ara Toplam</div>
              <div className="text-2xl font-bold text-red-600">{formatPrice(total)}</div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={onClose} className="px-4 py-2 rounded-lg bg-white border border-red-100 text-red-600">Geri</button>
              <button onClick={() => { alert('Satın alma tamamlandı (simüle).'); onClose(); localStorage.removeItem('pc_builder_selections'); }} className="px-5 py-2 rounded-lg bg-red-600 text-white shadow hover:bg-red-700">Onayla & Satın Al</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PurchaseModal;
