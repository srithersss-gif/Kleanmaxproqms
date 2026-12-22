import { Service } from '../services/types';

export const DEFAULT_CLEANTECH_PRODUCTS: Partial<Service>[] = [
  {
    id: 'cts-hose-seed',
    service_code: 'CTS-SP-HOSE',
    service_name: 'HOSE (30L/70L VACUUM)',
    category: 'spare_parts',
    quotation_type: 'item_based',
    company_code: 'cleantech',
    default_uom: 'NOS',
    standard_rate: 1400.0,
    default_tax_rate: 18,
    is_active: true,
    description: 'Flexible heavy-duty suction hose with machine and cuff connectors',
  },
  {
    id: 'cts-filter-seed',
    service_code: 'CTS-SP-FILTER',
    service_name: 'FITER BAG (DUST COLLECTOR)',
    category: 'spare_parts',
    quotation_type: 'item_based',
    company_code: 'cleantech',
    default_uom: 'NOS',
    standard_rate: 1100.0,
    default_tax_rate: 18,
    is_active: true,
    description: 'High efficiency washable dust filter bag for 30L/70L vacuums',
  },
  {
    id: 'cts-pipe-seed',
    service_code: 'CTS-SP-PIPE',
    service_name: 'STEEL PIPE (EXTENSION WAND)',
    category: 'spare_parts',
    quotation_type: 'item_based',
    company_code: 'cleantech',
    default_uom: 'NOS',
    standard_rate: 1870.0,
    default_tax_rate: 18,
    is_active: true,
    description: 'Two-piece chrome-plated steel suction wand rod',
  },
  {
    id: 'cts-wettool-seed',
    service_code: 'CTS-SP-WETTOOL',
    service_name: 'WET TOOL (SQUEEGEE NOZZLE)',
    category: 'spare_parts',
    quotation_type: 'item_based',
    company_code: 'cleantech',
    default_uom: 'NOS',
    standard_rate: 1400.0,
    default_tax_rate: 18,
    is_active: true,
    description: 'Heavy-duty floor squeegee tool with replaceable rubber blades',
  },
  {
    id: 'cts-drytool-seed',
    service_code: 'CTS-SP-DRYTOOL',
    service_name: 'DRY TOOL (FLOOR BRUSH NOZZLE)',
    category: 'spare_parts',
    quotation_type: 'item_based',
    company_code: 'cleantech',
    default_uom: 'NOS',
    standard_rate: 1490.0,
    default_tax_rate: 18,
    is_active: true,
    description: 'Wide dry floor brush nozzle tool for industrial dust pickup',
  },
  {
    id: 'cts-motor-seed',
    service_code: 'CTS-SP-MOTOR',
    service_name: 'VACUUM SUCTION MOTOR 1200W/1400W',
    category: 'spare_parts',
    quotation_type: 'item_based',
    company_code: 'cleantech',
    default_uom: 'NOS',
    standard_rate: 3800.0,
    default_tax_rate: 18,
    is_active: true,
    description: 'Single-phase bypass copper winding vacuum suction motor',
  },
  {
    id: 'cts-overhaul-seed',
    service_code: 'CTS-SRV-OVERHAUL',
    service_name: 'VACUUM CLEANER COMPLETE SERVICE & OVERHAUL',
    category: 'repair_service',
    quotation_type: 'repair_service',
    company_code: 'cleantech',
    default_uom: 'NOS',
    standard_rate: 1200.0,
    default_tax_rate: 18,
    is_active: true,
    description: 'Labor charges for comprehensive electrical & mechanical servicing',
  },
  {
    id: 'cts-solar-wash-seed',
    service_code: 'CTS-SOLAR-WASH',
    service_name: 'DE-IONIZED ROBOTIC SOLAR PANEL ARRAY WASH & DUSTING',
    category: 'cleaning',
    quotation_type: 'item_based',
    company_code: 'cleantech',
    default_uom: 'NOS',
    standard_rate: 45.0,
    default_tax_rate: 18,
    is_active: true,
    description: 'Robotic automated pure water solar washing maximizing yield',
  },
  {
    id: 'cts-fac-glass-seed',
    service_code: 'CTS-FAC-GLASS',
    service_name: 'HIGH-RISE GLASS FACADE & CURTAIN WALL CRADLE CLEANING',
    category: 'cleaning',
    quotation_type: 'area_based',
    company_code: 'cleantech',
    default_uom: 'SQ_FT',
    standard_rate: 6.5,
    default_tax_rate: 18,
    is_active: true,
    description: 'BMU cradle and rope access architectural glass facade maintenance',
  },
  {
    id: 'cts-amc-seed',
    service_code: 'CTS-AMC-FACILITY',
    service_name: 'COMPREHENSIVE FACILITY ANNUAL MAINTENANCE CONTRACT (AMC)',
    category: 'amc',
    quotation_type: 'contract',
    company_code: 'cleantech',
    default_uom: 'MONTHS',
    standard_rate: 22000.0,
    default_tax_rate: 18,
    is_active: true,
    description: 'Scheduled preventive maintenance and 24x7 emergency service SLA',
  },
];

