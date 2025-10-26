import { useState, useMemo } from 'react';
import DetailsModal from './DetailsModal';
import { checkCompatibility, isInStock } from '../utils/compatibility';

const ComponentPicker = ({ componentType, data, selections, onSelect, componentName }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [priceRange, setPriceRange] = useState([0, 0]);
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [sortBy, setSortBy] = useState('default');

  // Get unique brands
  const brands = useMemo(() => {
    const uniqueBrands = [...new Set(data.map(item => item.marka))].sort();
    return uniqueBrands;
  }, [data]);

  // Initialize price range on data load
  useMemo(() => {
    if (data.length > 0 && priceRange[1] === 0) {
      const maxPrice = Math.max(...data.map(item => item.fiyat_try));
      // Set max to 100000 if calculated max is lower
      setPriceRange([0, Math.max(maxPrice * 1.1, 100000)]);
    }
  }, [data, priceRange]);

  // Filter and sort data
  const filteredData = useMemo(() => {
    let result = data.filter(item => {
      // Stock filter
      if (!isInStock(item)) return false;

      // Search filter
      const searchLower = searchTerm.toLowerCase();
      if (!item.ad.toLowerCase().includes(searchLower) &&
          !item.marka.toLowerCase().includes(searchLower)) {
        return false;
      }

      // Price filter
      if (item.fiyat_try < priceRange[0] || item.fiyat_try > priceRange[1]) {
        return false;
      }

      // Brand filter
      if (selectedBrand !== 'all' && item.marka !== selectedBrand) {
        return false;
      }

      return true;
    });

    // Compatibility filter
    result = result.map(item => {
      const compat = checkCompatibility(item, componentType, selections);
      return {
        ...item,
        _isCompatible: compat.isCompatible,
        _warnings: compat.warnings
      };
    }).filter(item => item._isCompatible !== false);

    // Sort
    if (sortBy === 'price-low') {
      result.sort((a, b) => a.fiyat_try - b.fiyat_try);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.fiyat_try - a.fiyat_try);
    } else if (sortBy === 'name') {
      result.sort((a, b) => a.ad.localeCompare(b.ad));
    }

    return result;
  }, [data, searchTerm, priceRange, selectedBrand, sortBy, componentType, selections]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const getMaxPrice = () => {
    return Math.max(...data.map(item => item.fiyat_try), 1000);
  };

  const handleSelect = (item) => {
    onSelect(componentType, item);
  };

  // Detail modal state (opens on click)
  const [detailItem, setDetailItem] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const openDetails = (item) => {
    setDetailItem(item);
    setIsDetailOpen(true);
  };

  const closeDetails = () => {
    setIsDetailOpen(false);
    setDetailItem(null);
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-gradient-to-br from-blue-800 to-blue-900 p-6 rounded-2xl shadow-2xl space-y-4 border border-blue-700/30">
        <div>
          <label className="block text-sm font-medium text-yellow-400 mb-2">
            Arama
          </label>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Ürün adı veya marka..."
            className="w-full px-4 py-3 bg-blue-950/50 border border-blue-600/30 rounded-xl focus:ring-2 focus:ring-yellow-400/50 focus:border-yellow-400 text-yellow-100 placeholder-blue-300/50 shadow-inner"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-yellow-400 mb-2">
              Fiyat Aralığı
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                value={priceRange[0]}
                onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                className="w-full px-3 py-3 bg-blue-950/50 border border-blue-600/30 rounded-xl text-yellow-100 shadow-inner"
                placeholder="Min"
              />
              <span className='text-yellow-400'>-</span>
              <input
                type="number"
                value={priceRange[1]}
                onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || getMaxPrice()])}
                className="w-full px-3 py-3 bg-blue-950/50 border border-blue-600/30 rounded-xl text-yellow-100 shadow-inner"
                placeholder="Max"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-yellow-400 mb-2">
              Marka
            </label>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full px-3 py-3 bg-blue-950/50 border border-blue-600/30 rounded-xl text-yellow-100 shadow-inner appearance-none cursor-pointer"
            >
              <option value="all">Tümü</option>
              {brands.map(brand => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-yellow-400 mb-2">
              Sıralama
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-3 bg-blue-950/50 border border-blue-600/30 rounded-xl text-yellow-100 shadow-inner appearance-none cursor-pointer"
            >
              <option value="default">Varsayılan</option>
              <option value="price-low">Fiyat: Düşük → Yüksek</option>
              <option value="price-high">Fiyat: Yüksek → Düşük</option>
              <option value="name">İsim</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="text-sm text-blue-200 font-medium bg-blue-900/30 px-4 py-2 rounded-lg inline-block">
        {filteredData.length} ürün bulundu
      </div>

      {/* Component list */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
    {filteredData.map((item) => {
          // Check if item is selected (handle both single and multiple selections)
          const isSelected = Array.isArray(selections[componentType])
            ? selections[componentType].some(sel => sel.id === item.id)
            : selections[componentType]?.id === item.id;

          return (
          <div
            key={item.id}
            className={`relative border rounded-2xl p-5 cursor-pointer transition-all duration-300 backdrop-blur-sm ${
              isSelected
                ? 'border-yellow-400 bg-gradient-to-br from-blue-900 to-blue-950 text-white shadow-xl shadow-yellow-400/20 scale-[1.02]'
                : 'border-blue-200/30 bg-white/95 hover:border-yellow-400 hover:shadow-xl hover:shadow-blue-900/20 hover:scale-[1.02]'
            }`}
            onClick={() => handleSelect(item)}
          >
            {/* Detail button top-right */}
            <button
              type="button"
              title="Detaylar"
              className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center text-xs shadow-md transition-all duration-300 ${
                isSelected
                  ? 'bg-gradient-to-br from-yellow-400 to-yellow-500 text-blue-900 hover:shadow-lg hover:shadow-yellow-400/30 hover:scale-110'
                  : 'bg-white/95 backdrop-blur-sm border border-blue-200/30 text-blue-900 hover:bg-blue-50 hover:shadow-lg hover:scale-110'
              }`}
              onClick={(e) => { e.stopPropagation(); openDetails(item); }}
              aria-label={`Detaylar: ${item.ad || item.marka || item.id}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M12 18.5a6.5 6.5 0 110-13 6.5 6.5 0 010 13z" />
              </svg>
            </button>
            <h3 className={`font-bold text-lg mb-2 line-clamp-2 ${isSelected ? 'text-yellow-400' : 'text-blue-900'}`}>{item.ad}</h3>
            <p className={`text-sm mb-3 ${isSelected ? 'text-blue-300' : 'text-gray-600'}`}>{item.marka}</p>

            {/* Component-specific details */}
            <div className={`text-sm space-y-2 mb-4 ${isSelected ? 'text-blue-100' : 'text-gray-700'}`}>
              {componentType === 'islemci' && (
                <>
                  <p>Çekirdek: {item.cekirdek_sayi}</p>
                  <p>Hız: {item.temel_hiz_ghz}GHz - {item.turbo_hiz_ghz}GHz</p>
                  <p>TDP: {item.tdp_w}W</p>
                </>
              )}

              {componentType === 'ram' && (
                <>
                  <p>Kapasite: {item.kapasite_kit_gb}GB</p>
                  <p>Hız: {item.hiz_mhz}MHz</p>
                  <p>Tip: {item.tip}</p>
                </>
              )}

              {componentType === 'ekran_karti' && (
                <>
                  <p>VRAM: {item.vram?.boyut_gb}GB {item.vram?.tip}</p>
                  <p>PCIe: {item.pcie_arayuz?.surum}</p>
                  <p>Güç: {item.guc?.tgp_w}W</p>
                </>
              )}

              {componentType === 'anakart' && (
                <>
                  <p>Soket: {item.soket}</p>
                  <p>Yonga: {item.yonga_seti}</p>
                  <p>Form: {item.form_factor}</p>
                </>
              )}

              {componentType === 'kasa' && (
                <>
                  <p>Form: {item.form_factor}</p>
                  {item.psu_tumlesik && item.psu_dahili ? (
                    <p className="font-semibold text-yellow-400">
                      ✓ Tümleşik PSU: {item.psu_dahili.guc_w}W
                    </p>
                  ) : (
                    <p>PSU: Harici</p>
                  )}
                </>
              )}
            </div>

            {/* Warnings */}
            {item._warnings && item._warnings.length > 0 && (
              <div className={`${isSelected ? 'bg-orange-900/30 border-orange-500' : 'bg-orange-50 border-orange-200'} border rounded-lg p-3 mb-3`}>
                {item._warnings.map((warning, idx) => (
                  <p key={idx} className={`text-xs ${isSelected ? 'text-orange-200' : 'text-orange-800'}`}>⚠ {warning}</p>
                ))}
              </div>
            )}

            <div className="flex justify-between items-center mt-4 pt-4 border-t border-dashed border-opacity-30">
              <div className="flex flex-col">
                <div className={`text-2xl font-extrabold ${isSelected ? 'text-yellow-400' : 'text-blue-700'}`}>
                  {formatPrice(item.fiyat_try)}
                </div>
                {item.stok && (
                  <div className={`text-xs mt-2 ${
                    item.stok.durum === 'in_stock' 
                      ? isSelected ? 'text-green-400' : 'text-green-600'
                      : isSelected ? 'text-red-400' : 'text-red-600'
                  }`}>
                    {item.stok.durum === 'in_stock' ? `✓ Stokta (${item.stok.adet})` : '✗ Stokta Yok'}
                  </div>
                )}
              </div>
              {item.etiketler && (
                <div className="flex flex-wrap gap-1">
                  {item.etiketler.slice(0, 2).map((tag, idx) => (
                    <span
                      key={idx}
                      className={`px-3 py-1.5 text-xs rounded-lg font-medium backdrop-blur-sm ${
                        isSelected 
                          ? 'bg-blue-800/50 text-yellow-300 border border-blue-700'
                          : 'bg-blue-50 text-blue-700 border border-blue-100'
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          );
        })}
      </div>

      {filteredData.length === 0 && (
        <div className="text-center py-12 text-blue-700">
          <p className="font-semibold">Uyumlu ürün bulunamadı.</p>
          <p className="text-sm mt-2">Filtreleri değiştirmeyi deneyin.</p>
        </div>
      )}

      {/* Details modal */}
      {isDetailOpen && (
        <DetailsModal item={detailItem} onClose={closeDetails} />
      )}
    </div>
  );
};

export default ComponentPicker;