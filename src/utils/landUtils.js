export const LAND_TYPES = ['Residential Plot', 'Commercial Plot', 'Agricultural Land', 'Farm Land', 'Industrial Land', 'Layout / Site', 'Villa Land'];
export const AREA_UNITS = ['Sq.ft', 'Sq.yd', 'Sq.m', 'Guntas', 'Acres', 'Cents'];
export const FACINGS = ['East', 'West', 'North', 'South', 'North-East', 'North-West', 'South-East', 'South-West'];
export const LAND_STATUSES = ['Available', 'Reserved', 'Sold'];
export const KHATA_TYPES = ['A Khata', 'B Khata', 'E Khata', 'Panchayat Khata', 'Revenue Land (Pahani / RTC)', 'DC Converted'];
export const DOCUMENT_OPTIONS = ['Sale Deed', 'Encumbrance Certificate (EC)', 'Khata Certificate', 'Property Tax Receipt', 'Survey Sketch / RTC', 'Approved Layout Plan', 'Conversion Order (DC)', 'Mother Deed'];

export const areaText = (l) => `${Number(l.landArea).toLocaleString('en-IN')} ${l.areaUnit}`;
export const placeText = (l) => [l.locality, l.city].filter(Boolean).join(', ');

export const statusBadge = {
  Available: 'bg-green-600 text-white',
  Reserved:  'bg-amber-500 text-white',
  Sold:      'bg-red-600 text-white',
};