export const DEFAULT_KLEANMAXPRO_PRODUCTS: Partial<Service>[] = [
  {
    id: 'kmp-rb800-seed',
    service_code: 'KMP-RENT-RB800',
    service_name: 'RIDE ON SCRUBBER MACHINE RB-800',
    category: 'rental',
    quotation_type: 'rental',
    company_code: 'kleanmaxpro',
    default_uom: 'NOS',
    standard_rate: 32000.0,
    default_tax_rate: 18,
    image_url: '/products/rb800.png',
    is_active: true,
    description: `BRUSH SCRUBBING WIDTH - 800mm
SUCTION WIDTH - 1100mm
COVERAGE AREA - 4800M.SQ/HR
WORKING SPEED - 6KM/HR
AIRFLOW RATE - 33L/SEC
VACCUM PRESSURE - 1650MM
POWER - 24V
TOTAL POWER - 2400W
BRUSH MOTOR - 2*550W
VACCUM MOTOR - 550W
PERFORMANCE - 1950 m2/hr
TANK CAPACITY - 120LTRS
DIAMETRE OF BRUSH - 405MM
DRIVER MOTOR POWER - 750MM`,
  },
  {
    id: 'kmp-rb650-seed',
    service_code: 'KMP-RENT-RB650',
    service_name: 'RIDE ON SCRUBBER MACHINE RB-650',
    category: 'rental',
    quotation_type: 'rental',
    company_code: 'kleanmaxpro',
    default_uom: 'NOS',
    standard_rate: 27000.0,
    default_tax_rate: 18,
    image_url: '/products/rb650.png',
    is_active: true,
    description: `Scrubbing Width: 650 mm
Suction / Squeegee Width: 870 mm
Theoretical Area Coverage: 4,225 m2/hr
Working Speed: Up to 6.5 km/hr (Travel speed up to 7 km/hr)
Power Supply / Battery: 24 V DC / 200 Ah
Total Power: 1,600 W
Brushes: 2 disc brushes, 333 mm diameter each, running at 180 RPM
Brush Pressure: 25 kg (with additional brush pressure option)
Solution / Fresh Water Tank: 100 L
Recovery / Dirty Water Tank: 100 L`,
  },
  {
    id: 'kmp-bd5050-seed',
    service_code: 'KMP-RENT-BD5050',
    service_name: 'WALK BEHIND SCRUBBER DRYER BD-50/50',
    category: 'rental',
    quotation_type: 'rental',
    company_code: 'kleanmaxpro',
    default_uom: 'NOS',
    standard_rate: 18000.0,
    default_tax_rate: 18,
    image_url: '/products/bd5050.png',
    is_active: true,
    description: `Working Width: 510 mm
Suction Width: 850 mm
Fresh / Dirty Water Tank: 50L / 50L
Theoretical Area Performance: 2000 m2/hr
Power: 24V Battery Operated`,
  },
  {
    id: 'kmp-bds43150-seed',
    service_code: 'KMP-RENT-BDS43150',
    service_name: 'SINGLE DISC SCRUBBER MACHINE BDS 43/150',
    category: 'rental',
    quotation_type: 'rental',
    company_code: 'kleanmaxpro',
    default_uom: 'NOS',
    standard_rate: 8500.0,
    default_tax_rate: 18,
    is_active: true,
    description: `Working Width: 430 mm
Brush Speed: 150 RPM
Power Rating: 1500 W
Cable Length: 15 m
Ideal for floor scrubbing, buffing, and crystallizing`,
  },
  {
    id: 'kmp-nt702-seed',
    service_code: 'KMP-RENT-NT702',
    service_name: 'INDUSTRIAL WET & DRY VACUUM CLEANER NT 70/2',
    category: 'rental',
    quotation_type: 'rental',
    company_code: 'kleanmaxpro',
    default_uom: 'NOS',
    standard_rate: 6500.0,
    default_tax_rate: 18,
    is_active: true,
    description: `Container Capacity: 70 L Stainless Steel
Motors: 2 x 1200 W Heavy Duty Bypass Motors
Air Flow: 2 x 74 L/s
Vacuum: 254 mbar`,
  },
  {
    id: 'kmp-hd615-seed',
    service_code: 'KMP-RENT-HD615',
    service_name: 'HIGH PRESSURE WASHER HD 6/15',
    category: 'rental',
    quotation_type: 'rental',
    company_code: 'kleanmaxpro',
    default_uom: 'NOS',
    standard_rate: 9000.0,
    default_tax_rate: 18,
    is_active: true,
    description: `Operating Pressure: 150 Bar
Max Pressure: 190 Bar
Flow Rate: 560 L/hr
Power Rating: 3.1 kW single phase`,
  },
];

export const ALL_DEFAULT_PRODUCTS: Service[] = [
  ...(DEFAULT_CLEANTECH_PRODUCTS as Service[]),
  ...(DEFAULT_KLEANMAXPRO_PRODUCTS as Service[]),
];

const HIDDEN_CODES_KEY = 'kmp_deleted_product_codes';

export function getHiddenProductCodes(): Set<string> {
  try {
    const raw = localStorage.getItem(HIDDEN_CODES_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.map((c: string) => String(c).toUpperCase())) : new Set();
  } catch {
    return new Set();
  }
}

export function hideProductCode(code: string): void {
  const set = getHiddenProductCodes();
  set.add(code.toUpperCase());
  try {
    localStorage.setItem(HIDDEN_CODES_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // ignore storage errors
  }
}

export function unhideProductCode(code: string): void {
  const set = getHiddenProductCodes();
  if (set.delete(code.toUpperCase())) {
    try {
      localStorage.setItem(HIDDEN_CODES_KEY, JSON.stringify(Array.from(set)));
    } catch {
      // ignore storage errors
    }
  }
}

