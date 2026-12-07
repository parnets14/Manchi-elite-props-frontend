// Excel import / export for projects. The columns follow the Add/Edit Project form,
// section by section. exceljs is loaded on demand so it stays out of the main bundle.

const TYPES    = ['Apartment', 'Villa', 'Plot', 'Commercial', 'Residential'];
const STATUS   = ['Ongoing', 'New Launch', 'Ready to Move', 'Available', 'Upcoming'];
const ZONES    = ['East', 'North', 'South', 'Central', 'West'];
const KATHAS   = ['A Katha', 'B Katha', 'E Katha', 'No Katha'];
const APPROVALS = ['BBMP', 'BDA', 'BMRDA', 'BIAPPA', 'DTCP', 'KIADB'];
const CAT = { Residential: 'apartment', Apartment: 'apartment', Villa: 'villa', Commercial: 'commercial', Plot: 'plot' };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// One entry per column, grouped by the sections of the form.
const SECTIONS = [
  { title: 'Basic Details', color: 'FFF0C040', cols: [
    { key: 'name',     header: 'Project Name *',        width: 28, note: 'Required. A project whose name is already in the website is skipped, so you can keep adding rows to the same sheet.' },
    { key: 'type',     header: 'Type',                  width: 13, list: TYPES, free: true, note: 'Type anything, e.g. Apartment, Golf Villas, Plot. The list is only a suggestion.' },
    { key: 'status',   header: 'Status',                width: 15, list: STATUS },
    { key: 'zone',     header: 'Zone',                  width: 10, list: ZONES },
    { key: 'location', header: 'Address / Location *',  width: 40, note: 'Required.' },
    { key: 'landmark', header: 'Landmark',              width: 28 },
    { key: 'mapLink',  header: 'Google Maps Link',      width: 30, note: 'Paste the link from Google Maps.' },
    { key: 'featured', header: 'Featured',              width: 10, list: ['Yes', 'No'] },
  ] },
  { title: 'Builder', color: 'FFE3C766', cols: [
    { key: 'developer',   header: 'Builder Name',     width: 20 },
  ] },
  { title: 'Pricing & Project Facts', color: 'FFE3C766', cols: [
    { key: 'price',        header: 'Price *',              width: 20, note: 'Required. e.g. â‚¹2.04 Cr onwards' },
    { key: 'pricePerSqft', header: 'Base Price / Sq.ft',   width: 16 },
    { key: 'area',         header: 'Saleable Area',        width: 22 },
    { key: 'totalArea',    header: 'Land Parcel',          width: 14 },
    { key: 'towers',       header: 'Towers',               width: 14 },
    { key: 'units',        header: 'No. of Units',         width: 12 },
    { key: 'possession',   header: 'Possession',           width: 20 },
    { key: 'availability', header: 'Availability',         width: 22 },
    { key: 'rera',         header: 'RERA Number',          width: 24 },
    { key: 'approval',     header: 'Approval',             width: 12, list: APPROVALS, free: true },
    { key: 'katha',        header: 'Katha',                width: 10, list: KATHAS },
  ] },
  { title: 'Project Configurations', color: 'FFF0C040', cols: [
    { key: 'configs', header: 'Configurations', width: 52, note: 'Unit type | Size | Price, separated by semicolons. e.g. 3 BHK | 1670 sq.ft | â‚¹2.04 Cr; 4 BHK | 2168 sq.ft | â‚¹2.6 Cr' },
  ] },
  { title: 'USPs & Amenities', color: 'FFE3C766', cols: [
    { key: 'usps',      header: 'USPs / Highlights',       width: 50, note: 'One per line (Alt+Enter in Excel).' },
    { key: 'amenities', header: 'Amenities',               width: 36, note: 'Comma separated.' },
    { key: 'nearby',    header: 'Location & Connectivity', width: 36, note: 'One per line: Place - Distance. e.g. Airport - 25 km' },
  ] },
  { title: 'Project Page Content', color: 'FFF0C040', cols: [
    { key: 'about',       header: 'About the Project',       width: 50, note: 'Leave a blank line between paragraphs.' },
    { key: 'whyConsider', header: 'Why Consider This Project', width: 40, note: 'One point per line.' },
    { key: 'video',       header: 'Video Link',              width: 28, note: 'YouTube link.' },
  ] },
];
const COLUMNS = SECTIONS.flatMap(s => s.cols);

