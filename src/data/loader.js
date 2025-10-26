// Data loader for fetching all component JSON files

export const loadAllData = async () => {
  const basePath = '/data/';
  const files = [
    'anakart.json',
    'islemci.json',
    'ram.json',
    'ekran_karti.json',
    'psu.json',
    'kasa.json',
    'depolama.json',
    'monitor.json',
    'klavye.json',
    'fare.json',
    'islemci_sogutucu.json'
  ];

  const data = {};
  
  for (const file of files) {
    try {
      const response = await fetch(`${basePath}${file}`);
      if (!response.ok) {
        console.error(`Failed to load ${file}`);
        continue;
      }
      const jsonData = await response.json();
      const key = file.replace('.json', '');
      data[key] = jsonData;
    } catch (error) {
      console.error(`Error loading ${file}:`, error);
    }
  }

  return data;
};

// Component selection order
export const COMPONENT_ORDER = [
  'anakart',
  'islemci',
  'ram',
  'ekran_karti',
  'kasa',
  'psu',
  'depolama',
  'monitor',
  'klavye',
  'fare',
  'islemci_sogutucu'
];

export const COMPONENT_NAMES = {
  anakart: 'Anakart',
  islemci: 'İşlemci',
  ram: 'RAM',
  ekran_karti: 'Ekran Kartı',
  psu: 'Güç Kaynağı',
  kasa: 'Kasa',
  depolama: 'Depolama',
  monitor: 'Monitör',
  klavye: 'Klavye',
  fare: 'Fare',
  islemci_sogutucu: 'CPU Soğutucu'
};

// Components that can be selected multiple times
export const MULTIPLE_SELECTION_COMPONENTS = ['ram', 'depolama'];
