// Compatibility checking logic for PC components

export const checkCompatibility = (component, type, selections) => {
  let isCompatible = true;
  let warnings = [];

  switch (type) {
    case 'anakart':
      // No dependencies for motherboard selection
      break;

    case 'islemci':
      if (selections.anakart) {
        const mb = selections.anakart;
        const cpu = component;
        
        // Check vendor
        if (mb.cpu_uyumluluk?.vendor !== cpu.vendor) {
          isCompatible = false;
          return { isCompatible, warnings: ['CPU vendor (AMD/Intel) uyumsuz'] };
        }
        
        // Check socket
        if (mb.cpu_uyumluluk?.socket !== cpu.soket) {
          isCompatible = false;
          return { isCompatible, warnings: ['CPU socket uyumsuz'] };
        }
        
        // Check generation
        if (!mb.cpu_uyumluluk?.nesiller?.includes(cpu.nesil)) {
          isCompatible = false;
          return { isCompatible, warnings: ['CPU nesil uyumsuz'] };
        }
      }
      break;

    case 'ram':
      if (selections.anakart) {
        const mb = selections.anakart;
        const ram = component;
        
        // Check RAM type
        if (mb.bellek?.tip !== ram.tip) {
          isCompatible = false;
          return { isCompatible, warnings: ['RAM tipi (DDR4/DDR5) uyumsuz'] };
        }
        
        // Check speed
        if (mb.bellek?.hiz_mhz) {
          const maxSpeed = Math.max(...mb.bellek.hiz_mhz);
          if (ram.hiz_mhz > maxSpeed) {
            warnings.push(`RAM hızı anakartın desteklediği maksimumdan daha yüksek (${maxSpeed} MHz)`);
          }
        }
        
        // Check slot count
        if (ram.modul_sayisi > (mb.bellek?.yuva_sayisi || 0)) {
          warnings.push('RAM modül sayısı anakart yuva sayısından fazla');
        }
      }
      break;

    case 'ekran_karti':
      if (selections.anakart) {
        const mb = selections.anakart;
        const gpu = component;
        
        // Check PCIe x16 slot
        if ((mb.genisleme?.pcie_x16 || 0) < 1) {
          isCompatible = false;
          return { isCompatible, warnings: ['Anakartta PCIe x16 yuvası yok'] };
        }
        
        // Check PCIe generation warning
        if (mb.genisleme?.pcie_gen) {
          const gpuGen = gpu.pcie_arayuz?.surum;
          if (gpuGen && mb.genisleme.pcie_gen !== gpuGen && !mb.genisleme.pcie_gen.includes(gpuGen)) {
            warnings.push('PCIe sürüm uyarısı: Bant genişliği düşebilir');
          }
        }
        
        // Check for power connectors if PSU selected
        if (selections.psu && gpu.guc?.ek_guc_konnektoru) {
          const psu = selections.psu;
          const required8Pin = gpu.guc.ek_guc_konnektoru.filter(c => c === '8-pin').length;
          const required12V = gpu.guc.ek_guc_konnektoru.filter(c => c === '12VHPWR').length;
          
          if (required8Pin > (psu.baglantilar?.pcie_8pin_adet || 0)) {
            isCompatible = false;
            return { isCompatible, warnings: ['Yetersiz PCIe 8-pin konnektör'] };
          }
          
          if (required12V > (psu.baglantilar?.pcie_12vhpwr_adet || 0)) {
            isCompatible = false;
            return { isCompatible, warnings: ['Yetersiz 12VHPWR konnektör'] };
          }
        }
      }
      break;

    case 'psu':
      // Check if kasa has integrated PSU
      if (selections.kasa && selections.kasa.psu_tumlesik) {
        isCompatible = false;
        return { isCompatible, warnings: ['Bu kasa tümleşik PSU içerir. Harici PSU seçemezsiniz.'] };
      }
      
      // Check GPU power requirements
      if (selections.ekran_karti) {
        const gpu = selections.ekran_karti;
        const psu = component;
        
        // Calculate estimated system power
        const cpuTdp = selections.islemci?.tdp_w || 0;
        const gpuTgp = gpu.guc?.tgp_w || 0;
        const estimatedTotal = cpuTdp + gpuTgp + 150; // 150W for rest of system
        
        if (psu.guc_w < estimatedTotal) {
          isCompatible = false;
          return { isCompatible, warnings: [`Yetersiz güç: ${psu.guc_w}W, gereken: ~${estimatedTotal}W`] };
        }
      }
      
      // Check kasa compatibility if kasa selected
      if (selections.kasa) {
        const kasa = selections.kasa;
        const psu = component;
        if (!kasa.psu_destek?.includes(psu.form_factor)) {
          isCompatible = false;
          return { isCompatible, warnings: ['PSU form faktörü kasa ile uyumsuz'] };
        }
      }
      break;

    case 'kasa':
      // Check motherboard fit
      if (selections.anakart) {
        const mb = selections.anakart;
        const kasa = component;
        
        if (!kasa.mobo_destek?.includes(mb.form_factor)) {
          isCompatible = false;
          return { isCompatible, warnings: ['Anakart form faktörü kasa ile uyumsuz'] };
        }
      }
      
      // Check GPU fit
      if (selections.ekran_karti) {
        const gpu = selections.ekran_karti;
        const kasa = component;
        
        if (gpu.boyut?.uzunluk_mm > (kasa.gpu_uzunluk_max_mm || 0)) {
          isCompatible = false;
          return { isCompatible, warnings: ['GPU çok uzun, kasa içine sığmaz'] };
        }
      }
      
      // Check CPU cooler fit
      if (selections.islemci_sogutucu) {
        const cooler = selections.islemci_sogutucu;
        const kasa = component;
        
        if (cooler.yukseklik_mm > (kasa.cpu_sogutucu_yukseklik_max_mm || 0)) {
          isCompatible = false;
          return { isCompatible, warnings: ['CPU soğutucu çok yüksek, kasa içine sığmaz'] };
        }
      }
      break;

    case 'depolama':
      if (selections.anakart) {
        const mb = selections.anakart;
        const storage = component;
        
        // Check SATA drives
        if (storage.form_factor?.includes('2.5in') || storage.form_factor?.includes('3.5in')) {
          if ((mb.depolama?.sata || 0) === 0) {
            isCompatible = false;
            return { isCompatible, warnings: ['Anakartta SATA portu yok'] };
          }
        }
        
        // Check M.2
        if (storage.form_factor?.startsWith('M.2')) {
          if ((mb.depolama?.m2 || 0) === 0) {
            isCompatible = false;
            return { isCompatible, warnings: ['Anakartta M.2 yuvası yok'] };
          }
        }
      }
      break;

    case 'islemci_sogutucu':
      if (selections.islemci) {
        const cpu = selections.islemci;
        const cooler = component;
        
        // Check socket compatibility
        if (!cooler.desteklenen_soketler?.includes(cpu.soket)) {
          isCompatible = false;
          return { isCompatible, warnings: ['CPU soketi desteklenmiyor'] };
        }
        
        // Check TDP
        if (cpu.tdp_w > (cooler.max_tdp_w || 0)) {
          warnings.push('Soğutucu TDP değeri CPU\'dan daha düşük, yetersiz soğutma olabilir');
        }
      }
      
      // Check kasa fit
      if (selections.kasa) {
        const cooler = component;
        const kasa = selections.kasa;
        
        if (cooler.yukseklik_mm > (kasa.cpu_sogutucu_yukseklik_max_mm || 0)) {
          isCompatible = false;
          return { isCompatible, warnings: ['Soğutucu yüksekliği kasa ile uyumsuz'] };
        }
      }
      break;

    default:
      // Monitor, Keyboard, Mouse - no compatibility checks needed
      break;
  }

  return { isCompatible, warnings };
};

export const isInStock = (component) => {
  if (!component.stok) return false;
  if (typeof component.stok === 'object') {
    return component.stok.durum === 'in_stock' || component.stok.adet > 0;
  }
  return true;
};