// Header text (letters/digits only, lower case) -> field key. Includes the names used in
// the original "All Assetz Projects" sheet so that file still imports.
const ALIASES = {
  name: ['projectname', 'name', 'project'],
  type: ['type', 'projecttype'],
  status: ['status'],
  zone: ['zone'],
  location: ['addresslocation', 'address', 'location'],
  landmark: ['landmark'],
  mapLink: ['googlemapslink', 'maplink', 'map', 'googlemaps'],
  featured: ['featured'],
  developer: ['buildername', 'builder', 'developer', 'builderdeveloper'],
  price: ['price', 'pricerange'],
  pricePerSqft: ['basepricesqft', 'basepricepersqft', 'baseprice', 'pricepersqft', 'pricesqft'],
  area: ['saleablearea', 'area', 'size'],
  totalArea: ['landparcel', 'totalarea', 'landarea'],
  towers: ['towers'],
  units: ['noofunits', 'units', 'numberofunits', 'totalunits'],
  possession: ['possession'],
  handover: ['handover'],
  availability: ['availability', 'avaliability'],
  rera: ['reranumber', 'rera'],
  approval: ['approval'],
  katha: ['katha'],
  unitType: ['unittype', 'unittypes'],
  configs: ['configurations', 'configuration', 'projectconfigurations'],
  usps: ['uspshighlights', 'usps', 'usp', 'highlights'],
  amenities: ['amenities'],
  nearby: ['locationconnectivity', 'connectivity', 'nearby'],
  about: ['abouttheproject', 'aboutproject', 'about'],
  whyConsider: ['whyconsiderthisproject', 'whyconsider'],
  video: ['videolink', 'video'],
};

const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
const clean = (s) => String(s ?? '').replace(/&amp;/g, '&').replace(/[ \t\u00a0]+/g, ' ').replace(/ *\n */g, '\n').trim();

function cellText(v) {
  if (v == null) return '';
  if (v instanceof Date) return `${MONTHS[v.getUTCMonth()]} ${v.getUTCFullYear()}`;
  if (typeof v === 'object') {
    if (Array.isArray(v.richText)) return clean(v.richText.map(r => r.text).join(''));
    if ('result' in v) return cellText(v.result);
    if ('text' in v) return cellText(v.text);
    if ('hyperlink' in v) return clean(v.hyperlink);
    return '';
  }
  return clean(v);
}

// Excel stores a typed date such as "Mar 2022" as a serial number (e.g. 44621)
const fixDate = (t) => {
  if (!(/^\d{5}$/.test(t) && +t > 30000 && +t < 60000)) return t;
  const d = new Date(Math.round((+t - 25569) * 86400 * 1000));
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

const money = (t) => {
  const m = t.match(/^â‚¹?\s*(\d[\d,]*(?:\.\d+)?)\s*\/?-?\s*(?:\/-)?$/);
  return m ? `â‚¹${Number(m[1].replace(/,/g, '')).toLocaleString('en-IN')}` : t;
};

// "2.04 cr onwards*" -> "â‚¹2.04 Cr onwards"
const tidyPrice = (t) => {
  const s = t.replace(/\*+$/, '').replace(/\bcr\b\.?/i, 'Cr').trim();
  return /^\d/.test(s) ? `â‚¹${s}` : s;
};

const toZone = (t) => ZONES.find(z => t.toLowerCase().includes(z.toLowerCase())) || '';

const toKatha = (t) => {
  if (/no\s*katha/i.test(t)) return 'No Katha';
  const m = t.match(/^\s*([abe])\s*katha/i);
  return m ? `${m[1].toUpperCase()} Katha` : '';
};

const toType = (type, unit) => {
  const s = `${type} ${unit}`.toLowerCase();
  if (/villa/.test(s)) return 'Villa';
  if (/plot|land/.test(s)) return 'Plot';
  if (/commercial|office|retail|shop/.test(s)) return 'Commercial';
  if (/residential/.test(type.toLowerCase()) && !/apartment|flat/.test(s)) return 'Residential';
  return 'Apartment';
};

const toStatus = (t) => STATUS.find(s => s.toLowerCase() === t.toLowerCase()) || '';

const lines = (t) =>
  String(t || '')
    .split(/\r?\n|(?:^|\s)\d{1,2}[).]\s+/)
    .map(s => s.replace(/^[\s\-â€¢*]+/, '').replace(/^\d{1,2}[).]\s+/, '').trim())
    .filter(Boolean);

