/* ==========================================================================
   WebGIS & Profil Wilayah — Kecamatan Kemangkon, Kabupaten Purbalingga
   Apple Maps / iOS Glassmorphism Style • Powered by Leaflet + GeoJSONP
   ========================================================================== */

(function () {
  'use strict';

  // ------------------------------------------------------------------------
  // 1. KONFIGURASI UTAMA
  // ------------------------------------------------------------------------
  const CONFIG = {
    namaKecamatan: 'Kemangkon',
    kabupaten: 'Purbalingga',
    provinsi: 'Jawa Tengah',
    kdcpum: '33.03.01',
    sumberData: 'Data GIS Kec. Kemangkon & OSM',

    desaOrder: ['Gambarsari', 'Kalialang', 'Karangtengah', 'Muntang', 'Sumilir'],

    // Palet warna iOS System Colors untuk 5 Desa Detail + 14 Desa Lainnya
    desaColors: {
      // 5 Desa Detail
      Gambarsari: '#FF2D55',   // iOS Pink
      Kalialang: '#AF52DE',    // iOS Purple
      Karangtengah: '#007AFF', // iOS Blue
      Muntang: '#FF9500',      // iOS Orange
      Sumilir: '#34C759',      // iOS Green
      // 14 Desa Lainnya (warna pastel/muted harmonis)
      Bakulan: '#64748B',
      Bokol: '#0EA5E9',
      Jetis: '#14B8A6',
      Karangkemiri: '#8B5CF6',
      Kedungbenda: '#EC4899',
      Kedunglegok: '#F59E0B',
      Kemangkon: '#6366F1',
      Majasem: '#10B981',
      Majatengah: '#06B6D4',
      Panican: '#F43F5E',
      Pegandekan: '#84CC16',
      Pelumutan: '#A855F7',
      Senon: '#EAB308',
      Toyareka: '#3B82F6',
    },

    // Kategori Fasilitas & POI (Point)
    poiCategories: {
      Pendidikan: {
        color: '#2563EB',
        label: 'Pendidikan',
        svg: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
      },
      Ibadah: {
        color: '#059669',
        label: 'Tempat Ibadah',
        svg: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
      },
      Kesehatan: {
        color: '#DC2626',
        label: 'Kesehatan',
        svg: '<path d="M12 6v12M6 12h12"/>',
      },
      Pemerintahan: {
        color: '#4F46E5',
        label: 'Pemerintahan',
        svg: '<path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2 2 7h20Z"/>',
      },
      Ekonomi: {
        color: '#D97706',
        label: 'Usaha & Ekonomi',
        svg: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
      },
      Umum: {
        color: '#0891B2',
        label: 'Fasilitas & Lainnya',
        svg: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
      },
    },

    // Ambang Zoom Otomatis:
    // - Zoom < 15.5  -> Tampil Poligon 5 Desa (+ label), sembunyikan detail
    // - Zoom >= 15.5 -> Poligon 5 Desa HILANG, muncul Bangunan (Poly), Jalan (Line), Area RW, & Point
    detailZoomThreshold: 15.5,
    labelsMaxZoomHide: 11.5,

    // Mode Analisis (Choropleth) 5-Step Ramps
    choroplethModes: {
      admin: {
        label: 'Administrasi',
        legendTitle: '5 Desa (Kec. Kemangkon)',
      },
      density: {
        label: 'Kepadatan Penduduk',
        legendTitle: 'Kepadatan Penduduk 19 Desa (jiwa/km²)',
        colors: ['#FFF3CD', '#FFCC80', '#FF9800', '#E65100', '#B71C1C'],
        breaks: [800, 1100, 1400, 1800],
        minLabel: 'Rendah (< 800)',
        maxLabel: 'Tinggi (≥ 1.800/km²)',
      },
      buildings: {
        label: 'Sebaran Bangunan',
        legendTitle: 'Jumlah Bangunan (OSM)',
        colors: ['#E8F5E9', '#A5D6A7', '#66BB6A', '#2E7D32', '#1B5E20'],
        breaks: [400, 500, 600, 700],
        minLabel: '< 400 unit',
        maxLabel: '≥ 700 unit',
      },
      poi: {
        label: 'Sebaran Fasilitas',
        legendTitle: 'Jumlah Titik / POI',
        colors: ['#E3F2FD', '#90CAF9', '#42A5F5', '#1565C0', '#0D47A1'],
        breaks: [6, 7, 10, 20],
        minLabel: '≤ 5 titik',
        maxLabel: '≥ 20 titik',
      },
    },

    // Daftar layer jaringan jalan (menghindari duplikasi data_petaNJ_7 terhadap Nama_Jalan_9)
    roadLayerDefs: [
      { id: 'utama_kt', label: 'Jalan Utama & Sungai', desa: 'Karangtengah', varName: 'json_Nama_Jalan_9', color: '#007AFF', propName: 'NamaJalan' },
      { id: 'rt_kt', label: 'Jalan RT (Karangtengah)', desa: 'Karangtengah', varName: 'json_Jalan_RT_8', color: '#38BDF8', propName: 'JalanRT' },
      { id: 'osm_kt', label: 'Jalan & Sungai OSM (KT)', desa: 'Karangtengah', varName: 'json_areaKarangtengah_line_12', color: '#2563EB', propName: 'name' },
      { id: 'osm_gambarsari', label: 'Jalan & Sungai Gambarsari', desa: 'Gambarsari', varName: 'json_areaGambarsari_line_23', color: '#FF2D55', propName: 'name' },
      { id: 'osm_kalialang', label: 'Jalan & Sungai Kalialang', desa: 'Kalialang', varName: 'json_areaKalialang_line_20', color: '#AF52DE', propName: 'name' },
      { id: 'osm_muntang', label: 'Jalan & Sungai Muntang', desa: 'Muntang', varName: 'json_areaMuntang_line_17', color: '#FF9500', propName: 'name' },
      { id: 'osm_sumilir', label: 'Jalan & Sungai Sumilir', desa: 'Sumilir', varName: 'json_areaSumilir_line_19', color: '#34C759', propName: 'name' },
    ],

    // Daftar layer bangunan OSM per desa
    buildingLayerDefs: [
      { desa: 'Gambarsari', varName: 'json_areaGambarsari_poly_25' },
      { desa: 'Kalialang', varName: 'json_areaKalialang_poly_22' },
      { desa: 'Karangtengah', varName: 'json_areaKarangtengah_poly_14' },
      { desa: 'Muntang', varName: 'json_areaMuntang_poly_15' },
      { desa: 'Sumilir', varName: 'json_areaSumilir_poly_18' },
    ],
  };

  // ------------------------------------------------------------------------
  // 2. UTILITAS GEOMETRI & FORMAT
  // ------------------------------------------------------------------------
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatNumberID(num, decimals) {
    if (num === null || num === undefined || isNaN(num)) return '-';
    return Number(num).toLocaleString('id-ID', {
      minimumFractionDigits: decimals || 0,
      maximumFractionDigits: decimals || 0,
    });
  }

  function haversineMeters(c1, c2) {
    const R = 6371000;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(c2[1] - c1[1]);
    const dLon = toRad(c2[0] - c1[0]);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(c1[1])) * Math.cos(toRad(c2[1])) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function computeLineLengthMeters(geom) {
    if (!geom) return 0;
    const lines =
      geom.type === 'LineString'
        ? [geom.coordinates]
        : geom.type === 'MultiLineString'
          ? geom.coordinates
          : [];
    let total = 0;
    for (const line of lines) {
      for (let i = 1; i < line.length; i++) {
        total += haversineMeters(line[i - 1], line[i]);
      }
    }
    return total;
  }

  function ringAreaM2(ring) {
    if (!ring || ring.length < 3) return 0;
    const lat0 = (ring[0][1] * Math.PI) / 180;
    const kx = 111320 * Math.cos(lat0);
    const ky = 110574;
    let sum = 0;
    for (let i = 0; i < ring.length - 1; i++) {
      sum += ring[i][0] * kx * (ring[i + 1][1] * ky) - ring[i + 1][0] * kx * (ring[i][1] * ky);
    }
    return Math.abs(sum) / 2;
  }

  function computePolyAreaM2(geom) {
    if (!geom) return 0;
    const polys =
      geom.type === 'Polygon'
        ? [geom.coordinates]
        : geom.type === 'MultiPolygon'
          ? geom.coordinates
          : [];
    let total = 0;
    for (const poly of polys) {
      if (poly[0]) total += ringAreaM2(poly[0]);
      for (let h = 1; h < poly.length; h++) total -= ringAreaM2(poly[h]);
    }
    return total;
  }

  function classifyPoi(name, props) {
    const raw = String(name || '').toLowerCase();
    const amenity = String((props && props.amenity) || '').toLowerCase();
    const shop = String((props && props.shop) || '').toLowerCase();

    if (/mim|sdn|sd n|smp|sekolah|pustaka|tk |paud/.test(raw) || /school|library|kindergarten/.test(amenity)) {
      return 'Pendidikan';
    }
    if (/masjid|mushola|musholla|gereja/.test(raw) || /place_of_worship/.test(amenity)) {
      return 'Ibadah';
    }
    if (/puskesmas|klinik|posyandu|apotek|rs /.test(raw) || /hospital|clinic|pharmacy/.test(amenity)) {
      return 'Kesehatan';
    }
    if (/balai|kantor|kades|rt|rw/.test(raw) && !/rumah_rt|rumah_rw/.test(raw) || /townhall|government/.test(amenity)) {
      return 'Pemerintahan';
    }
    if (/toko|kopi|konter|agen|warung|selipan|pasar|kios/.test(raw) || shop) {
      return 'Ekonomi';
    }
    return 'Umum';
  }

  function prettyPoiName(name) {
    if (!name) return 'Titik Tanpa Nama';
    return String(name).replace(/_/g, ' ').replace(/BalaiDesa/gi, 'Balai Desa').replace(/RumahSaya/gi, 'Rumah Saya').trim();
  }

  // ------------------------------------------------------------------------
  // 3. AGREGASI DATA SPASIAL & STATISTIK KECAMATAN KEMANGKON
  // ------------------------------------------------------------------------
  const kecData = window.json_data_petabatas_kec_1 || null;
  const desaSources = {
    Gambarsari: window.json_DesaGambarsari_2,
    Kalialang: window.json_DesaKalialang_3,
    Sumilir: window.json_DesaSumilir_4,
    Muntang: window.json_DesaMuntang_5,
    Karangtengah: window.json_DesaKarangtengah_6,
  };

  const kecLuasKm2 =
    kecData && kecData.features && kecData.features[0]
      ? Number(kecData.features[0].properties.LUASWH) ||
        computePolyAreaM2(kecData.features[0].geometry) / 1e6
      : 48.46;

  // Gabungkan semua titik (Point) dari 3 file GeoJSONP aktif
  const allPoiFeatures = [];
  function ingestPoints(geojson, desa, sourceLabel, nameKey) {
    if (!geojson || !Array.isArray(geojson.features)) return;
    geojson.features.forEach((f, idx) => {
      if (!f.geometry || f.geometry.type !== 'Point') return;
      const p = f.properties || {};
      const rawName = p[nameKey] || p.name || p.Point || p.amenity || p.shop || 'Titik ' + (idx + 1);
      const cleanName = prettyPoiName(rawName);
      const category = classifyPoi(rawName, p);
      allPoiFeatures.push({
        type: 'Feature',
        geometry: f.geometry,
        properties: Object.assign({}, p, {
          _name: cleanName,
          _category: category,
          _desa: desa,
          _source: sourceLabel,
        }),
      });
    });
  }
  ingestPoints(window.json_Point_Karangtengah_11, 'Karangtengah', 'Point Lokal Karangtengah', 'Point');
  ingestPoints(window.json_areaKarangtengah_point_13, 'Karangtengah', 'Point OSM Karangtengah', 'name');
  ingestPoints(window.json_areaMuntang_point_16, 'Muntang', 'Point Desa Muntang', 'name');
  ingestPoints(window.json_areaSumilir_point_26, 'Sumilir', 'Point Desa Sumilir', 'name');
  ingestPoints(window.json_areaKalialang_point_21, 'Kalialang', 'Point Desa Kalialang', 'name');
  ingestPoints(window.json_areaGambarsari_point_24, 'Gambarsari', 'Point Desa Gambarsari', 'name');

  // Area & RW Polygon Karangtengah
  const areaPolyData = window.json_Poly_Karangtengah_10 || { type: 'FeatureCollection', features: [] };

  // Hitung statistik per desa (5 desa detail + 14 desa lainnya = 19 desa)
  const desaLainData = window.json_Batas14DesaLainnya_27 || { type: 'FeatureCollection', features: [] };
  const desaLainOrder = [];
  const desaLainFeatureByName = {};
  const statsByDesa = {};

  CONFIG.desaOrder.forEach((nama) => {
    const fc = desaSources[nama];
    const feat = fc && fc.features && fc.features[0] ? fc.features[0] : null;
    const props = feat ? feat.properties || {} : {};
    const areaHa = feat ? computePolyAreaM2(feat.geometry) / 10000 : 0;
    const areaKm2 = areaHa / 100;
    const penduduk = Number(props.JumlahPenduduk || 0);
    statsByDesa[nama] = {
      name: nama,
      isDetail: true,
      feature: feat,
      luasHa: areaHa,
      luasKm2: areaKm2,
      penduduk: penduduk,
      kepadatan: areaKm2 > 0 ? Math.round(penduduk / areaKm2) : 0,
      poiCount: 0,
      poiByCategory: {},
      roadSegments: 0,
      roadKm: 0,
      buildingCount: 0,
      areaPolyCount: nama === 'Karangtengah' ? (areaPolyData.features || []).length : 0,
    };
  });

  (desaLainData.features || []).forEach((feat) => {
    const props = feat.properties || {};
    const nama = props.NAMOBJ || 'Tanpa Nama';
    desaLainOrder.push(nama);
    desaLainFeatureByName[nama] = feat;
    const areaHa = computePolyAreaM2(feat.geometry) / 10000;
    const areaKm2 = areaHa / 100;
    const penduduk = Number(props.JumlahPenduduk || 0);
    statsByDesa[nama] = {
      name: nama,
      isDetail: false,
      feature: feat,
      luasHa: areaHa,
      luasKm2: areaKm2,
      penduduk: penduduk,
      kepadatan: areaKm2 > 0 ? Math.round(penduduk / areaKm2) : 0,
      poiCount: 0,
      poiByCategory: {},
      roadSegments: 0,
      roadKm: 0,
      buildingCount: 0,
      areaPolyCount: 0,
    };
  });
  desaLainOrder.sort();
  const allDesaOrder = [...CONFIG.desaOrder, ...desaLainOrder];

  // Hitung Point per desa
  allPoiFeatures.forEach((f) => {
    const d = f.properties._desa;
    const k = f.properties._category;
    if (statsByDesa[d]) {
      statsByDesa[d].poiCount += 1;
      statsByDesa[d].poiByCategory[k] = (statsByDesa[d].poiByCategory[k] || 0) + 1;
    }
  });

  // Hitung Line (Jalan & Sungai) per layer & per desa
  let totalRoadSegments = 0;
  let totalRoadMeters = 0;
  const roadStatsById = {};
  CONFIG.roadLayerDefs.forEach((def) => {
    const fc = window[def.varName];
    const feats = fc && Array.isArray(fc.features) ? fc.features : [];
    const meters = feats.reduce((acc, f) => acc + computeLineLengthMeters(f.geometry), 0);
    roadStatsById[def.id] = { count: feats.length, km: meters / 1000 };
    totalRoadSegments += feats.length;
    totalRoadMeters += meters;
    if (statsByDesa[def.desa]) {
      statsByDesa[def.desa].roadSegments += feats.length;
      statsByDesa[def.desa].roadKm += meters / 1000;
    }
  });

  // Hitung Bangunan (Polygon OSM) per desa
  let totalBuildings = 0;
  CONFIG.buildingLayerDefs.forEach((def) => {
    const fc = window[def.varName];
    const count = fc && Array.isArray(fc.features) ? fc.features.length : 0;
    totalBuildings += count;
    if (statsByDesa[def.desa]) {
      statsByDesa[def.desa].buildingCount = count;
    }
  });

  const totalAreaPoly = (areaPolyData.features || []).length;
  const totalPoints = allPoiFeatures.length;
  const totalLines = totalRoadSegments;
  const totalPolygons = 1 + allDesaOrder.length + totalAreaPoly + totalBuildings;
  const totalPenduduk = Object.values(statsByDesa).reduce((s, x) => s + x.penduduk, 0);
  const totalPenduduk5Desa = CONFIG.desaOrder.reduce((s, n) => s + (statsByDesa[n] ? statsByDesa[n].penduduk : 0), 0);
  const totalLuasAllDesaHa = Object.values(statsByDesa).reduce((s, x) => s + x.luasHa, 0);

  // ------------------------------------------------------------------------
  // 4. INISIALISASI PETA LEAFLET & BASEMAP
  // ------------------------------------------------------------------------
  const map = L.map('map', {
    zoomControl: false,
    preferCanvas: true,
    minZoom: 11,
    maxZoom: 21,
    zoomSnap: 0.5,
    zoomDelta: 0.5,
    wheelPxPerZoomLevel: 90,
    wheelDebounceTime: 40,
  });

  const canvasRenderer = L.canvas({ padding: 0.5 });

  map.createPane('pane-kecamatan').style.zIndex = 390;
  map.createPane('pane-desa').style.zIndex = 400;
  map.createPane('pane-area-poly').style.zIndex = 410;
  map.createPane('pane-buildings').style.zIndex = 415;
  map.createPane('pane-roads').style.zIndex = 425;
  map.createPane('pane-poi').style.zIndex = 450;

  const googleAttribution = '&copy; Google Maps';
  const googleSubdomains = ['mt0', 'mt1', 'mt2', 'mt3'];
  const basemaps = {
    google_roadmap: L.tileLayer(
      'https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      { maxNativeZoom: 20, maxZoom: 21, subdomains: googleSubdomains, attribution: googleAttribution }
    ),
    google_terrain: L.tileLayer(
      'https://{s}.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
      { maxNativeZoom: 20, maxZoom: 21, subdomains: googleSubdomains, attribution: googleAttribution }
    ),
    google_satellite: L.tileLayer(
      'https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
      { maxNativeZoom: 20, maxZoom: 21, subdomains: googleSubdomains, attribution: googleAttribution }
    ),
    google_hybrid: L.tileLayer(
      'https://{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
      { maxNativeZoom: 20, maxZoom: 21, subdomains: googleSubdomains, attribution: googleAttribution }
    ),
  };

  let activeBasemapKey = 'google_roadmap';
  basemaps.google_roadmap.addTo(map);

  L.control.scale({
    position: 'bottomleft',
    imperial: false,
    metric: true,
    maxWidth: 120,
  }).addTo(map);

  function getPopupOptions() {
    const isMobile = window.innerWidth < 768;
    return {
      maxWidth: isMobile ? Math.min(290, window.innerWidth - 44) : 290,
      autoPanPaddingTopLeft: isMobile ? L.point(16, 60) : L.point(385, 24),
      autoPanPaddingBottomRight: isMobile ? L.point(24, 180) : L.point(64, 36),
    };
  }

  function isDarkMode() {
    return activeBasemapKey === 'google_satellite' || activeBasemapKey === 'google_hybrid';
  }

  // ------------------------------------------------------------------------
  // 5. STATE LAYER & VARIABEL INTERAKSI
  // ------------------------------------------------------------------------
  const layerState = {
    kecamatan: true,
    desa: true,
    desaLain: true,
    poi: true,
    areaPoly: true,
    buildings: true,
    roads: {},
  };
  CONFIG.roadLayerDefs.forEach((def) => {
    layerState.roads[def.id] = true;
  });

  let activeChoropleth = 'admin';
  let selectedDesa = null;
  let poiDesaFilter = null;
  const activePoiCategories = new Set(Object.keys(CONFIG.poiCategories));

  // ------------------------------------------------------------------------
  // 6. SCALE CALCULATOR & HELPER
  // ------------------------------------------------------------------------
  function getCurrentMapScale() {
    const center = map.getCenter();
    const zoom = map.getZoom();
    // 96 DPI standard: 1 inch = 0.0254 m
    const metersPerPixel =
      (156543.03392 * Math.cos((center.lat * Math.PI) / 180)) / Math.pow(2, zoom);
    return Math.round((metersPerPixel * 96) / 0.0254);
  }

  function getZoomForScale(targetScale) {
    const lat = map.getCenter().lat;
    const metersPerPixel = (targetScale * 0.0254) / 96;
    const rawZoom = Math.log2(
      (156543.03392 * Math.cos((lat * Math.PI) / 180)) / metersPerPixel
    );
    return Math.min(map.getMaxZoom(), Math.max(map.getMinZoom(), Math.ceil(rawZoom * 2) / 2));
  }

  function formatScaleText(denom) {
    if (denom >= 1000) return '1 : ' + formatNumberID(Math.round(denom / 100) * 100);
    return '1 : ' + formatNumberID(denom);
  }

  // ------------------------------------------------------------------------
  // 7. PEMBANGUNAN LAYER OPERASIONAL
  // ------------------------------------------------------------------------

  // 7A. Batas Kecamatan
  const kecamatanLayer = L.geoJSON(kecData, {
    pane: 'pane-kecamatan',
    interactive: false,
    style: function () {
      return {
        color: isDarkMode() ? '#F5F5F7' : '#1C1C1E',
        weight: 2.5,
        dashArray: '8 6',
        opacity: 0.85,
        fillColor: isDarkMode() ? '#FFFFFF' : '#1C1C1E',
        fillOpacity: 0.03,
      };
    },
  }).addTo(map);

  // 7B. Batas 5 Desa (dengan Label Pill & Choropleth)
  function getChoroplethColor(desaName) {
    const st = statsByDesa[desaName];
    if (!st) return '#007AFF';
    if (activeChoropleth === 'admin') return CONFIG.desaColors[desaName] || '#007AFF';
    const mode = CONFIG.choroplethModes[activeChoropleth];
    let val = 0;
    if (activeChoropleth === 'density') val = st.kepadatan;
    else if (activeChoropleth === 'buildings') val = st.buildingCount;
    else if (activeChoropleth === 'poi') val = st.poiCount;
    for (let i = 0; i < mode.breaks.length; i++) {
      if (val < mode.breaks[i]) return mode.colors[i];
    }
    return mode.colors[mode.colors.length - 1];
  }

  function getDesaStyle(desaName) {
    const st = statsByDesa[desaName];
    const isDetail = st ? st.isDetail : true;
    const isSel = selectedDesa === desaName;
    const fill = getChoroplethColor(desaName);
    const stroke = activeChoropleth === 'admin'
      ? (isDetail ? fill : (isDarkMode() ? '#CBD5E1' : '#64748B'))
      : (isDarkMode() ? '#F5F5F7' : '#1C1C1E');

    // Mode Bangunan/Fasilitas hanya punya data detail di 5 desa inti
    const hasMetric =
      activeChoropleth === 'admin' ||
      activeChoropleth === 'density' ||
      isDetail;

    return {
      color: isSel ? '#FFFFFF' : stroke,
      weight: isSel ? 3.5 : (isDetail ? 2 : 1.2),
      dashArray: !isDetail && activeChoropleth === 'admin' && !isSel ? '4 3' : null,
      opacity: isSel ? 1 : (isDetail ? 0.92 : 0.72),
      fillColor: hasMetric ? fill : (isDarkMode() ? '#334155' : '#94A3B8'),
      fillOpacity: isSel
        ? (activeChoropleth === 'admin' ? 0.36 : 0.72)
        : !hasMetric
          ? 0.10
          : activeChoropleth === 'admin'
            ? (isDetail ? 0.20 : 0.08)
            : (isDetail || activeChoropleth === 'density' ? 0.56 : 0.12),
    };
  }

  const desaLayersByName = {};
  const desaGroup = L.layerGroup().addTo(map);
  const desaLainGroup = L.layerGroup().addTo(map);

  function bindDesaInteractions(nama, lyr, isDetail) {
    lyr.eachLayer(function (layer) {
      const dotColor = CONFIG.desaColors[nama] || '#64748B';
      layer.bindTooltip(
        '<span class="desa-label-inner' + (isDetail ? '' : ' desa-label-other') + '">' +
          '<span style="width:' + (isDetail ? 8 : 6) + 'px;height:' + (isDetail ? 8 : 6) + 'px;border-radius:9999px;background:' + dotColor + ';flex-shrink:0;"></span>' +
          '<span>' + escapeHtml(nama) + '</span>' +
        '</span>',
        {
          permanent: true,
          direction: 'center',
          className: 'desa-label-pill',
        }
      );

      layer.on('mouseover', function () {
        if (selectedDesa !== nama) {
          layer.setStyle({
            weight: 3,
            fillOpacity: activeChoropleth === 'admin' ? (isDetail ? 0.30 : 0.18) : 0.68,
          });
        }
        const navEl = document.querySelector('.desa-nav-item[data-desa="' + nama + '"]');
        if (navEl) navEl.classList.add('is-map-hovered');
      });
      layer.on('mouseout', function () {
        if (selectedDesa !== nama) {
          layer.setStyle(getDesaStyle(nama));
        }
        const navEl = document.querySelector('.desa-nav-item[data-desa="' + nama + '"]');
        if (navEl) navEl.classList.remove('is-map-hovered');
      });
      layer.on('click', function () {
        selectDesa(nama, true);
      });
    });
  }

  CONFIG.desaOrder.forEach((nama) => {
    const fc = desaSources[nama];
    if (!fc) return;
    const lyr = L.geoJSON(fc, {
      pane: 'pane-desa',
      style: () => getDesaStyle(nama),
    });
    bindDesaInteractions(nama, lyr, true);
    desaLayersByName[nama] = lyr;
    desaGroup.addLayer(lyr);
  });

  desaLainOrder.forEach((nama) => {
    const feat = desaLainFeatureByName[nama];
    if (!feat) return;
    const lyr = L.geoJSON(feat, {
      pane: 'pane-desa',
      style: () => getDesaStyle(nama),
    });
    bindDesaInteractions(nama, lyr, false);
    desaLayersByName[nama] = lyr;
    desaLainGroup.addLayer(lyr);
  });

  function refreshBoundaryStyles() {
    kecamatanLayer.setStyle({
      color: isDarkMode() ? '#F5F5F7' : '#1C1C1E',
      weight: 2.5,
      dashArray: '8 6',
      opacity: 0.85,
      fillColor: isDarkMode() ? '#FFFFFF' : '#1C1C1E',
      fillOpacity: 0.03,
    });
    allDesaOrder.forEach((nama) => {
      if (desaLayersByName[nama]) {
        desaLayersByName[nama].setStyle(getDesaStyle(nama));
      }
    });
  }

  // 7C. Area & RW Polygon Karangtengah
  function getAreaPolyColor(label) {
    const t = String(label || '').toLowerCase();
    if (t.includes('sawah')) return '#22C55E';
    if (t.includes('makam')) return '#64748B';
    if (t.includes('lap')) return '#10B981';
    if (t.includes('balai')) return '#2563EB';
    if (t.includes('rumah')) return '#F59E0B';
    return '#6366F1';
  }

  const areaPolyLayer = L.geoJSON(areaPolyData, {
    pane: 'pane-area-poly',
    style: function (feature) {
      const label = feature.properties && feature.properties.Polygon;
      const col = getAreaPolyColor(label);
      return {
        color: col,
        weight: 1.5,
        opacity: 0.9,
        fillColor: col,
        fillOpacity: 0.25,
      };
    },
    onEachFeature: function (feature, layer) {
      const label = prettyPoiName((feature.properties && feature.properties.Polygon) || 'Area');
      const col = getAreaPolyColor(label);
      const areaHa = computePolyAreaM2(feature.geometry) / 10000;
      layer.bindTooltip(escapeHtml(label), {
        sticky: true,
        className: 'webgis-tooltip',
        direction: 'top',
      });
      layer.bindPopup(
        '<div style="background:' + col + ';color:#fff;padding:12px 14px;">' +
          '<div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;opacity:.88;">Area / RW &bull; Polygon</div>' +
          '<div style="font-size:15px;font-weight:800;margin-top:2px;">' + escapeHtml(label) + '</div>' +
        '</div>' +
        '<div style="padding:11px 14px;font-size:12px;line-height:1.55;">' +
          '<div><strong>Desa:</strong> Karangtengah</div>' +
          '<div><strong>Luas Perkiraan:</strong> ' + formatNumberID(areaHa, 2) + ' Ha (' + formatNumberID(areaHa * 10000, 0) + ' m²)</div>' +
        '</div>',
        getPopupOptions()
      );
    },
  });

  // 7D. Bangunan OSM (5 Desa, Canvas Renderer untuk Performa 60fps)
  const buildingLayersByDesa = {};
  const buildingsGroup = L.layerGroup();
  CONFIG.buildingLayerDefs.forEach((def) => {
    const fc = window[def.varName];
    if (!fc || !Array.isArray(fc.features)) return;
    const col = CONFIG.desaColors[def.desa] || '#64748B';
    const lyr = L.geoJSON(fc, {
      pane: 'pane-buildings',
      renderer: canvasRenderer,
      style: function () {
        return {
          color: isDarkMode() ? '#94A3B8' : '#334155',
          weight: 0.7,
          opacity: 0.72,
          fillColor: col,
          fillOpacity: 0.42,
        };
      },
      onEachFeature: function (feature, layer) {
        const p = feature.properties || {};
        const name = p.name || 'Bangunan (' + (p.building || 'yes') + ')';
        const areaM2 = computePolyAreaM2(feature.geometry);
        layer.on('click', function () {
          layer.bindPopup(
            '<div style="background:#475569;color:#fff;padding:11px 14px;">' +
              '<div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;opacity:.88;">Bangunan &bull; Polygon OSM</div>' +
              '<div style="font-size:14px;font-weight:800;margin-top:2px;">' + escapeHtml(name) + '</div>' +
            '</div>' +
            '<div style="padding:11px 14px;font-size:12px;line-height:1.55;">' +
              '<div><strong>Desa:</strong> ' + escapeHtml(def.desa) + '</div>' +
              '<div><strong>Tipe:</strong> ' + escapeHtml(p.building || 'Bangunan') + '</div>' +
              '<div><strong>Luas Tapak:</strong> ' + formatNumberID(areaM2, 0) + ' m²</div>' +
              (p.osm_id ? '<div style="font-size:10.5px;opacity:.7;margin-top:4px;">OSM ID: ' + escapeHtml(p.osm_id) + '</div>' : '') +
            '</div>',
            getPopupOptions()
          ).openPopup();
        });
      },
    });
    buildingLayersByDesa[def.desa] = lyr;
    buildingsGroup.addLayer(lyr);
  });

  // 7E. Jaringan Jalan & Sungai (Line)
  const roadLayersById = {};
  const roadsGroup = L.layerGroup();

  function formatRoadLabel(props, propName) {
    const raw = (props && (props[propName] || props.NamaJalan || props.JalanRT || props.name)) || '';
    if (raw) return String(raw);
    if (props && props.waterway) return 'Sungai / Saluran (' + props.waterway + ')';
    if (props && props.railway) return 'Jalur Rel (' + props.railway + ')';
    if (props && props.highway) return 'Jalan ' + props.highway;
    return 'Ruas Jalan';
  }

  CONFIG.roadLayerDefs.forEach((def) => {
    const fc = window[def.varName];
    if (!fc || !Array.isArray(fc.features)) return;
    const lyr = L.geoJSON(fc, {
      pane: 'pane-roads',
      style: function (feature) {
        const p = feature.properties || {};
        const label = formatRoadLabel(p, def.propName);
        const isRiver = Boolean(p.waterway) || /sungai|kali/i.test(label);
        const isRail = Boolean(p.railway);
        const isUtama = /utama/i.test(label) || /primary|secondary|tertiary/.test(p.highway || '');
        if (isRiver) {
          return {
            color: '#0EA5E9',
            weight: p.waterway === 'river' ? 4.5 : 3,
            opacity: 0.92,
            dashArray: p.waterway === 'river' ? null : '6 4',
          };
        }
        if (isRail) {
          return {
            color: isDarkMode() ? '#E2E8F0' : '#334155',
            weight: 2.5,
            opacity: 0.9,
            dashArray: '8 5',
          };
        }
        return {
          color: def.color,
          weight: isUtama ? 4.2 : 2.6,
          opacity: 0.92,
        };
      },
      onEachFeature: function (feature, layer) {
        const p = feature.properties || {};
        const label = formatRoadLabel(p, def.propName);
        const isRiver = Boolean(p.waterway) || /sungai|kali/i.test(label);
        const isRail = Boolean(p.railway);
        const headerBg = isRiver ? '#0284C7' : isRail ? '#334155' : def.color;
        const typeLabel = isRiver ? 'Sungai / Saluran &bull; Line' : isRail ? 'Jalur Rel &bull; Line' : 'Jaringan Jalan &bull; Line';
        const lenM = computeLineLengthMeters(feature.geometry);
        layer.bindTooltip(escapeHtml(label), {
          sticky: true,
          className: 'webgis-tooltip',
          direction: 'top',
        });
        layer.bindPopup(
          '<div style="background:' + headerBg + ';color:#fff;padding:11px 14px;">' +
            '<div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;opacity:.88;">' + typeLabel + '</div>' +
            '<div style="font-size:14.5px;font-weight:800;margin-top:2px;">' + escapeHtml(label) + '</div>' +
          '</div>' +
          '<div style="padding:11px 14px;font-size:12px;line-height:1.55;">' +
            '<div><strong>Desa:</strong> ' + escapeHtml(def.desa) + '</div>' +
            '<div><strong>Lapisan:</strong> ' + escapeHtml(def.label) + '</div>' +
            '<div><strong>Panjang:</strong> ' + (lenM >= 1000 ? formatNumberID(lenM / 1000, 2) + ' km' : formatNumberID(lenM, 0) + ' m') + '</div>' +
          '</div>',
          getPopupOptions()
        );
      },
    });
    roadLayersById[def.id] = lyr;
  });

  // 7F. Fasilitas & POI (Point) dengan Inline SVG Pin
  const poiGroup = L.layerGroup();
  const poiMarkerRefs = [];

  function createPoiIcon(category) {
    const cfg = CONFIG.poiCategories[category] || CONFIG.poiCategories.Umum;
    return L.divIcon({
      className: 'poi-marker-wrap',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -14],
      html:
        '<div class="poi-marker-circle" style="background:' + cfg.color + ';">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
            cfg.svg +
          '</svg>' +
        '</div>',
    });
  }

  allPoiFeatures.forEach((feat) => {
    const coords = feat.geometry.coordinates;
    const p = feat.properties;
    const catCfg = CONFIG.poiCategories[p._category] || CONFIG.poiCategories.Umum;
    const marker = L.marker([coords[1], coords[0]], {
      pane: 'pane-poi',
      icon: createPoiIcon(p._category),
    });

    marker.bindTooltip(escapeHtml(p._name), {
      direction: 'top',
      offset: [0, -14],
      className: 'webgis-tooltip',
    });

    const extraRows = [];
    if (p.addr_stree) extraRows.push('<div><strong>Alamat:</strong> ' + escapeHtml(p.addr_stree) + '</div>');
    if (p.operator) extraRows.push('<div><strong>Pengelola:</strong> ' + escapeHtml(p.operator) + '</div>');
    if (p.opening_ho) extraRows.push('<div><strong>Jam Buka:</strong> ' + escapeHtml(p.opening_ho) + '</div>');
    if (p.sumber_koordinat) extraRows.push('<div><strong>Koordinat:</strong> ' + escapeHtml(p.sumber_koordinat) + '</div>');

    marker.bindPopup(
      '<div style="background:' + catCfg.color + ';color:#fff;padding:12px 14px;">' +
        '<div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;opacity:.88;">' + escapeHtml(catCfg.label) + ' &bull; Point</div>' +
        '<div style="font-size:14.5px;font-weight:800;margin-top:2px;line-height:1.25;">' + escapeHtml(p._name) + '</div>' +
      '</div>' +
      '<div style="padding:11px 14px;font-size:12px;line-height:1.55;">' +
        '<div><strong>Desa:</strong> ' + escapeHtml(p._desa) + '</div>' +
        '<div><strong>Sumber:</strong> ' + escapeHtml(p._source) + '</div>' +
        extraRows.join('') +
        '<div style="font-size:10.5px;opacity:.7;margin-top:5px;">' + coords[1].toFixed(5) + ', ' + coords[0].toFixed(5) + '</div>' +
      '</div>',
      getPopupOptions()
    );

    poiMarkerRefs.push({ marker: marker, feature: feat });
  });

  function renderFilteredPois() {
    poiGroup.clearLayers();
    poiMarkerRefs.forEach((item) => {
      const cat = item.feature.properties._category;
      const desa = item.feature.properties._desa;
      if (!activePoiCategories.has(cat)) return;
      if (poiDesaFilter && desa !== poiDesaFilter) return;
      poiGroup.addLayer(item.marker);
    });
  }
  renderFilteredPois();

  // ------------------------------------------------------------------------
  // 8. SINKRONISASI VISIBILITAS LAYER BERDASARKAN ZOOM
  //    - Zoom < 15.5  : Tampilkan poligon 5 Desa, sembunyikan Bangunan/Line/Area/Point
  //    - Zoom >= 15.5 : Poligon 5 Desa HILANG, tampilkan Bangunan (Poly), Jalan (Line), Area RW, & Point
  // ------------------------------------------------------------------------
  function setLayerVisibility(lyr, show) {
    if (!lyr) return;
    if (show && !map.hasLayer(lyr)) map.addLayer(lyr);
    else if (!show && map.hasLayer(lyr)) map.removeLayer(lyr);
  }

  function isDetailZoom() {
    return map.getZoom() >= CONFIG.detailZoomThreshold;
  }

  function syncScaleDependentLayers() {
    const zoom = map.getZoom();
    const scale = getCurrentMapScale();
    const detailMode = isDetailZoom();

    document.getElementById('scale-readout-text').textContent =
      'z' + formatNumberID(zoom, zoom % 1 === 0 ? 0 : 1) + ' • ' + formatScaleText(scale);

    // Label desa hanya muncul saat zoom out dan poligon desa tampil
    document.body.classList.toggle(
      'labels-zoom-hidden',
      detailMode || zoom < CONFIG.labelsMaxZoomHide
    );

    // Update Zoom In / Zoom Out disabled state
    document.getElementById('btn-zoom-in').disabled = zoom >= map.getMaxZoom();
    document.getElementById('btn-zoom-out').disabled = zoom <= map.getMinZoom();

    // Batas Kecamatan selalu mengikuti switch-nya
    setLayerVisibility(kecamatanLayer, layerState.kecamatan);

    // Saat zoom IN (>= 15.5): poligon 19 desa HILANG, layer detail MUNCUL
    setLayerVisibility(desaGroup, layerState.desa && !detailMode);
    setLayerVisibility(desaLainGroup, layerState.desaLain && !detailMode);
    setLayerVisibility(poiGroup, layerState.poi && detailMode);
    setLayerVisibility(areaPolyLayer, layerState.areaPoly && detailMode);
    setLayerVisibility(buildingsGroup, layerState.buildings && detailMode);

    let anyRoadChecked = false;
    CONFIG.roadLayerDefs.forEach((def) => {
      const checked = Boolean(layerState.roads[def.id]);
      if (checked) anyRoadChecked = true;
      setLayerVisibility(roadLayersById[def.id], checked && detailMode);
    });

    const anyDetailChecked =
      layerState.poi || layerState.areaPoly || layerState.buildings || anyRoadChecked;

    const scalePill = document.getElementById('scale-readout');
    scalePill.classList.toggle('is-over-limit', !detailMode && anyDetailChecked);

    document.querySelectorAll('.scale-hint-badge').forEach((badge) => {
      const key = badge.dataset.layerZoom;
      if (key === 'desa') {
        badge.classList.toggle('is-zoom-hidden', layerState.desa && detailMode);
      } else if (key === 'desaLain') {
        badge.classList.toggle('is-zoom-hidden', layerState.desaLain && detailMode);
      } else {
        const isChecked =
          key === 'poi'
            ? layerState.poi
            : key === 'areaPoly'
              ? layerState.areaPoly
              : key === 'roads'
                ? anyRoadChecked
                : key === 'buildings'
                  ? layerState.buildings
                  : false;
        badge.classList.toggle('is-zoom-hidden', isChecked && !detailMode);
      }
    });
  }

  map.on('zoomend moveend', syncScaleDependentLayers);

  function ensureDetailZoom(label) {
    if (!isDetailZoom()) {
      map.flyTo(map.getCenter(), 16, { duration: 0.65 });
      showToast('Zoom In ke z16: poligon desa disembunyikan, menampilkan ' + label);
    }
  }

  // ------------------------------------------------------------------------
  // 9. TOAST NOTIFICATION
  // ------------------------------------------------------------------------
  let toastTimer = null;
  function showToast(message, durationMs) {
    const el = document.getElementById('ios-toast');
    if (!el) return;
    el.textContent = message;
    el.classList.remove('is-hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.add('is-hidden');
    }, durationMs || 2600);
  }

  // ------------------------------------------------------------------------
  // 10. RENDER STATISTIK, DAFTAR DESA, DETAIL CARD, & LEGENDA
  // ------------------------------------------------------------------------
  function renderSummaryStats() {
    document.getElementById('stat-jml-desa').textContent = allDesaOrder.length + ' Desa';
    document.getElementById('stat-luas-kec').textContent = formatNumberID(kecLuasKm2, 2) + ' km²';
    document.getElementById('stat-panjang-jalan').textContent =
      formatNumberID(totalRoadMeters / 1000, 2) + ' km';
    document.getElementById('stat-jml-poi').textContent = formatNumberID(totalPoints) + ' Titik';
    document.getElementById('stat-penduduk').textContent = formatNumberID(totalPenduduk) + ' Jiwa';

    document.getElementById('stat-total-point').textContent = formatNumberID(totalPoints) + ' Titik';
    document.getElementById('stat-total-line').textContent = formatNumberID(totalLines) + ' Ruas';
    document.getElementById('stat-total-poly').textContent = formatNumberID(totalPolygons) + ' Poly';

    document.getElementById('stat-luas-5desa').textContent =
      allDesaOrder.length + ' desa (' + formatNumberID(totalLuasAllDesaHa, 0) + ' Ha)';

    document.getElementById('subtitle-poi-count').textContent =
      formatNumberID(totalPoints) + ' Titik (5 Desa Detail)';
    document.getElementById('subtitle-area-poly-count').textContent =
      formatNumberID(totalAreaPoly) + ' Poligon (RW, Sawah, Makam)';
    document.getElementById('subtitle-roads-count').textContent =
      formatNumberID(totalLines) + ' Ruas (' + formatNumberID(totalRoadMeters / 1000, 2) + ' km)';
    document.getElementById('subtitle-buildings-count').textContent =
      formatNumberID(totalBuildings) + ' Poligon Bangunan OSM';
  }

  function renderDesaNavList() {
    const container = document.getElementById('desa-nav-list');
    function rowHtml(nama) {
      const st = statsByDesa[nama];
      const col = CONFIG.desaColors[nama] || '#64748B';
      const rightBadge = st.isDetail
        ? formatNumberID(st.buildingCount) + ' bgn'
        : formatNumberID(st.penduduk) + ' jiwa';
      return (
        '<button type="button" data-desa="' + escapeHtml(nama) + '" class="desa-nav-item ios-row w-full flex items-center justify-between gap-2.5 px-3 py-2 text-left cursor-pointer">' +
          '<div class="flex items-center gap-2.5 min-w-0">' +
            '<span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:' + col + ';box-shadow:0 0 0 3px ' + col + '22;"></span>' +
            '<div class="min-w-0">' +
              '<div class="text-[12.5px] font-semibold ios-text-primary truncate">' + escapeHtml(nama) + '</div>' +
              '<div class="text-[10.5px] ios-text-secondary truncate">' +
                formatNumberID(st.luasHa, 1) + ' Ha &bull; ' + formatNumberID(st.penduduk) + ' jiwa' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="flex items-center gap-1.5 shrink-0">' +
            '<span class="text-[10px] font-semibold ios-text-tertiary">' + rightBadge + '</span>' +
            '<i data-lucide="chevron-right" class="w-3.5 h-3.5 ios-text-tertiary"></i>' +
          '</div>' +
        '</button>'
      );
    }

    container.innerHTML =
      '<div class="px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-wider ios-text-tertiary ios-hairline-b" style="background:var(--ios-field-bg);">5 Desa Detail Lengkap</div>' +
      CONFIG.desaOrder.map(rowHtml).join('') +
      '<div class="px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-wider ios-text-tertiary ios-hairline-t ios-hairline-b" style="background:var(--ios-field-bg);">14 Desa Lainnya (Batas &amp; Penduduk)</div>' +
      desaLainOrder.map(rowHtml).join('');

    container.querySelectorAll('.desa-nav-item').forEach((btn) => {
      const nama = btn.dataset.desa;
      btn.addEventListener('mouseenter', () => {
        if (desaLayersByName[nama] && selectedDesa !== nama) {
          desaLayersByName[nama].setStyle({ weight: 3, fillOpacity: activeChoropleth === 'admin' ? 0.28 : 0.68 });
        }
      });
      btn.addEventListener('mouseleave', () => {
        if (desaLayersByName[nama] && selectedDesa !== nama) {
          desaLayersByName[nama].setStyle(getDesaStyle(nama));
        }
      });
      btn.addEventListener('click', () => selectDesa(nama, true));
    });
  }

  function renderPoiCategoryChips() {
    const box = document.getElementById('poi-category-chips');
    const counts = {};
    allPoiFeatures.forEach((f) => {
      const c = f.properties._category;
      counts[c] = (counts[c] || 0) + 1;
    });
    box.innerHTML = Object.keys(CONFIG.poiCategories)
      .filter((k) => counts[k] > 0)
      .map((k) => {
        const cfg = CONFIG.poiCategories[k];
        const active = activePoiCategories.has(k);
        return (
          '<button type="button" data-cat="' + escapeHtml(k) + '" class="poi-chip' + (active ? ' active' : '') + '">' +
            '<span class="poi-chip-dot" style="background:' + cfg.color + ';"></span>' +
            '<span>' + escapeHtml(cfg.label) + ' (' + counts[k] + ')</span>' +
          '</button>'
        );
      })
      .join('');

    box.querySelectorAll('.poi-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const cat = chip.dataset.cat;
        if (activePoiCategories.has(cat)) activePoiCategories.delete(cat);
        else activePoiCategories.add(cat);
        chip.classList.toggle('active', activePoiCategories.has(cat));
        renderFilteredPois();
        syncScaleDependentLayers();
      });
    });
  }

  function renderRoadSublist() {
    const list = document.getElementById('roads-sublist');
    list.innerHTML = CONFIG.roadLayerDefs
      .map((def) => {
        const rs = roadStatsById[def.id];
        return (
          '<label class="flex items-center justify-between gap-2 px-1.5 py-1.5 rounded-lg hover:bg-black/5 cursor-pointer">' +
            '<div class="flex items-center gap-2 min-w-0">' +
              '<span class="w-4 h-1 rounded-full shrink-0" style="background:' + def.color + ';"></span>' +
              '<div class="min-w-0">' +
                '<div class="text-[11.5px] font-semibold ios-text-primary truncate">' + escapeHtml(def.label) + '</div>' +
                '<div class="text-[10px] ios-text-secondary">' + rs.count + ' ruas &bull; ' + formatNumberID(rs.km, 2) + ' km</div>' +
              '</div>' +
            '</div>' +
            '<span class="ios-switch" style="transform:scale(0.86);">' +
              '<input type="checkbox" class="toggle-road-item" data-road-id="' + def.id + '"' + (layerState.roads[def.id] ? ' checked' : '') + ' />' +
              '<span class="ios-switch-track"></span>' +
            '</span>' +
          '</label>'
        );
      })
      .join('');

    list.querySelectorAll('.toggle-road-item').forEach((inp) => {
      inp.addEventListener('change', () => {
        const id = inp.dataset.roadId;
        layerState.roads[id] = inp.checked;
        if (inp.checked) ensureDetailZoom('Jaringan Jalan');
        syncRoadMasterCheckbox();
        syncScaleDependentLayers();
        updateLegend();
        updateDetailActionButtons();
      });
    });
    syncRoadMasterCheckbox();
  }

  function syncRoadMasterCheckbox() {
    const master = document.getElementById('toggle-roads-all');
    const vals = Object.values(layerState.roads);
    const onCount = vals.filter(Boolean).length;
    master.checked = onCount === vals.length && vals.length > 0;
    master.indeterminate = onCount > 0 && onCount < vals.length;
  }

  function updateLegend() {
    const content = document.getElementById('legend-content');
    const parts = [];

    if (activeChoropleth === 'admin') {
      parts.push('<div class="text-[10px] font-semibold ios-text-tertiary uppercase tracking-wide mb-1">5 Desa Detail</div>');
      CONFIG.desaOrder.forEach((nama) => {
        parts.push(
          '<div class="flex items-center gap-2">' +
            '<span class="choropleth-legend-swatch" style="background:' + CONFIG.desaColors[nama] + ';"></span>' +
            '<span class="ios-text-primary font-medium truncate">' + escapeHtml(nama) + '</span>' +
          '</div>'
        );
      });
      if (layerState.desaLain) {
        parts.push(
          '<div class="flex items-center gap-2 pt-0.5">' +
            '<span class="choropleth-legend-swatch" style="background:rgba(148,163,184,0.28);border-style:dashed;border-color:#64748B;"></span>' +
            '<span class="ios-text-secondary truncate">14 Desa Lainnya (Batas)</span>' +
          '</div>'
        );
      }
    } else {
      const m = CONFIG.choroplethModes[activeChoropleth];
      parts.push(
        '<div class="choropleth-legend-ramp">' +
          '<div class="text-[10px] font-semibold ios-text-secondary">' + escapeHtml(m.legendTitle) + '</div>' +
          '<div class="choropleth-legend-bar">' +
            m.colors.map((c) => '<span style="background:' + c + ';"></span>').join('') +
          '</div>' +
          '<div class="choropleth-legend-labels">' +
            '<span>' + escapeHtml(m.minLabel) + '</span>' +
            '<span>' + escapeHtml(m.maxLabel) + '</span>' +
          '</div>' +
        '</div>'
      );
    }

    if (layerState.kecamatan) {
      parts.push(
        '<div class="flex items-center gap-2 pt-1.5 mt-1 ios-hairline-t">' +
          '<span style="width:14px;border-top:2.5px dashed ' + (isDarkMode() ? '#F5F5F7' : '#1C1C1E') + ';flex-shrink:0;"></span>' +
          '<span class="ios-text-secondary">Batas Kecamatan</span>' +
        '</div>'
      );
    }
    if (layerState.poi) {
      parts.push(
        '<div class="flex items-center gap-2">' +
          '<span style="width:10px;height:10px;border-radius:9999px;background:#007AFF;border:1.5px solid #fff;flex-shrink:0;"></span>' +
          '<span class="ios-text-secondary">Fasilitas &amp; POI (' + totalPoints + ' titik)</span>' +
        '</div>'
      );
    }
    if (Object.values(layerState.roads).some(Boolean)) {
      parts.push(
        '<div class="flex items-center gap-2">' +
          '<span style="width:14px;height:3px;border-radius:99px;background:#FF9500;flex-shrink:0;"></span>' +
          '<span class="ios-text-secondary">Jaringan Jalan / Sungai</span>' +
        '</div>'
      );
    }
    if (layerState.areaPoly) {
      parts.push(
        '<div class="flex items-center gap-2">' +
          '<span class="choropleth-legend-swatch" style="background:#22C55E;"></span>' +
          '<span class="ios-text-secondary">Area RW &amp; Lahan (20 poly)</span>' +
        '</div>'
      );
    }
    if (layerState.buildings) {
      parts.push(
        '<div class="flex items-center gap-2">' +
          '<span class="choropleth-legend-swatch" style="background:#64748B;"></span>' +
          '<span class="ios-text-secondary">Bangunan OSM (' + formatNumberID(totalBuildings) + ')</span>' +
        '</div>'
      );
    }

    content.innerHTML = parts.join('');
  }

  function updateDetailActionButtons() {
    if (!selectedDesa) return;
    const st = statsByDesa[selectedDesa];
    const btnPoi = document.getElementById('detail-show-poi-btn');
    const btnRoads = document.getElementById('detail-show-roads-btn');
    const btnBldg = document.getElementById('detail-show-buildings-btn');

    btnPoi.disabled = st.poiCount === 0;
    btnPoi.setAttribute('aria-pressed', String(layerState.poi && poiDesaFilter === selectedDesa));

    const desaRoadIds = CONFIG.roadLayerDefs.filter((d) => d.desa === selectedDesa).map((d) => d.id);
    btnRoads.disabled = desaRoadIds.length === 0;
    btnRoads.setAttribute('aria-pressed', String(desaRoadIds.some((id) => layerState.roads[id])));

    btnBldg.disabled = st.buildingCount === 0;
    btnBldg.setAttribute('aria-pressed', String(layerState.buildings));
  }

  function selectDesa(nama, flyToBounds) {
    const st = statsByDesa[nama];
    if (!st) return;
    selectedDesa = nama;
    refreshBoundaryStyles();

    document.querySelectorAll('.desa-nav-item').forEach((el) => {
      el.classList.toggle('is-selected', el.dataset.desa === nama);
    });

    document.getElementById('detail-title').textContent = 'Desa ' + nama;
    document.getElementById('detail-subtitle').textContent = 'Kecamatan Kemangkon • Kab. Purbalingga';
    document.getElementById('detail-luas-ha').textContent = formatNumberID(st.luasHa, 2) + ' Ha';
    document.getElementById('detail-luas-km2').textContent = formatNumberID(st.luasKm2, 2) + ' km²';
    document.getElementById('detail-penduduk').textContent = formatNumberID(st.penduduk) + ' Jiwa';
    document.getElementById('detail-kepadatan').textContent = formatNumberID(st.kepadatan) + ' /km²';
    document.getElementById('detail-poi-count').textContent = formatNumberID(st.poiCount) + ' Titik';
    document.getElementById('detail-road-stats').textContent =
      formatNumberID(st.roadSegments) + ' ruas (' + formatNumberID(st.roadKm, 2) + ' km)';
    document.getElementById('detail-building-count').textContent = formatNumberID(st.buildingCount) + ' Unit';

    const areaRow = document.getElementById('detail-area-row');
    if (st.areaPolyCount > 0) {
      areaRow.classList.remove('hidden');
      document.getElementById('detail-area-count').textContent = st.areaPolyCount + ' Poligon';
    } else {
      areaRow.classList.add('hidden');
    }

    const breakdown = document.getElementById('detail-poi-breakdown');
    const cats = Object.keys(st.poiByCategory);
    if (cats.length > 0) {
      breakdown.innerHTML =
        '<div class="text-[10.5px] font-semibold uppercase tracking-wider ios-text-secondary">Kategori Fasilitas &amp; POI</div>' +
        '<div class="flex flex-wrap gap-1.5">' +
          cats.map((k) => {
            const cfg = CONFIG.poiCategories[k] || CONFIG.poiCategories.Umum;
            return (
              '<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ios-field">' +
                '<span class="w-2 h-2 rounded-full" style="background:' + cfg.color + ';"></span>' +
                escapeHtml(cfg.label) + ': ' + st.poiByCategory[k] +
              '</span>'
            );
          }).join('') +
        '</div>';
    } else {
      breakdown.innerHTML = '';
    }

    updateDetailActionButtons();

    const detailPanel = document.getElementById('detail-panel');
    detailPanel.classList.remove('is-hidden');
    document.body.classList.add('mobile-detail-open');
    closeBasemapPopover();

    if (flyToBounds && desaLayersByName[nama]) {
      const b = desaLayersByName[nama].getBounds();
      const isMobile = window.innerWidth < 768;
      map.flyToBounds(b, {
        paddingTopLeft: isMobile ? [20, 48] : [388, 36],
        paddingBottomRight: isMobile ? [20, 260] : [360, 48],
        duration: 0.7,
        maxZoom: 15,
      });
    }
  }

  function dismissDetailPanel() {
    selectedDesa = null;
    refreshBoundaryStyles();
    document.querySelectorAll('.desa-nav-item').forEach((el) => el.classList.remove('is-selected'));
    document.getElementById('detail-panel').classList.add('is-hidden');
    document.body.classList.remove('mobile-detail-open');
  }

  function populateProfileModal() {
    document.getElementById('modal-luas-kec').textContent = formatNumberID(kecLuasKm2, 2) + ' km²';
    document.getElementById('modal-total-cakupan').textContent = formatNumberID(totalLuasAllDesaHa, 2) + ' Ha';
    const pendEl = document.getElementById('modal-total-penduduk');
    if (pendEl) pendEl.textContent = formatNumberID(totalPenduduk) + ' jiwa';
    document.getElementById('modal-total-point').textContent = formatNumberID(totalPoints) + ' titik (point)';
    document.getElementById('modal-total-line').textContent = formatNumberID(totalLines) + ' ruas (line)';
    document.getElementById('modal-total-poly').textContent = formatNumberID(totalPolygons) + ' poligon';

    const metaCards = [
      { label: 'Kode Wilayah (KDCPUM)', value: CONFIG.kdcpum },
      { label: 'Luas Kecamatan', value: formatNumberID(kecLuasKm2, 2) + ' km²' },
      { label: 'Jumlah Desa', value: allDesaOrder.length + ' Desa (5 detail)' },
      { label: 'Total Penduduk', value: formatNumberID(totalPenduduk) + ' Jiwa' },
      { label: 'Total Titik / Ruas', value: formatNumberID(totalPoints) + ' pt / ' + formatNumberID(totalLines) + ' ln' },
      { label: 'Total Poligon', value: formatNumberID(totalPolygons) + ' Poligon' },
    ];
    document.getElementById('modal-meta-grid').innerHTML = metaCards
      .map(
        (c) =>
          '<div class="ios-group p-3">' +
            '<div class="text-[10px] font-semibold uppercase tracking-wide ios-text-tertiary">' + escapeHtml(c.label) + '</div>' +
            '<div class="text-[14px] font-bold ios-text-primary mt-0.5">' + escapeHtml(c.value) + '</div>' +
          '</div>'
      )
      .join('');

    const tbody = document.getElementById('modal-desa-table');
    const sortedAll = [...allDesaOrder].sort((a, b) => a.localeCompare(b));
    const rows = sortedAll.map((nama) => {
      const st = statsByDesa[nama];
      return (
        '<tr class="hover:bg-black/5">' +
          '<td class="px-3 py-2 font-semibold flex items-center gap-2">' +
            '<span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:' + (CONFIG.desaColors[nama] || '#64748B') + ';"></span>' +
            escapeHtml(nama) +
            (st.isDetail ? '<span class="px-1.5 py-0.5 rounded text-[9px] font-bold ios-field ios-blue-text">Detail</span>' : '') +
          '</td>' +
          '<td class="px-3 py-2 text-right">' + formatNumberID(st.luasHa, 2) + '</td>' +
          '<td class="px-3 py-2 text-right">' + formatNumberID(st.penduduk) + '</td>' +
          '<td class="px-3 py-2 text-right">' + formatNumberID(st.kepadatan) + '</td>' +
          '<td class="px-3 py-2 text-right">' + (st.isDetail ? formatNumberID(st.poiCount) : '-') + '</td>' +
          '<td class="px-3 py-2 text-right">' + (st.isDetail ? formatNumberID(st.roadKm, 2) : '-') + '</td>' +
          '<td class="px-3 py-2 text-right">' + (st.isDetail ? formatNumberID(st.areaPolyCount) : '-') + '</td>' +
          '<td class="px-3 py-2 text-right">' + (st.isDetail ? formatNumberID(st.buildingCount) : '-') + '</td>' +
        '</tr>'
      );
    });
    rows.push(
      '<tr class="font-bold ios-hairline-t" style="background:var(--ios-field-bg);">' +
        '<td class="px-3 py-2.5">Total ' + allDesaOrder.length + ' Desa</td>' +
        '<td class="px-3 py-2.5 text-right">' + formatNumberID(totalLuasAllDesaHa, 2) + '</td>' +
        '<td class="px-3 py-2.5 text-right">' + formatNumberID(totalPenduduk) + '</td>' +
        '<td class="px-3 py-2.5 text-right">' + formatNumberID(Math.round(totalPenduduk / (totalLuasAllDesaHa / 100))) + '</td>' +
        '<td class="px-3 py-2.5 text-right">' + formatNumberID(totalPoints) + '</td>' +
        '<td class="px-3 py-2.5 text-right">' + formatNumberID(totalRoadMeters / 1000, 2) + '</td>' +
        '<td class="px-3 py-2.5 text-right">' + formatNumberID(totalAreaPoly) + '</td>' +
        '<td class="px-3 py-2.5 text-right">' + formatNumberID(totalBuildings) + '</td>' +
      '</tr>'
    );
    tbody.innerHTML = rows.join('');
  }

  // ------------------------------------------------------------------------
  // 11. EVENT LISTENERS (KONTROL, ZOOM, BASEMAP, SEARCH, MODAL, MOBILE SHEET)
  // ------------------------------------------------------------------------
  function fitToFullExtent() {
    const targetBounds = kecamatanLayer.getBounds().isValid()
      ? kecamatanLayer.getBounds()
      : desaGroup.getBounds();
    const isMobile = window.innerWidth < 768;
    map.fitBounds(targetBounds, {
      paddingTopLeft: isMobile ? [18, 42] : [388, 28],
      paddingBottomRight: isMobile ? [18, 170] : [64, 36],
      maxZoom: 14.5,
    });
  }

  function closeBasemapPopover() {
    document.getElementById('basemap-popover').classList.add('is-hidden');
    document.getElementById('btn-basemap-popover').setAttribute('aria-expanded', 'false');
  }

  function setSidebarOpen(open) {
    const sidebar = document.getElementById('sidebar-panel');
    sidebar.classList.toggle('is-collapsed', !open);
    document.body.classList.toggle('sidebar-open', open);
    if (!open) {
      sidebar.classList.remove('mobile-expanded');
      document.body.classList.remove('mobile-sheet-expanded');
    }
  }

  // Choropleth switcher
  document.querySelectorAll('.choropleth-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.mode;
      if (!CONFIG.choroplethModes[mode]) return;
      activeChoropleth = mode;
      document.getElementById('choropleth-active-label').textContent = CONFIG.choroplethModes[mode].label;
      document.querySelectorAll('.choropleth-btn').forEach((b) => {
        const active = b.dataset.mode === mode;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      refreshBoundaryStyles();
      updateLegend();
    });
  });

  // Layer toggles
  document.getElementById('toggle-kecamatan').addEventListener('change', (e) => {
    layerState.kecamatan = e.target.checked;
    syncScaleDependentLayers();
    updateLegend();
  });
  document.getElementById('toggle-desa').addEventListener('change', (e) => {
    layerState.desa = e.target.checked;
    syncScaleDependentLayers();
    updateLegend();
  });
  document.getElementById('toggle-desa-lain').addEventListener('change', (e) => {
    layerState.desaLain = e.target.checked;
    syncScaleDependentLayers();
    updateLegend();
  });
  document.getElementById('toggle-poi').addEventListener('change', (e) => {
    layerState.poi = e.target.checked;
    document.getElementById('poi-filter-box').classList.toggle('hidden', !e.target.checked);
    if (e.target.checked) ensureDetailZoom('Fasilitas & POI');
    syncScaleDependentLayers();
    updateLegend();
    updateDetailActionButtons();
  });
  document.getElementById('toggle-area-poly').addEventListener('change', (e) => {
    layerState.areaPoly = e.target.checked;
    if (e.target.checked) {
      if (areaPolyLayer.getBounds().isValid()) {
        map.flyToBounds(areaPolyLayer.getBounds(), { maxZoom: 16.5, padding: [60, 60], duration: 0.65 });
      } else {
        ensureDetailZoom('Area RW & Lahan');
      }
    }
    syncScaleDependentLayers();
    updateLegend();
  });
  document.getElementById('toggle-buildings').addEventListener('change', (e) => {
    layerState.buildings = e.target.checked;
    if (e.target.checked) ensureDetailZoom('Bangunan');
    syncScaleDependentLayers();
    updateLegend();
    updateDetailActionButtons();
  });
  document.getElementById('toggle-roads-all').addEventListener('change', (e) => {
    const on = e.target.checked;
    CONFIG.roadLayerDefs.forEach((def) => {
      layerState.roads[def.id] = on;
    });
    document.querySelectorAll('.toggle-road-item').forEach((inp) => (inp.checked = on));
    if (on) ensureDetailZoom('Jaringan Jalan');
    syncScaleDependentLayers();
    updateLegend();
    updateDetailActionButtons();
  });

  // Expand road sublist
  document.getElementById('btn-expand-roads').addEventListener('click', () => {
    const sublist = document.getElementById('roads-sublist');
    const icon = document.getElementById('icon-expand-roads');
    const isHidden = sublist.classList.toggle('hidden');
    icon.style.transform = isHidden ? '' : 'rotate(90deg)';
  });

  // Scale / zoom hint badges click-to-zoom
  document.querySelectorAll('.scale-hint-badge').forEach((badge) => {
    badge.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const targetZ = Number(badge.dataset.targetZoom || 16);
      map.flyTo(map.getCenter(), targetZ, { duration: 0.6 });
    });
  });

  document.getElementById('scale-readout').addEventListener('click', () => {
    if (isDetailZoom()) {
      map.flyTo(map.getCenter(), 14, { duration: 0.6 });
    } else {
      map.flyTo(map.getCenter(), 16, { duration: 0.6 });
    }
  });

  // Detail card quick action buttons
  document.getElementById('detail-show-poi-btn').addEventListener('click', () => {
    if (!selectedDesa) return;
    const isActive = layerState.poi && poiDesaFilter === selectedDesa;
    if (isActive) {
      poiDesaFilter = null;
      document.getElementById('poi-desa-filter-banner').classList.add('hidden');
      showToast('Filter titik dilepas — menampilkan semua desa.');
    } else {
      poiDesaFilter = selectedDesa;
      layerState.poi = true;
      document.getElementById('toggle-poi').checked = true;
      document.getElementById('poi-filter-box').classList.remove('hidden');
      document.getElementById('poi-desa-filter-banner').classList.remove('hidden');
      document.getElementById('poi-desa-filter-label').textContent = 'Filter: Desa ' + selectedDesa;
      ensureDetailZoom('Titik ' + selectedDesa);
    }
    renderFilteredPois();
    syncScaleDependentLayers();
    updateLegend();
    updateDetailActionButtons();
  });

  document.getElementById('btn-poi-show-all').addEventListener('click', () => {
    poiDesaFilter = null;
    document.getElementById('poi-desa-filter-banner').classList.add('hidden');
    renderFilteredPois();
    updateDetailActionButtons();
  });

  document.getElementById('detail-show-roads-btn').addEventListener('click', () => {
    if (!selectedDesa) return;
    const desaRoadIds = CONFIG.roadLayerDefs.filter((d) => d.desa === selectedDesa).map((d) => d.id);
    const anyOn = desaRoadIds.some((id) => layerState.roads[id]);
    if (!anyOn || !isDetailZoom()) {
      desaRoadIds.forEach((id) => {
        layerState.roads[id] = true;
        const inp = document.querySelector('.toggle-road-item[data-road-id="' + id + '"]');
        if (inp) inp.checked = true;
      });
      ensureDetailZoom('Jalan ' + selectedDesa);
    } else {
      desaRoadIds.forEach((id) => {
        layerState.roads[id] = false;
        const inp = document.querySelector('.toggle-road-item[data-road-id="' + id + '"]');
        if (inp) inp.checked = false;
      });
    }
    syncRoadMasterCheckbox();
    syncScaleDependentLayers();
    updateLegend();
    updateDetailActionButtons();
  });

  document.getElementById('detail-show-buildings-btn').addEventListener('click', () => {
    if (!selectedDesa) return;
    if (!layerState.buildings || !isDetailZoom()) {
      layerState.buildings = true;
      document.getElementById('toggle-buildings').checked = true;
      ensureDetailZoom('Bangunan');
    } else {
      layerState.buildings = false;
      document.getElementById('toggle-buildings').checked = false;
    }
    syncScaleDependentLayers();
    updateLegend();
    updateDetailActionButtons();
  });

  // Zoom In / Zoom Out / Reset / Locate / Fullscreen
  document.getElementById('btn-zoom-in').addEventListener('click', () => map.zoomIn());
  document.getElementById('btn-zoom-out').addEventListener('click', () => map.zoomOut());
  document.getElementById('btn-home-extent').addEventListener('click', () => {
    dismissDetailPanel();
    fitToFullExtent();
  });
  document.getElementById('btn-reset-map').addEventListener('click', () => {
    dismissDetailPanel();
    fitToFullExtent();
  });

  let userLocMarker = null;
  let userLocCircle = null;
  document.getElementById('btn-locate-me').addEventListener('click', () => {
    if (!navigator.geolocation) {
      showToast('Browser tidak mendukung geolokasi.');
      return;
    }
    const btn = document.getElementById('btn-locate-me');
    btn.classList.add('is-locating');
    showToast('Mencari lokasi Anda...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        btn.classList.remove('is-locating');
        btn.classList.add('is-active');
        const latlng = [pos.coords.latitude, pos.coords.longitude];
        if (userLocMarker) map.removeLayer(userLocMarker);
        if (userLocCircle) map.removeLayer(userLocCircle);
        userLocCircle = L.circle(latlng, {
          radius: pos.coords.accuracy,
          color: '#007AFF',
          weight: 1,
          fillColor: '#007AFF',
          fillOpacity: 0.14,
        }).addTo(map);
        userLocMarker = L.marker(latlng, {
          icon: L.divIcon({
            className: 'ios-user-location-wrap',
            iconSize: [24, 24],
            iconAnchor: [12, 12],
            html: '<div class="ios-user-location-pulse"></div><div class="ios-user-location-dot"></div>',
          }),
        }).addTo(map);
        map.flyTo(latlng, 16, { duration: 0.7 });
      },
      () => {
        btn.classList.remove('is-locating');
        showToast('Gagal mendapatkan izin lokasi.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });

  document.getElementById('btn-fullscreen').addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  });

  // Basemap popover
  document.getElementById('btn-basemap-popover').addEventListener('click', (e) => {
    e.stopPropagation();
    const pop = document.getElementById('basemap-popover');
    const isHidden = pop.classList.toggle('is-hidden');
    document.getElementById('btn-basemap-popover').setAttribute('aria-expanded', String(!isHidden));
  });

  document.querySelectorAll('.basemap-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.basemap;
      if (!basemaps[target]) return;
      if (target !== activeBasemapKey) {
        map.removeLayer(basemaps[activeBasemapKey]);
        basemaps[target].addTo(map);
        activeBasemapKey = target;
        document.body.classList.toggle('ios-dark', isDarkMode());
        refreshBoundaryStyles();
        Object.values(buildingLayersByDesa).forEach((lyr) => {
          lyr.setStyle((f) => ({
            color: isDarkMode() ? '#94A3B8' : '#334155',
          }));
        });
        updateLegend();
      }
      document.querySelectorAll('.basemap-btn').forEach((b) => {
        const active = b.dataset.basemap === target;
        b.classList.toggle('active', active);
        b.classList.toggle('border-2', active);
        b.classList.toggle('border-[#007AFF]', active);
        b.classList.toggle('bg-[#007AFF]/10', active);
        b.classList.toggle('border', !active);
        b.classList.toggle('border-black/10', !active);
      });
      closeBasemapPopover();
    });
  });

  // Sidebar & Detail controls
  document.getElementById('btn-toggle-sidebar').addEventListener('click', () => setSidebarOpen(false));
  document.getElementById('btn-reopen-sheet').addEventListener('click', () => {
    if (window.innerWidth < 768) dismissDetailPanel();
    setSidebarOpen(true);
  });
  document.getElementById('btn-sheet-grabber').addEventListener('click', () => {
    const sidebar = document.getElementById('sidebar-panel');
    const expanded = sidebar.classList.toggle('mobile-expanded');
    document.body.classList.toggle('mobile-sheet-expanded', expanded);
  });
  document.getElementById('btn-close-detail').addEventListener('click', dismissDetailPanel);
  document.getElementById('btn-detail-grabber').addEventListener('click', dismissDetailPanel);

  // Legend toggle
  document.getElementById('btn-toggle-legend').addEventListener('click', () => {
    const content = document.getElementById('legend-content');
    const chev = document.getElementById('icon-legend-chevron');
    const hidden = content.classList.toggle('hidden');
    chev.style.transform = hidden ? 'rotate(180deg)' : '';
  });

  // Profile modal
  const profileModal = document.getElementById('profile-modal');
  document.getElementById('btn-open-profile').addEventListener('click', () => {
    profileModal.classList.remove('hidden');
    closeBasemapPopover();
  });
  document.getElementById('btn-close-profile').addEventListener('click', () => {
    profileModal.classList.add('hidden');
  });
  profileModal.addEventListener('click', (e) => {
    if (e.target === profileModal) profileModal.classList.add('hidden');
  });

  // Outside click & Escape
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#basemap-popover') && !e.target.closest('#btn-basemap-popover')) {
      closeBasemapPopover();
    }
    if (!e.target.closest('#sidebar-panel')) {
      document.getElementById('search-results').classList.add('hidden');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeBasemapPopover();
      profileModal.classList.add('hidden');
      document.getElementById('search-results').classList.add('hidden');
    }
  });

  // ------------------------------------------------------------------------
  // 12. LIVE SEARCH (DESA, POINT/POI, AREA/RW, & JALAN)
  // ------------------------------------------------------------------------
  const searchIndex = [];
  allDesaOrder.forEach((nama) => {
    const st = statsByDesa[nama];
    searchIndex.push({
      type: st.isDetail ? 'Desa Detail' : 'Desa',
      title: 'Desa ' + nama,
      subtitle: formatNumberID(st.luasHa, 1) + ' Ha • ' + formatNumberID(st.penduduk) + ' jiwa',
      color: CONFIG.desaColors[nama] || '#64748B',
      action: () => selectDesa(nama, true),
    });
  });

  poiMarkerRefs.forEach((item) => {
    const p = item.feature.properties;
    const catCfg = CONFIG.poiCategories[p._category] || CONFIG.poiCategories.Umum;
    searchIndex.push({
      type: 'Point',
      title: p._name,
      subtitle: catCfg.label + ' • Desa ' + p._desa,
      color: catCfg.color,
      action: () => {
        if (!layerState.poi) {
          layerState.poi = true;
          document.getElementById('toggle-poi').checked = true;
          document.getElementById('poi-filter-box').classList.remove('hidden');
        }
        poiDesaFilter = null;
        document.getElementById('poi-desa-filter-banner').classList.add('hidden');
        activePoiCategories.add(p._category);
        renderPoiCategoryChips();
        renderFilteredPois();
        const ll = item.marker.getLatLng();
        map.flyTo(ll, 17, { duration: 0.65 });
        setTimeout(() => {
          syncScaleDependentLayers();
          item.marker.openPopup();
        }, 700);
      },
    });
  });

  (areaPolyData.features || []).forEach((f, idx) => {
    const label = prettyPoiName((f.properties && f.properties.Polygon) || 'Area ' + (idx + 1));
    const col = getAreaPolyColor(label);
    searchIndex.push({
      type: 'Polygon',
      title: label,
      subtitle: 'Area / RW • Desa Karangtengah',
      color: col,
      action: () => {
        if (!layerState.areaPoly) {
          layerState.areaPoly = true;
          document.getElementById('toggle-area-poly').checked = true;
        }
        const tempBounds = L.geoJSON(f).getBounds();
        map.flyToBounds(tempBounds, { maxZoom: 17, padding: [80, 80], duration: 0.65 });
        setTimeout(() => syncScaleDependentLayers(), 700);
      },
    });
  });

  const seenRoads = new Set();
  CONFIG.roadLayerDefs.forEach((def) => {
    const fc = window[def.varName];
    if (!fc || !Array.isArray(fc.features)) return;
    fc.features.forEach((f) => {
      const label = (f.properties && (f.properties[def.propName] || f.properties.NamaJalan || f.properties.JalanRT || f.properties.name)) || '';
      if (!label) return;
      const key = def.id + ':' + label.toLowerCase();
      if (seenRoads.has(key)) return;
      seenRoads.add(key);
      searchIndex.push({
        type: 'Line',
        title: label,
        subtitle: def.label + ' • Desa ' + def.desa,
        color: def.color,
        action: () => {
          if (!layerState.roads[def.id]) {
            layerState.roads[def.id] = true;
            const inp = document.querySelector('.toggle-road-item[data-road-id="' + def.id + '"]');
            if (inp) inp.checked = true;
            syncRoadMasterCheckbox();
          }
          const b = L.geoJSON(f).getBounds();
          map.flyToBounds(b, { maxZoom: 17, padding: [80, 80], duration: 0.65 });
          setTimeout(() => syncScaleDependentLayers(), 700);
        },
      });
    });
  });

  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  const btnClearSearch = document.getElementById('btn-clear-search');

  function renderSearch(q) {
    const query = q.trim().toLowerCase();
    btnClearSearch.classList.toggle('hidden', !query);
    if (!query) {
      searchResults.classList.add('hidden');
      searchResults.innerHTML = '';
      return;
    }
    const matches = searchIndex
      .filter(
        (item) =>
          item.title.toLowerCase().includes(query) ||
          item.subtitle.toLowerCase().includes(query) ||
          item.type.toLowerCase().includes(query)
      )
      .slice(0, 12);

    if (matches.length === 0) {
      searchResults.innerHTML =
        '<div class="px-4 py-3 text-[12px] ios-text-secondary">Tidak ada hasil untuk &ldquo;' + escapeHtml(q) + '&rdquo;.</div>';
    } else {
      searchResults.innerHTML = matches
        .map(
          (m, i) =>
            '<button type="button" data-idx="' + i + '" class="w-full px-3.5 py-2.5 flex items-center gap-2.5 text-left hover:bg-black/5 cursor-pointer">' +
              '<span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:' + m.color + ';"></span>' +
              '<div class="min-w-0 flex-1">' +
                '<div class="text-[12.5px] font-semibold ios-text-primary truncate">' + escapeHtml(m.title) + '</div>' +
                '<div class="text-[10.5px] ios-text-secondary truncate">' + escapeHtml(m.subtitle) + '</div>' +
              '</div>' +
              '<span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold ios-field ios-text-secondary shrink-0">' + m.type + '</span>' +
            '</button>'
        )
        .join('');
      searchResults.querySelectorAll('button[data-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = matches[Number(btn.dataset.idx)];
          if (item && item.action) item.action();
          searchResults.classList.add('hidden');
        });
      });
    }
    searchResults.classList.remove('hidden');
  }

  searchInput.addEventListener('input', () => renderSearch(searchInput.value));
  searchInput.addEventListener('focus', () => {
    if (searchInput.value.trim()) renderSearch(searchInput.value);
  });
  btnClearSearch.addEventListener('click', () => {
    searchInput.value = '';
    renderSearch('');
    searchInput.focus();
  });

  // ------------------------------------------------------------------------
  // 13. BOOTSTRAP AWAL
  // ------------------------------------------------------------------------
  renderSummaryStats();
  renderDesaNavList();
  renderPoiCategoryChips();
  renderRoadSublist();
  populateProfileModal();
  updateLegend();
  fitToFullExtent();
  syncScaleDependentLayers();

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
})();