// "3 bhk & 4 BHK" -> ["3 BHK", "4 BHK"];  "3,4 BHK" -> ["3 BHK", "4 BHK"]
function unitTypes(t) {
  return t.split(/&|,|\/|\band\b/i)
    .map(s => s.trim().replace(/\s+/g, ' '))
    .filter(Boolean)
    .map(s => {
      if (/^\d+(\.\d+)?$/.test(s)) return `${s} BHK`;
      if (/\d\s*bhk?\b/i.test(s)) return s.replace(/(\d)\s*bhk?\b/i, '$1 BHK');
      return s.charAt(0).toUpperCase() + s.slice(1);
    });
}

// "3 BHK | 1670 sq.ft | â‚¹2.04 Cr; 4 BHK | 2400 sq.ft | â‚¹2.9 Cr"
function parseConfigs(t) {
  return String(t || '').split(/;|\n/).map(s => s.trim()).filter(Boolean).map(row => {
    const [bhk = '', size = '', price = ''] = row.split('|').map(x => x.trim());
    return { bhk, size, price };
  });
}

const parseNearby = (t) => String(t || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean).map(l => {
  const m = l.match(/^(.*?)\s+[-â€“:]\s+(.*)$/);
  return m ? { place: m[1].trim(), distance: m[2].trim() } : { place: l, distance: '' };
});

const urls = (t) => String(t || '').split(/[\s,;]+/).filter(u => /^(https?:\/\/|\/uploads\/)/.test(u));

async function loadWorkbook() {
  const mod = await import('exceljs');
  return (mod.default || mod).Workbook;
}

// â”€â”€ Export / template â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const SAMPLE = {
  name: 'Sample Project (delete this row)', type: 'Apartment', status: 'Ongoing', zone: 'East',
  location: 'Whitefield, Bangalore', landmark: 'Near Whitefield Metro', mapLink: '', featured: 'No',
  developer: 'Sample Builder',
  price: 'â‚¹2.04 Cr onwards', pricePerSqft: 'â‚¹9,500', area: '1670 - 2400 sq.ft', totalArea: '10 Acres', towers: '5',
  units: '600', possession: 'Dec 2028', availability: '120 units available', rera: '', approval: 'BBMP', katha: 'A Katha',
  configs: '3 BHK | 1670 sq.ft | â‚¹2.04 Cr; 4 BHK | 2400 sq.ft | â‚¹2.9 Cr',
  usps: 'No common walls\nNear metro\nVastu compliant', amenities: 'Gym, Swimming Pool, Clubhouse',
  nearby: 'Whitefield Metro - 2 km\nAirport - 35 km',
  about: 'Write a few paragraphs about the project here.', whyConsider: 'Prime location\nLow density',
};

const fromProject = (p) => ({
  name: p.name, type: p.type, status: p.status, zone: p.zone, location: p.location, landmark: p.landmark,
  mapLink: p.mapLink, featured: p.featured ? 'Yes' : 'No',
  developer: p.developer,
  price: p.price, pricePerSqft: p.pricePerSqft, area: p.area, totalArea: p.totalArea, towers: p.towers,
  units: p.units, possession: p.possession, availability: p.availability, rera: p.rera,
  approval: p.approval, katha: p.katha,
  configs: (p.configs || []).map(c => [c.bhk, c.size, c.price].join(' | ')).join('; '),
  usps: (p.highlights || []).join('\n'), amenities: (p.amenities || []).join(', '),
  nearby: (p.nearby || []).map(n => (n.distance ? `${n.place} - ${n.distance}` : n.place)).join('\n'),
  about: p.about, whyConsider: (p.whyConsider || []).join('\n'), video: p.video,
});

export async function exportProjects(projects, { template = false } = {}) {
  const Workbook = await loadWorkbook();
  const wb = new Workbook();
  const ws = wb.addWorksheet('Projects');
  const thin = { style: 'thin', color: { argb: 'FFBBBBBB' } };
  const box = { top: thin, left: thin, bottom: thin, right: thin };

  ws.columns = COLUMNS.map(c => ({ key: c.key, width: c.width }));

  // Row 1: section bands. Row 2: column headers (with hover notes).
  let col = 1;
  SECTIONS.forEach(s => {
    const start = col; const end = col + s.cols.length - 1;
    if (end > start) ws.mergeCells(1, start, 1, end);
    const cell = ws.getCell(1, start);
    cell.value = s.title;
    cell.font = { bold: true, size: 12, color: { argb: 'FF0D0D0D' } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    for (let c = start; c <= end; c++) ws.getCell(1, c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: s.color } };
    s.cols.forEach((cd, i) => {
      const h = ws.getCell(2, start + i);
      h.value = cd.header;
      h.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      h.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0D0D0D' } };
      h.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      h.border = box;
      if (cd.note) h.note = cd.note;
    });
    col = end + 1;
  });
  ws.getRow(1).height = 22;
  ws.getRow(2).height = 30;
  ws.views = [{ state: 'frozen', xSplit: 1, ySplit: 2 }];

  const rows = template ? [SAMPLE] : projects.map(fromProject);
  rows.forEach(r => {
    const row = ws.addRow(COLUMNS.map(c => r[c.key] ?? ''));
    row.alignment = { vertical: 'top', wrapText: true };
    row.eachCell({ includeEmpty: true }, c => { c.border = box; });
  });
  if (template) ws.getRow(3).font = { italic: true, color: { argb: 'FF777777' } };

  // Dropdown lists on the first 500 rows
  COLUMNS.forEach((cd, i) => {
    if (!cd.list) return;
    for (let r = 3; r <= 500; r++) {
      ws.getCell(r, i + 1).dataValidation = {
        type: 'list', allowBlank: true, formulae: [`"${cd.list.join(',')}"`],
        showErrorMessage: !cd.free, errorTitle: 'Pick from the list', error: `Choose: ${cd.list.join(', ')}`,
      };
    }
  });

  // Instructions sheet
  const help = wb.addWorksheet('How to fill');
  help.columns = [{ width: 28 }, { width: 90 }];
  help.addRow(['How to use this sheet']).font = { bold: true, size: 14 };
  [
    ['', ''],
    ['Add projects', 'Fill one project per row on the "Projects" sheet, then use Import on the admin Projects page.'],
    ['Required', 'Only Project Name, Address / Location and Price are required. Leave any other cell empty if you do not have it.'],
    ['Adding more later', 'Keep using the same sheet. On import, only projects whose name is not on the website yet are added. Projects already added are skipped and never changed. To change an existing project, edit it in the admin form.'],
    ['Several lines in one cell', 'Press Alt+Enter inside the cell for a new line (USPs, Location & Connectivity, Why Consider).'],
    ['Configurations', 'Unit type | Size | Price, separated by semicolons. Example: 3 BHK | 1670 sq.ft | â‚¹2.04 Cr; 4 BHK | 2168 sq.ft | â‚¹2.6 Cr'],
    ['Images and logo', 'Not part of this sheet. Upload the project images and builder logo in the project form after importing.'],
    ['Sample row', 'Row 3 of the template is only an example. Delete it before importing.'],
    ['', ''],
    ['Column', 'Meaning / allowed values'],
    ...COLUMNS.map(c => [c.header, c.note || (c.list ? `One of: ${c.list.join(', ')}` : '')]),
  ].forEach(r => { help.addRow(r).alignment = { vertical: 'top', wrapText: true }; });
  help.getRow(11).font = { bold: true };

  const buf = await wb.xlsx.writeBuffer();
  const url = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = template ? 'Projects Template.xlsx' : `Projects ${new Date().toISOString().slice(0, 10)}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

// â”€â”€ Import â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Returns { projects: [...], skipped: [{ row, reason }] }
export async function parseProjectsFile(file) {
  const Workbook = await loadWorkbook();
  const wb = new Workbook();
  await wb.xlsx.load(await file.arrayBuffer());

  // Find the sheet + header row that contains a "Project Name" column
  let sheet = null; let headerRow = 0; let colMap = {};
  for (const ws of wb.worksheets) {
    for (let r = 1; r <= Math.min(ws.rowCount, 10) && !sheet; r++) {
      const map = {};
      ws.getRow(r).eachCell((cell, c) => {
        const h = norm(cellText(cell.value));
        const key = Object.keys(ALIASES).find(k => ALIASES[k].includes(h));
        if (key && !(key in map)) map[key] = c;
      });
      if (map.name) { sheet = ws; headerRow = r; colMap = map; }
    }
    if (sheet) break;
  }
  if (!sheet) throw new Error('No "Project Name" column found. Download the template and use its column names.');

  const projects = []; const skipped = [];
  for (let r = headerRow + 1; r <= sheet.rowCount; r++) {
    const row = sheet.getRow(r);
    const get = (k) => (colMap[k] ? cellText(row.getCell(colMap[k]).value) : '');
    const name = get('name');
    if (!name) { if (row.hasValues) skipped.push({ row: r, reason: 'No project name' }); continue; }
    if (/^sample project/i.test(name)) { skipped.push({ row: r, reason: 'sample row' }); continue; }

    const unit = get('unitType');
    // Keep the Type exactly as typed; the category for website filters is worked out from it
    const type = get('type') || toType('', unit);
    const configs = get('configs')
      ? parseConfigs(get('configs'))
      : unitTypes(unit).map(bhk => ({ bhk, size: '', price: '' }));
    const featuredText = get('featured');

    projects.push({
      name,
      type, category: CAT[toType(type, unit)],
      status: toStatus(get('status')),
      zone: toZone(get('zone')),
      location: get('location') || 'Bangalore',
      landmark: get('landmark'),
      mapLink: get('mapLink'),
      ...(featuredText ? { featured: /^(y|yes|true|1)$/i.test(featuredText) } : {}),
      developer: get('developer'),
      price: tidyPrice(get('price')) || 'On Request',
      pricePerSqft: money(get('pricePerSqft')),
      area: get('area'),
      totalArea: get('totalArea'),
      towers: get('towers'),
      units: get('units'),
      possession: fixDate(get('possession')) || fixDate(get('handover')),
      availability: get('availability'),
      rera: get('rera'),
      approval: get('approval'),
      katha: toKatha(get('katha')),
      configs,
      highlights: lines(get('usps')),
      amenities: get('amenities').split(/,|\n/).map(s => s.trim()).filter(Boolean),
      nearby: parseNearby(get('nearby')),
      about: get('about'),
      whyConsider: lines(get('whyConsider')),
      video: get('video'),
      _row: r,
    });
  }
  return { projects, skipped };
}
