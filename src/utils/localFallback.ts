import type {
  AdvisoryResult,
  EscalationTicket,
  FarmerProfile,
  KnowledgeArticle,
  MandiRateItem,
  OfficerProfile,
  SupportedLanguage,
} from '../types';
import { SEED_OFFICERS } from '../data/demoPresets';

export const FARMERS_STORAGE_KEY = 'krishisahayak_farmers_v1';
export const ESCALATIONS_STORAGE_KEY = 'krishisahayak_escalations_v1';

export const DEFAULT_DISTRICTS = [
  'Bhopal',
  'Sehore',
  'Raisen',
  'Vidisha',
  'Indore',
  'Ujjain',
  'Jabalpur',
  'Narmadapuram (Hoshangabad)',
  'Sagar',
  'Gwalior',
  'Dewas',
  'Burhanpur',
];

export const DEFAULT_CROPS = [
  'Wheat (Gehun)',
  'Soybean',
  'Gram (Chana)',
  'Paddy (Rice)',
  'Mustard (Sarson)',
  'Maize (Makka)',
  'Banana',
  'Vegetables (Tomato / Onion)',
];

export const DEFAULT_SEASONS = [
  'Rabi (Winter / Nov–Mar)',
  'Kharif (Monsoon / Jun–Oct)',
  'Zaid (Summer / Apr–May)',
];

export const DEFAULT_SOILS = [
  'Black Cotton Soil (Kali Mitti)',
  'Alluvial Soil',
  'Red & Yellow Soil',
  'Mixed Sandy Loam',
];

export const SEED_FARMERS: FarmerProfile[] = [
  {
    id: 'FRM-101',
    name: 'Ramesh Patidar',
    phone: '9826012345',
    village: 'Phanda Kalan',
    district: 'Bhopal',
    landAcres: '4.5',
    soilType: 'Black Cotton Soil (Kali Mitti)',
    primaryCrop: 'Wheat (Gehun)',
    preferredLanguage: 'hi',
    createdAt: '2026-11-15T08:30:00.000Z',
  },
  {
    id: 'FRM-102',
    name: 'Sunita Lodhi',
    phone: '9425078910',
    village: 'Berasia',
    district: 'Bhopal',
    landAcres: '3.0',
    soilType: 'Alluvial Soil',
    primaryCrop: 'Paddy (Rice)',
    preferredLanguage: 'en',
    createdAt: '2026-11-20T10:15:00.000Z',
  },
  {
    id: 'FRM-103',
    name: 'Mahendra Singh Rajput',
    phone: '9981234567',
    village: 'Ashta',
    district: 'Sehore',
    landAcres: '6.0',
    soilType: 'Black Cotton Soil (Kali Mitti)',
    primaryCrop: 'Gram (Chana)',
    preferredLanguage: 'hi',
    createdAt: '2026-11-24T12:00:00.000Z',
  },
  {
    id: 'FRM-104',
    name: 'Kavita Verma',
    phone: '9752334455',
    village: 'Obedullaganj',
    district: 'Raisen',
    landAcres: '3.5',
    soilType: 'Red & Yellow Soil',
    primaryCrop: 'Soybean',
    preferredLanguage: 'hi',
    createdAt: '2026-11-26T09:00:00.000Z',
  },
  {
    id: 'FRM-105',
    name: 'Suresh Meena',
    phone: '9111223344',
    village: 'Kolar Road',
    district: 'Vidisha',
    landAcres: '5.0',
    soilType: 'Black Cotton Soil (Kali Mitti)',
    primaryCrop: 'Vegetables (Tomato / Onion)',
    preferredLanguage: 'en',
    createdAt: '2026-11-28T11:30:00.000Z',
  },
];

export const DEFAULT_MANDI_RATES: MandiRateItem[] = [
  {
    crop: 'Wheat (Lokwan / Sharbati)',
    hindiName: 'गेहूँ',
    mandiLocation: 'Karond Mandi, Bhopal',
    mspPerQuintal: 2425,
    modalRatePerQuintal: 2680,
    season: 'Rabi',
  },
  {
    crop: 'Soybean (Yellow)',
    hindiName: 'सोयाबीन',
    mandiLocation: 'Bhopal / Sehore Mandi',
    mspPerQuintal: 4892,
    modalRatePerQuintal: 4720,
    season: 'Kharif',
  },
  {
    crop: 'Gram (Desi Chana)',
    hindiName: 'चना',
    mandiLocation: 'Bhopal / Vidisha Mandi',
    mspPerQuintal: 5650,
    modalRatePerQuintal: 5890,
    season: 'Rabi',
  },
  {
    crop: 'Mustard (Sarson)',
    hindiName: 'सरसों',
    mandiLocation: 'Bhopal Mandi',
    mspPerQuintal: 5950,
    modalRatePerQuintal: 6050,
    season: 'Rabi',
  },
  {
    crop: 'Paddy (Common)',
    hindiName: 'धान',
    mandiLocation: 'Raisen / Narmadapuram',
    mspPerQuintal: 2300,
    modalRatePerQuintal: 2410,
    season: 'Kharif',
  },
];

export const DEFAULT_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'MP-WHT-01',
    crop: 'Wheat (Gehun)',
    seasonGroup: 'Rabi',
    classifiedFolder: '01_Rabi/Wheat_Gehun/Disease__Wheat_Yellow_Rust',
    title: 'Wheat Yellow & Leaf Rust',
    titleHi: 'गेहूँ का पीला रतुआ रोग (Yellow Rust)',
    category: 'Disease',
    severity: 'High',
    pathogenOrCause: 'Puccinia striiformis (Fungus)',
    peakSeason: 'Rabi (January–February cool humid mornings)',
    highRiskDistricts: ['Bhopal', 'Sehore', 'Vidisha', 'Narmadapuram (Hoshangabad)'],
    symptoms: [
      'Yellow or orange powdery stripes running parallel along wheat leaves',
      'Yellow rust powder rubs off onto fingers when leaves are touched',
      'Leaves dry early leading to small or shriveled grains',
    ],
    summaryEn:
      'Your wheat crop shows signs of Yellow Rust, a fast-spreading fungal disease during cool humid mornings in Bhopal and surrounding districts.',
    summaryHi:
      'आपकी गेहूँ की फसल में पीला रतुआ (Yellow Rust) रोग के लक्षण हैं, जो ठंड और नमी वाले मौसम में तेजी से फैलता है।',
    stepsEn: [
      'Check if yellow powder comes off on your fingers when rubbing the leaf stripes.',
      'Do not apply extra urea fertilizer right now, as it increases fungal spread.',
      'Spray recommended fungicide immediately in the morning or evening when wind is low.',
    ],
    stepsHi: [
      'पत्ती की पीली धारियों को उंगली से छूकर देखें—पीला पाउडर लग रहा है तो यह पीला रतुआ है।',
      'अभी खेत में अतिरिक्त यूरिया न डालें, इससे रोग तेजी से बढ़ता है।',
      'सुबह या शाम को हल्की हवा में अनुशंसित फफूंदनाशी का छिड़काव तुरंत करें।',
    ],
    organicControl:
      'Remove early isolated affected plants and apply Trichoderma or Neem-based protective spray; maintain balanced irrigation.',
    organicControlHi:
      'शुरुआती संक्रमित पौधों को सावधानी से निकाल दें और ट्राइकोडर्मा या नीम आधारित जैविक घोल का छिड़काव करें।',
    chemicalControl:
      'Spray Propiconazole 25 EC (1 ml per liter water) or Tebuconazole 25.9 EC (1 ml/L) using 200 liters of water per acre.',
    chemicalControlHi:
      'प्रोपीकोनाजोल 25 EC (1 मिली प्रति लीटर पानी) या टेबुकोनाजोल 25.9 EC (1 मिली/लीटर) का 200 लीटर पानी प्रति एकड़ की दर से छिड़काव करें।',
    prevention: 'Sow rust-tolerant varieties (HI-1544, GW-322, MP-1203) before mid-November.',
    sourceRef: 'ICAR-IIWBR & JNKVV Madhya Pradesh Wheat Advisory',
    sampleImageUrl: '/src/assets/images/sample_wheat_yellow_rust_1796228000843.jpg',
    sampleQueryEn: 'Yellow powdery stripes are appearing on my wheat leaves in Bhopal. What should I spray?',
    sampleQueryHi: 'भोपाल में मेरे गेहूँ की पत्तियों पर पीली पाउडर जैसी धारियां दिख रही हैं, क्या छिड़काव करें?',
  },
  {
    id: 'MP-SOY-02',
    crop: 'Soybean',
    seasonGroup: 'Kharif',
    classifiedFolder: '02_Kharif/Soybean/Disease__Soybean_Yellow_Mosaic_Virus',
    title: 'Soybean Yellow Mosaic Virus',
    titleHi: 'सोयाबीन का पीला मोज़ेक रोग (Yellow Mosaic)',
    category: 'Disease',
    severity: 'High',
    pathogenOrCause: 'Mungbean Yellow Mosaic Virus (spread by Whitefly)',
    peakSeason: 'Kharif (July–September)',
    highRiskDistricts: ['Bhopal', 'Sehore', 'Indore', 'Ujjain', 'Dewas'],
    symptoms: [
      'Bright yellow and green mottled patches on young soybean leaves',
      'Stunted plant growth with fewer pods per plant',
      'Tiny whiteflies visible on the underside of leaves',
    ],
    summaryEn:
      'Yellow and green patches on soybean leaves indicate Yellow Mosaic Virus, which spreads from plant to plant through whiteflies.',
    summaryHi:
      'सोयाबीन की पत्तियों पर पीले-हरे चकत्ते पीला मोज़ेक वायरस के कारण होते हैं, जिसे सफेद मक्खी (Whitefly) फैलाती है।',
    stepsEn: [
      'Uproot and bury badly yellowed plants carefully so the virus does not spread.',
      'Install 10–12 yellow sticky traps per acre to catch whiteflies.',
      'Spray a whitefly control solution across the field to protect healthy plants.',
    ],
    stepsHi: [
      'अधिक पीले पड़े पौधों को उखाड़कर खेत से बाहर नष्ट कर दें ताकि रोग अन्य पौधों में न फैले।',
      'सफेद मक्खी पकड़ने के लिए प्रति एकड़ 10–12 पीले चिपचिपे ट्रैप लगाएं।',
      'स्वस्थ पौधों को बचाने के लिए सफेद मक्खी नियंत्रण दवा का छिड़काव करें।',
    ],
    organicControl:
      'Spray Neem oil 1500 ppm (3 ml/L water) and keep field bunds clean from host weeds.',
    organicControlHi:
      'नीम तेल 1500 ppm (3 मिली प्रति लीटर पानी) का छिड़काव करें और खेत की मेड़ों से खरपतवार साफ रखें।',
    chemicalControl:
      'Spray Thiamethoxam 25 WG (0.2 g/L) or Imidacloprid 17.8 SL (0.5 ml/L) to stop whitefly spread.',
    chemicalControlHi:
      'थायोमेथोक्साम 25 WG (0.2 ग्राम/लीटर) या इमिडाक्लोप्रिड 17.8 SL (0.5 मिली/लीटर) का छिड़काव सफेद मक्खी रोकने के लिए करें।',
    prevention: 'Use resistant varieties (JS 20-34, JS 20-69) and perform seed treatment before sowing.',
    sourceRef: 'ICAR-IISR Indore & RVSKVV Soybean Advisory',
    sampleImageUrl: '/src/assets/images/sample_soybean_yellow_mosaic_1796228001970.jpg',
    sampleQueryEn: 'Yellow and green patches are spreading on my soybean leaves. How do I stop it?',
    sampleQueryHi: 'सोयाबीन की पत्तियां पीली और चितकबरी हो रही हैं, इसे कैसे रोकें?',
  },
  {
    id: 'MP-TOM-03',
    crop: 'Vegetables (Tomato / Onion)',
    seasonGroup: 'Rabi',
    classifiedFolder: '03_Rabi/Tomato/Disease__Tomato_Early_Blight',
    title: 'Tomato Early Blight',
    titleHi: 'टमाटर का अगेती झुलसा रोग (Early Blight)',
    category: 'Disease',
    severity: 'Medium',
    pathogenOrCause: 'Alternaria solani (Fungus)',
    peakSeason: 'Rabi & Post-Monsoon',
    highRiskDistricts: ['Bhopal', 'Sehore', 'Indore', 'Ujjain'],
    symptoms: [
      'Dark brown spots with circular target-like rings on older lower leaves',
      'Yellow halo surrounding the dark leaf spots',
      'Leaves turn yellow and drop prematurely',
    ],
    summaryEn:
      'Dark brown circular rings with yellow borders on tomato leaves indicate Early Blight fungus, common in humid weather.',
    summaryHi:
      'टमाटर की निचली पत्तियों पर गोल छल्ले जैसे भूरे धब्बे और चारों ओर पीलापन अगेती झुलसा फफूंद रोग है।',
    stepsEn: [
      'Remove the badly infected lower leaves touching the soil.',
      'Avoid overhead sprinkler watering in the evening; water near the roots instead.',
      'Apply a protective fungicide spray on remaining healthy foliage.',
    ],
    stepsHi: [
      'जमीन से छूती हुई अधिक संक्रमित निचली पत्तियों को तोड़कर खेत से दूर फेंक दें।',
      'शाम के समय ऊपर से सिंचाई न करें, केवल जड़ों के पास पानी दें।',
      'बचे हुए स्वस्थ पौधों पर सुरक्षात्मक फफूंदनाशी का छिड़काव करें।',
    ],
    organicControl:
      'Spray Trichoderma viride (5 g/L) or Neem-based bio-fungicide at 7–10 day intervals.',
    organicControlHi:
      'ट्राइकोडर्मा विरिडी (5 ग्राम/लीटर पानी) या नीम आधारित जैविक फफूंदनाशी का 7–10 दिन में छिड़काव करें।',
    chemicalControl:
      'Spray Mancozeb 75 WP (2 g/L water) or Azoxystrobin + Difenoconazole (1 ml/L) as per label.',
    chemicalControlHi:
      'मैंकोज़ेब 75 WP (2 ग्राम/लीटर पानी) या एज़ोक्सीस्ट्रोबिन + डाइफेनोकोनाज़ोल (1 मिली/लीटर) का छिड़काव करें।',
    prevention: 'Use raised beds, stake tomato plants for airflow, and follow 2-year crop rotation.',
    sourceRef: 'MP Krishi Vigyan Kendra Vegetable Guide',
    sampleImageUrl: '/src/assets/images/sample_tomato_early_blight_1796228002391.jpg',
    sampleQueryEn: 'Round brown rings with yellow borders are on my tomato leaves. What is this disease?',
    sampleQueryHi: 'मेरे टमाटर के पत्तों पर गोल भूरे धब्बे और पीलापन आ रहा है, इसका इलाज बताएं।',
  },
  {
    id: 'MP-PAD-04',
    crop: 'Paddy (Rice)',
    seasonGroup: 'Kharif',
    classifiedFolder: '04_Kharif/Paddy_Rice/Disease__Paddy_Leaf_Blast',
    title: 'Paddy Leaf Blast',
    titleHi: 'धान का झोंका रोग (Paddy Leaf Blast)',
    category: 'Disease',
    severity: 'High',
    pathogenOrCause: 'Magnaporthe oryzae (Fungus)',
    peakSeason: 'Kharif (August–October humid weather)',
    highRiskDistricts: ['Raisen', 'Narmadapuram (Hoshangabad)', 'Jabalpur', 'Bhopal'],
    symptoms: [
      'Diamond or eye-shaped spots with grey centers and dark brown borders on leaves',
      'Blackening near panicle neck causing unfilled chaffy grains',
      'Rapid spread in densely fertilized fields',
    ],
    summaryEn:
      'Eye-shaped grey-center spots on paddy leaves indicate Paddy Leaf Blast, which can reduce grain filling if untreated.',
    summaryHi:
      'धान की पत्तियों पर आंख के आकार के भूरे-स्लेटी धब्बे झोंका (ब्लास्ट) रोग के लक्षण हैं। समय पर नियंत्रण जरूरी है।',
    stepsEn: [
      'Stop nitrogen/urea top-dressing temporarily until spots are controlled.',
      'Maintain shallow standing water without letting the field dry completely.',
      'Spray recommended blast fungicide uniformly across affected patches.',
    ],
    stepsHi: [
      'रोग नियंत्रण होने तक खेत में यूरिया (नाइट्रोजन) देना तुरंत रोक दें।',
      'खेत में हल्की नमी बनाए रखें और मेड़ों से खरपतवार साफ करें।',
      'प्रभावित क्षेत्र में अनुशंसित फफूंदनाशी का समान रूप से छिड़काव करें।',
    ],
    organicControl: 'Spray Pseudomonas fluorescens (10 g/L water) at early symptom stage.',
    organicControlHi: 'शुरुआती अवस्था में स्यूडोमोनास फ्लोरोसेंस (10 ग्राम प्रति लीटर पानी) का छिड़काव करें।',
    chemicalControl: 'Spray Tricyclazole 75 WP (0.6 g/L water) or Carbendazim 50 WP (1 g/L water).',
    chemicalControlHi: 'ट्राइसाइक्लाजोल 75 WP (0.6 ग्राम/लीटर पानी) या कार्बेन्डाजिम 50 WP (1 ग्राम/लीटर) का छिड़काव करें।',
    prevention: 'Treat seeds before nursery sowing and clear bund grasses.',
    sourceRef: 'JNKVV Jabalpur Rice Protection Guide',
    sampleImageUrl: '/src/assets/images/sample_paddy_leaf_blast_1796226366257.jpg',
    sampleQueryEn: 'Brown diamond-shaped spots with grey centers are appearing on rice leaves. What should I spray?',
    sampleQueryHi: 'धान की पत्तियों पर आंख जैसे भूरे धब्बे बन रहे हैं, इसकी दवा बताएं।',
  },
  {
    id: 'MP-BAN-05',
    crop: 'Banana',
    seasonGroup: 'Zaid / Perennial',
    classifiedFolder: '05_Perennial/Banana/Disease__Banana_Sigatoka_Leaf_Spot',
    title: 'Banana Sigatoka Leaf Spot',
    titleHi: 'केले का सिगाटोका पत्ती धब्बा रोग',
    category: 'Disease',
    severity: 'Medium',
    pathogenOrCause: 'Mycosphaerella musicola (Fungus)',
    peakSeason: 'Kharif & Post-Monsoon',
    highRiskDistricts: ['Burhanpur', 'Indore', 'Bhopal'],
    symptoms: [
      'Pale yellow streaks parallel to leaf veins on lower older leaves',
      'Streaks enlarge into dark brown or black necrotic patches with yellow halos',
      'Reduced bunch size due to early leaf drying',
    ],
    summaryEn:
      'Yellow streaks turning dark brown on banana leaves are caused by Sigatoka fungal spot during humid weather.',
    summaryHi:
      'केले की पुरानी पत्तियों पर पीली धारियां जो बाद में काले-भूरे धब्बों में बदल जाती हैं, सिगाटोका फफूंद रोग है।',
    stepsEn: [
      'Cut and burn badly dried lower leaves away from the plantation.',
      'Ensure excess rainwater drains out cleanly from banana rows.',
      'Spray protective fungicide on newly emerging leaves.',
    ],
    stepsHi: [
      'अधिक सूखी और खराब निचली पत्तियों को काटकर खेत से दूर जला दें।',
      'पौधों के पास जलभराव न होने दें, पानी निकासी की व्यवस्था करें।',
      'नई निकल रही पत्तियों पर अनुशंसित फफूंदनाशी का छिड़काव करें।',
    ],
    organicControl: 'Prune affected leaves and spray Pseudomonas fluorescens (20 g/L) on fresh foliage.',
    organicControlHi: 'खराब पत्तियों की छंटाई करें और स्यूडोमोनास फ्लोरोसेंस (20 ग्राम/लीटर पानी) का छिड़काव करें।',
    chemicalControl: 'Spray Propiconazole 25 EC (1 ml/L) or Copper Oxychloride (2.5 g/L) alternating sprays.',
    chemicalControlHi: 'प्रोपीकोनाजोल 25 EC (1 मिली/लीटर) या कॉपर ऑक्सीक्लोराइड (2.5 ग्राम/लीटर) का छिड़काव करें।',
    prevention: 'Maintain clean drainage channels and proper plant spacing.',
    sourceRef: 'MP Horticulture & ICAR Banana Advisory',
    sampleImageUrl: '/src/assets/images/sample_banana_sigatoka_1796226366430.jpg',
    sampleQueryEn: 'Yellow streaks turning dark brown on older banana leaves after rain.',
    sampleQueryHi: 'बारिश के बाद केले की पत्तियों पर पीली धारियां और काले धब्बे दिख रहे हैं।',
  },
  {
    id: 'MP-VEG-06',
    crop: 'Vegetables (Tomato / Onion)',
    seasonGroup: 'Kharif',
    classifiedFolder: '06_Kharif/Vegetables/Disease__Leaf_Yellowing_Fungal_Wilt',
    title: 'Leaf Yellowing & Fungal Wilt',
    titleHi: 'पत्ती पीलापन एवं उकठा (Wilt) रोग',
    category: 'Disease',
    severity: 'High',
    pathogenOrCause: 'Fusarium / Phytophthora Soil Fungus',
    peakSeason: 'Kharif & Rabi Transition',
    highRiskDistricts: ['Bhopal', 'Sehore', 'Indore', 'Ujjain'],
    symptoms: [
      'Yellowing of lower leaves starting near the base of the stem',
      'Dark rotting patches spreading on yellowing leaves',
      'Stem base browning and plant drooping during afternoon sun',
    ],
    summaryEn:
      'Rapid yellowing with dark leaf patches and stem base weakness points to soil-borne Fungal Wilt triggered by excess moisture.',
    summaryHi:
      'नीचे की पत्तियों का पीला पड़कर काले धब्बों के साथ मुरझाना मिट्टी जनित उकठा (फफूंद) रोग के संकेत हैं।',
    stepsEn: [
      'Stop heavy irrigation immediately and loosen topsoil around roots for airflow.',
      'Drench the root zone (not just leaves) with Trichoderma or Copper fungicide.',
      'Remove severely wilted plants with root soil to prevent spread.',
    ],
    stepsHi: [
      'तुरंत भारी सिंचाई बंद करें और जड़ों के पास हवा जाने के लिए हल्की गुड़ाई करें।',
      'केवल पत्तियों पर नहीं, बल्कि जड़ों के पास फफूंदनाशी घोल की ड्रेंचिंग करें।',
      'पूरी तरह सूख चुके पौधों को जड़ सहित खेत से निकाल दें।',
    ],
    organicControl: 'Drench root zone with Trichoderma viride (5 g/L water) mixed with well-rotted compost.',
    organicControlHi: 'ट्राइकोडर्मा विरिडी (5 ग्राम/लीटर पानी) को सड़ी गोबर खाद के साथ जड़ों के पास डालें।',
    chemicalControl: 'Drench plant root collar with Copper Oxychloride (2.5 g/L) or Carbendazim (1.5 g/L).',
    chemicalControlHi: 'कॉपर ऑक्सीक्लोराइड (2.5 ग्राम/लीटर) या कार्बेन्डाजिम (1.5 ग्राम/लीटर) का घोल जड़ों के पास डालें।',
    prevention: 'Grow on raised beds and practice 2-year crop rotation.',
    sourceRef: 'MP Krishi Vigyan Kendra Advisory',
    sampleImageUrl: '/src/assets/images/sample_pepper_vine_1796226366917.jpg',
    sampleQueryEn: 'Lower leaves are turning yellow with dark patches and drying near the stem.',
    sampleQueryHi: 'पौधे की निचली पत्तियां पीली होकर काले धब्बों के साथ सूख रही हैं।',
  },
  {
    id: 'MP-CHM-07',
    crop: 'Gram (Chana)',
    seasonGroup: 'Rabi',
    classifiedFolder: '07_Rabi/Gram_Chana/Pest__Gram_Pod_Borer',
    title: 'Gram Pod Borer (Illi)',
    titleHi: 'चने की इल्ली (Pod Borer)',
    category: 'Pest',
    severity: 'High',
    pathogenOrCause: 'Helicoverpa armigera (Caterpillar)',
    peakSeason: 'Rabi (Pod formation stage)',
    highRiskDistricts: ['Vidisha', 'Raisen', 'Bhopal', 'Sagar'],
    symptoms: [
      'Greenish caterpillars boring circular holes into young gram pods',
      'Chewed flowers and hollowed seeds inside pods',
      'Droppings seen on leaves near developing pods',
    ],
    summaryEn:
      'Circular holes in gram pods are caused by Gram Pod Borer (Illi), which eats developing grains inside the pod.',
    summaryHi:
      'चने की फलियों में गोल छेद इल्ली (Pod Borer) के कारण होते हैं, जो दाने को अंदर से खा जाती है।',
    stepsEn: [
      'Install 4–5 pheromone traps and 15 T-shaped bird perches per acre.',
      'Inspect 10 plants randomly; spray if you see more than 2 caterpillars per meter row.',
      'Spray during evening hours when caterpillars actively feed.',
    ],
    stepsHi: [
      'प्रति एकड़ 4–5 फेरोमोन ट्रैप और 15 पक्षी बैठने के T-स्टैंड लगाएं।',
      'खेत में निरीक्षण करें; प्रति मीटर कतार में 2 से अधिक इल्ली दिखने पर छिड़काव करें।',
      'शाम के समय छिड़काव करें जब इल्लियां सबसे ज्यादा सक्रिय होती हैं।',
    ],
    organicControl: 'Spray HaNPV (250 LE/acre) or Neem Seed Kernel Extract (5%).',
    organicControlHi: 'HaNPV जैविक घोल या 5% नीम निंबोली अर्क (NSKE) का छिड़काव करें।',
    chemicalControl: 'Spray Emamectin Benzoate 5 SG (0.4 g/L) or Chlorantraniliprole 18.5 SC (0.3 ml/L).',
    chemicalControlHi: 'इमामेक्टिन बेंजोएट 5 SG (0.4 ग्राम/लीटर) या क्लोरेंट्रानिलिप्रोल 18.5 SC (0.3 मिली/लीटर) का छिड़काव करें।',
    prevention: 'Deep summer ploughing and intercropping 1 row of coriander/linseed.',
    sourceRef: 'RAK College Sehore & MP Krishi Advisory',
    sampleImageUrl: '/src/assets/images/sample_gram_pod_borer_1796230840316.jpg',
    sampleQueryEn: 'Green caterpillar is boring round holes into my chana pods. How do I control it?',
    sampleQueryHi: 'चने की फलियों में हरी इल्ली गोल छेद कर रही है, इसके नियंत्रण की दवा बताएं।',
  },
  {
    id: 'MP-MUS-08',
    crop: 'Mustard (Sarson)',
    seasonGroup: 'Rabi',
    classifiedFolder: '08_Rabi/Mustard_Sarson/Pest__Mustard_Aphids',
    title: 'Mustard Aphids (Mahoo)',
    titleHi: 'सरसों का माहू कीट (Aphids)',
    category: 'Pest',
    severity: 'Medium',
    pathogenOrCause: 'Lipaphis erysimi (Sap-sucking insect)',
    peakSeason: 'Rabi (January–February cloudy weather)',
    highRiskDistricts: ['Bhopal', 'Gwalior', 'Vidisha', 'Sagar'],
    symptoms: [
      'Clusters of tiny green/yellow insects covering flower shoots and pods',
      'Sticky honeydew on leaves and curling of top shoots',
      'Poor pod formation and weak seeds',
    ],
    summaryEn:
      'Sticky clusters of tiny green insects on mustard tips are Aphids (Mahoo), which suck plant sap during cloudy Rabi days.',
    summaryHi:
      'सरसों की फलियों और कोमल टहनियों पर चिपके छोटे हरे कीड़े माहू (चेपा) हैं, जो पौधे का रस चूसते हैं।',
    stepsEn: [
      'Clip off early isolated aphid-infested shoots and destroy them.',
      'Set up yellow sticky traps along field borders.',
      'Spray neem or recommended systemic insecticide if >20% shoots are covered.',
    ],
    stepsHi: [
      'शुरुआत में केवल कुछ पौधों पर माहू दिखे तो प्रभावित टहनी तोड़कर नष्ट कर दें।',
      'खेत के किनारों पर पीले चिपचिपे कार्ड लगाएं।',
      'प्रकोप बढ़ने पर नीम तेल या अनुशंसित कीटनाशक का छिड़काव करें।',
    ],
    organicControl: 'Spray Neem oil 1500 ppm (3 ml/L water) or insecticidal soap solution.',
    organicControlHi: 'नीम तेल 1500 ppm (3 मिली प्रति लीटर पानी) का छिड़काव करें।',
    chemicalControl: 'Spray Imidacloprid 17.8 SL (0.4 ml/L) or Thiamethoxam 25 WG (0.2 g/L).',
    chemicalControlHi: 'इमिडाक्लोप्रिड 17.8 SL (0.4 मिली/लीटर) या थायोमेथोक्साम 25 WG (0.2 ग्राम/लीटर) का छिड़काव करें।',
    prevention: 'Sow mustard before October 25 to escape peak February aphid buildup.',
    sourceRef: 'RVSKVV Gwalior & Bhopal KVK Guide',
    sampleImageUrl: '/src/assets/images/sample_mustard_aphids_1796230840661.jpg',
    sampleQueryEn: 'Clusters of tiny green insects are covering my mustard stems and pods.',
    sampleQueryHi: 'सरसों की फलियों और टहनियों पर छोटे हरे माहू कीड़े चिपके हुए हैं, क्या करें?',
  },
  {
    id: 'MP-MAIZE-09',
    crop: 'Maize (Makka)',
    seasonGroup: 'Kharif',
    classifiedFolder: '09_Kharif/Maize_Makka/Pest__Maize_Fall_Armyworm',
    title: 'Maize Fall Armyworm',
    titleHi: 'मक्का का फॉल आर्मीवर्म कीट',
    category: 'Pest',
    severity: 'High',
    pathogenOrCause: 'Spodoptera frugiperda (Caterpillar)',
    peakSeason: 'Kharif (20–45 days after sowing)',
    highRiskDistricts: ['Chhindwara', 'Betul', 'Bhopal', 'Sehore', 'Indore'],
    symptoms: [
      'Ragged elongated feeding holes in young maize whorl leaves',
      'Sawdust-like dark faecal pellets (frass) inside the central whorl',
      'Striped caterpillar hiding deep inside the leaf funnel',
    ],
    summaryEn:
      'Ragged holes and sawdust-like droppings inside maize leaf whorls confirm Fall Armyworm caterpillar attack.',
    summaryHi:
      'मक्का की पत्तियों में बड़े कटे हुए छेद और बीच के गभोट (पोंगे) में बुरादे जैसी बीट फॉल आर्मीवर्म कीट का संकेत है।',
    stepsEn: [
      'Inspect the central whorl of 20 plants; treat immediately if >10% plants show fresh damage.',
      'Apply dry sand + lime (9:1) or neem-mixed soil directly into the whorl at early stage.',
      'Spray targeted insecticide directly into the leaf funnel during early morning.',
    ],
    stepsHi: [
      'खेत में पौधों के बीच के गभोट की जांच करें; 10% से ज्यादा पौधों में नुकसान दिखे तो तुरंत उपचार करें।',
      'शुरुआती अवस्था में नीम खली या सूखी रेत + चूना (9:1) पौधे के गभोट में डालें।',
      'सुबह के समय कीटनाशक का घोल सीधे पौधे के पोंगे (Whorl) के अंदर छिड़कें।',
    ],
    organicControl: 'Spray Azadirachtin 1500 ppm (5 ml/L) or Metarhizium anisopliae (5 g/L) into the whorl.',
    organicControlHi: 'नीम कीटनाशक (एजाडिरेक्टिन 1500 ppm, 5 मिली/लीटर) या मेटाराइजियम जैविक दवा गभोट में छिड़कें।',
    chemicalControl: 'Spray Spinetoram 11.7 SC (0.5 ml/L) or Emamectin Benzoate 5 SG (0.4 g/L) targeting the whorl.',
    chemicalControlHi: 'स्पाइनेटोरम 11.7 SC (0.5 मिली/लीटर) या इमामेक्टिन बेंजोएट 5 SG (0.4 ग्राम/लीटर) गभोट में छिड़कें।',
    prevention: 'Install 4 pheromone traps/acre and sow maize uniformly across neighboring fields.',
    sourceRef: 'ICAR-IIMR & JNKVV Maize Protection Guide',
    sampleImageUrl: '/src/assets/images/sample_maize_armyworm_1796230841477.jpg',
    sampleQueryEn: 'Caterpillar is chewing large holes inside my maize plant whorl leaves.',
    sampleQueryHi: 'मक्का के पोंगे (गभोट) को कीड़ा खा रहा है और पत्तियों में बड़े छेद हो रहे हैं।',
  },
  {
    id: 'MP-ONION-10',
    crop: 'Vegetables (Tomato / Onion)',
    seasonGroup: 'Zaid / Perennial',
    classifiedFolder: '10_Rabi_Zaid/Onion_Pyaz/Disease__Onion_Purple_Blotch',
    title: 'Onion Purple Blotch',
    titleHi: 'प्याज का बैंगनी धब्बा रोग (Purple Blotch)',
    category: 'Disease',
    severity: 'Medium',
    pathogenOrCause: 'Alternaria porri (Fungus)',
    peakSeason: 'Late Rabi & Summer (Zaid)',
    highRiskDistricts: ['Indore', 'Ujjain', 'Dewas', 'Bhopal', 'Sehore'],
    symptoms: [
      'Small water-soaked lesions turning sunken purple-brown ovals on onion leaves',
      'Yellowish tips dying downward above the purple spots',
      'Leaves break or dry early, reducing onion bulb size',
    ],
    summaryEn:
      'Sunken purple-brown oval patches with yellowing tips on onion leaves indicate Purple Blotch fungus.',
    summaryHi:
      'प्याज की पत्तियों पर बैंगनी-भूरे धंसे हुए धब्बे और ऊपर से पीली सूखती नोक बैंगनी धब्बा (Purple Blotch) फफूंद रोग है।',
    stepsEn: [
      'Avoid excessive nitrogen fertilizer and evening sprinkler irrigation.',
      'Control onion thrips early, as thrips injury lets Purple Blotch fungus enter easily.',
      'Mix a sticking agent (spreader) with fungicide spray because onion leaves are waxy.',
    ],
    stepsHi: [
      'खेत में अधिक यूरिया और शाम की फव्वारा सिंचाई तुरंत रोकें।',
      'थ्रिप्स कीट को नियंत्रित रखें क्योंकि इसके घाव से बैंगनी धब्बा रोग तेजी से फैलता है।',
      'प्याज की पत्तियां चिकनी होती हैं, इसलिए दवा के साथ चिपको (Sticking agent) जरूर मिलाएं।',
    ],
    organicControl: 'Spray Trichoderma viride (5 g/L) with neem oil and sticker at early spot stage.',
    organicControlHi: 'शुरुआती अवस्था में ट्राइकोडर्मा विरिडी (5 ग्राम/लीटर) व नीम तेल चिपको के साथ छिड़कें।',
    chemicalControl: 'Spray Mancozeb 75 WP (2.5 g/L) or Tebuconazole + Trifloxystrobin (0.7 g/L) with sticker.',
    chemicalControlHi: 'मैंकोज़ेब 75 WP (2.5 ग्राम/लीटर) या टेबुकोनाजोल + ट्राइफ्लॉक्सीस्ट्रोबिन (0.7 ग्राम/लीटर) चिपको मिलाकर छिड़कें।',
    prevention: 'Ensure well-drained beds and balanced potash fertilizer.',
    sourceRef: 'ICAR-DOGR & Indore Onion Research Advisory',
    sampleImageUrl: '/src/assets/images/sample_onion_blotch_1796230840694.jpg',
    sampleQueryEn: 'Purple sunken spots with yellowing leaf tips are appearing on my onion crop.',
    sampleQueryHi: 'मेरे प्याज की पत्तियों पर बैंगनी धब्बे और पीली नोक दिख रही है, कौन सी दवा डालें?',
  },
];

export function getCachedFarmers(): FarmerProfile[] {
  try {
    const raw = localStorage.getItem(FARMERS_STORAGE_KEY);
    if (!raw) return SEED_FARMERS;
    const parsed = JSON.parse(raw) as FarmerProfile[];
    if (!Array.isArray(parsed) || parsed.length === 0) return SEED_FARMERS;
    const existingIds = new Set(parsed.map((f) => f.id));
    const missingSeeds = SEED_FARMERS.filter((s) => !existingIds.has(s.id));
    return [...parsed, ...missingSeeds];
  } catch {
    return SEED_FARMERS;
  }
}

export function saveCachedFarmers(farmers: FarmerProfile[]): void {
  try {
    localStorage.setItem(FARMERS_STORAGE_KEY, JSON.stringify(farmers));
  } catch {
    // Ignore storage quota errors
  }
}

export const SEED_ESCALATIONS: EscalationTicket[] = [
  {
    id: 'ESC-2501',
    createdAt: '2026-12-01T09:15:00.000Z',
    farmerName: 'Ramesh Patidar',
    district: 'Bhopal',
    crop: 'Wheat (Gehun)',
    season: 'Rabi (Winter / Nov–Mar)',
    language: 'hi',
    query: 'गेहूँ की पत्तियों पर पीली धारियां और पीला पाउडर दिख रहा है, क्या छिड़काव करें?',
    aiSummary: 'Possible Wheat Yellow Rust infection; immediate field check and Propiconazole spray advised.',
    detectedIssue: 'Wheat Yellow Rust — Early Stage',
    severity: 'High',
    status: 'Pending',
    hasImage: true,
  },
  {
    id: 'ESC-2502',
    createdAt: '2026-12-01T14:40:00.000Z',
    farmerName: 'Mahendra Singh Rajput',
    district: 'Sehore',
    crop: 'Gram (Chana)',
    season: 'Rabi (Winter / Nov–Mar)',
    language: 'en',
    query: 'Green caterpillars boring holes in young gram pods across the west side of the field.',
    aiSummary: 'Gram Pod Borer (Helicoverpa armigera) infestation crossing threshold.',
    detectedIssue: 'Gram Pod Borer (Illi)',
    severity: 'High',
    status: 'Resolved',
    officerNote:
      'Install 5 pheromone traps per acre and spray Emamectin Benzoate 5 SG at 0.4 g/L in clean water during evening hours.',
    officerName: 'Dr. R. K. Verma (KVK Bhopal)',
    resolvedAt: '2026-12-02T05:30:00.000Z',
    hasImage: false,
  },
  {
    id: 'ESC-2503',
    createdAt: '2026-12-02T06:10:00.000Z',
    farmerName: 'Sunita Lodhi',
    district: 'Raisen',
    crop: 'Paddy (Rice)',
    season: 'Kharif (Monsoon / Jun–Oct)',
    language: 'en',
    query: 'Diamond-shaped brown spots with grey centers appearing on rice leaves.',
    aiSummary: 'Paddy Leaf Blast symptoms detected on standing crop.',
    detectedIssue: 'Paddy Leaf Blast',
    severity: 'Medium',
    status: 'Pending',
    hasImage: true,
  },
];

export function findFarmerLocally(identifier: string, list?: FarmerProfile[]): FarmerProfile | null {
  const clean = identifier.trim().toLowerCase();
  if (!clean) return null;
  const digits = clean.replace(/\D/g, '');
  const last10 = digits.length >= 10 ? digits.slice(-10) : digits;

  const pool = list && list.length > 0 ? list : getCachedFarmers();

  return (
    pool.find((f) => {
      const fId = f.id.toLowerCase();
      const fDigits = f.phone.replace(/\D/g, '');
      const fLast10 = fDigits.length >= 10 ? fDigits.slice(-10) : fDigits;
      const fName = f.name.trim().toLowerCase();
      return (
        fId === clean ||
        (digits.length >= 3 && fId === `frm-${digits}`) ||
        (digits.length >= 6 && (fDigits === digits || fLast10 === last10)) ||
        fName === clean ||
        (clean.length >= 3 && fName.includes(clean))
      );
    }) || null
  );
}

export function findOfficerLocally(identifier: string, pin?: string): OfficerProfile | null {
  const clean = identifier.trim().toLowerCase();
  if (!clean) return null;
  const matched = SEED_OFFICERS.find(
    (o) =>
      o.id.toLowerCase() === clean ||
      o.name.toLowerCase() === clean ||
      (clean.length >= 3 && o.name.toLowerCase().includes(clean))
  );
  if (!matched) return null;
  if (pin !== undefined && pin.trim() && pin.trim() !== matched.pin) {
    return null;
  }
  const { pin: _pin, ...publicOfficer } = matched;
  return publicOfficer;
}

const CROP_QUERY_ALIASES: Array<{ keywords: string[]; articleId?: string; cropMatch: string }> = [
  { keywords: ['wheat', 'gehun', 'gehu', 'गेहूँ', 'गेहुं', 'गेहूं'], cropMatch: 'Wheat (Gehun)' },
  { keywords: ['soybean', 'soya', 'soyabean', 'सोयाबीन'], cropMatch: 'Soybean' },
  { keywords: ['gram', 'chana', 'chickpea', 'चना'], cropMatch: 'Gram (Chana)' },
  { keywords: ['paddy', 'rice', 'dhan', 'धान', 'चावल'], cropMatch: 'Paddy (Rice)' },
  { keywords: ['mustard', 'sarson', 'sarso', 'सरसों'], cropMatch: 'Mustard (Sarson)' },
  { keywords: ['maize', 'makka', 'corn', 'मक्का'], cropMatch: 'Maize (Makka)' },
  { keywords: ['banana', 'kela', 'केला'], cropMatch: 'Banana' },
  { keywords: ['tomato', 'tamatar', 'टमाटर'], articleId: 'MP-TOM-03', cropMatch: 'Vegetables (Tomato / Onion)' },
  { keywords: ['onion', 'pyaz', 'pyaj', 'प्याज'], articleId: 'MP-ONION-10', cropMatch: 'Vegetables (Tomato / Onion)' },
  { keywords: ['vegetable', 'sabji', 'chilli', 'mirch', 'pepper', 'सब्जी', 'मिर्च'], articleId: 'MP-VEG-06', cropMatch: 'Vegetables (Tomato / Onion)' },
];

function detectExplicitCropInQuery(q: string): { cropMatch: string; articleId?: string } | null {
  for (const entry of CROP_QUERY_ALIASES) {
    if (entry.keywords.some((kw) => q.includes(kw))) {
      return { cropMatch: entry.cropMatch, articleId: entry.articleId };
    }
  }
  return null;
}

export function buildClientDatasetFallback(params: {
  crop: string;
  query: string;
  district: string;
  season?: string;
  soilType?: string;
  language: SupportedLanguage;
  sampleId?: string;
  matchedArticleId?: string;
  articles?: KnowledgeArticle[];
  mandiRates?: MandiRateItem[];
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
}): AdvisoryResult {
  const list = params.articles && params.articles.length > 0 ? params.articles : DEFAULT_ARTICLES;
  const rates = params.mandiRates && params.mandiRates.length > 0 ? params.mandiRates : DEFAULT_MANDI_RATES;
  const { crop, query, district, season, soilType, language, sampleId, matchedArticleId, history } = params;
  const isHi = language === 'hi';
  const q = (query || '').trim().toLowerCase();
  const targetId = sampleId || matchedArticleId;

  // 1. Direct photo / sample card match takes top priority
  if (targetId) {
    const matched = list.find((a) => a.id === targetId) || list[0];
    return {
      queryId: `DS-${Date.now().toString().slice(-5)}`,
      timestamp: new Date().toISOString(),
      sourceType: 'local-dataset',
      detectedIssue: isHi ? matched.titleHi : matched.title,
      issueCategory: matched.category,
      confidenceLevel: 'High',
      severity: matched.severity,
      localizedSummary: isHi ? matched.summaryHi : matched.summaryEn,
      immediateActionSteps: isHi ? matched.stepsHi : matched.stepsEn,
      organicRemedy: isHi ? matched.organicControlHi : matched.organicControl,
      chemicalTreatment: isHi ? matched.chemicalControlHi : matched.chemicalControl,
      preventiveMeasures: [matched.prevention, `District Advisory: ${district} (${matched.peakSeason})`],
      matchedKnowledgeRefs: [`${matched.id}: ${matched.title}`, matched.sourceRef],
      shouldEscalate: matched.severity === 'High',
      escalationReason:
        matched.severity === 'High'
          ? isHi
            ? 'रोग की गंभीरता अधिक होने के कारण कृषि अधिकारी से सलाह लें।'
            : 'High crop risk — confirm dosage with your local Krishi Officer.'
          : '',
    };
  }

  // 2. Greetings / Thanks / Help intent
  if (
    (/^(hi|hello|hey|namaste|namaskar|hii+|thanks|thank you|thx|ok|okay|theek|thik|samajh|dhanyawad|shukriya|नमस्ते|प्रणाम|हेलो|धन्यवाद|शुक्रिया|ठीक)\b/i.test(q) &&
      q.split(/\s+/).length <= 6) ||
    /(what can you do|how to use|help me|kya kar sakte|madad|सहायता|क्या कर सकते)/.test(q)
  ) {
    const isThanks = /(thanks|thank|thx|dhanyawad|shukriya|samajh|धन्यवाद|शुक्रिया)/.test(q);
    return {
      queryId: `QA-${Date.now().toString().slice(-5)}`,
      timestamp: new Date().toISOString(),
      sourceType: 'local-dataset',
      detectedIssue: isHi
        ? isThanks
          ? `शुभकामनाएं! (${crop})`
          : `${crop} कृषि सहायता (${district})`
        : isThanks
        ? `Happy Farming! (${crop})`
        : `${crop} Advisory Assistant (${district})`,
      issueCategory: 'General Agronomy',
      confidenceLevel: 'High',
      severity: 'Low',
      localizedSummary: isThanks
        ? isHi
          ? `आपका स्वागत है! ${district} में ${crop} के लिए जब भी रोग पहचान, खाद-सिंचाई या मंडी भाव की जानकारी चाहिए हो, बस यहां पूछें।`
          : `You are welcome! Ask anytime about ${crop} diseases, pests, fertilizer/irrigation schedules, seeds, or ${district} mandi prices.`
        : isHi
        ? `नमस्ते! मैं ${district} में आपकी ${crop} फसल के लिए तैयार हूँ। आप रोग-कीट, जैविक उपचार, खाद-सिंचाई, बीज किस्में, मौसम सुरक्षा या मंडी भाव पूछ सकते हैं।`
        : `Namaste! I am ready to help with ${crop} in ${district}. Ask about diseases/pests, organic remedies, fertilizer & irrigation, seed varieties, weather care, or mandi prices.`,
      immediateActionSteps: isHi
        ? [
            'बीमारी/कीट लक्षण पूछें या फसल की फोटो अपलोड करें।',
            'खाद, सिंचाई, बीज किस्में या मौसम बचाव सलाह मांगें।',
            'ताज़ा मंडी भाव या KVK हेल्पलाइन नंबर पूछें।',
          ]
        : [
            'Describe crop symptoms or upload a leaf photo from the 10-crop dataset.',
            'Ask about NPK fertilizer, watering stages, seed varieties, or weather care.',
            'Check Bhopal / MP Mandi MSP rates or escalate to a Krishi Officer.',
          ],
      organicRemedy: isHi
        ? 'नीम तेल 1500 ppm (3 मिली/लीटर) का नियमित छिड़काव अधिकांश रस चूसक कीटों से बचाता है।'
        : 'Preventive Neem oil 1500 ppm (3 ml/L water) keeps early sap-sucking pests away.',
      chemicalTreatment: isHi ? 'सटीक पहचान के बाद ही दवा का प्रयोग करें।' : 'Use chemical sprays only after confirming the pest or disease.',
      preventiveMeasures: [`Crop: ${crop}`, `Region: ${district}, Madhya Pradesh`],
      matchedKnowledgeRefs: ['MP KrishiSahayak Field Assistant'],
      shouldEscalate: false,
      escalationReason: '',
    };
  }

  // 3. Helpline / KVK Officer Contact intent
  if (/(helpline|toll free|kvk|krishi vigyan|officer|doctor|phone number|contact|adhikari|हेल्पलाइन|कृषि अधिकारी|नंबर|कॉल)/.test(q)) {
    return {
      queryId: `HL-${Date.now().toString().slice(-5)}`,
      timestamp: new Date().toISOString(),
      sourceType: 'local-dataset',
      detectedIssue: isHi ? `कृषि हेल्पलाइन एवं KVK संपर्क (${district})` : `MP Farmer Helpline & KVK Support (${district})`,
      issueCategory: 'General Agronomy',
      confidenceLevel: 'High',
      severity: 'Low',
      localizedSummary: isHi
        ? 'किसान कॉल सेंटर (1800-180-1551) पर प्रतिदिन सुबह 6 से रात 10 बजे तक मुफ्त सलाह उपलब्ध है, या आप "Ask Officer" बटन से सीधे KVK भोपाल को केस भेज सकते हैं।'
        : 'Call the toll-free Kisan Call Center at 1800-180-1551 (6 AM – 10 PM), or click "Ask Officer" on any diagnosis card to escalate directly to KVK Bhopal.',
      immediateActionSteps: [
        'Kisan Call Center (Toll-Free): 1800-180-1551',
        'Krishi Vigyan Kendra (KVK) Bhopal: Nabibagh, Berasia Road, Bhopal (MP)',
        isHi ? 'किसी भी चैट कार्ड पर "Ask Officer" दबाकर विशेषज्ञ जांच भेजें।' : 'Click "Ask Officer" on any response card for officer verification.',
      ],
      organicRemedy: isHi ? 'खेत की मिट्टी का नमूना नजदीकी KVK में मुफ्त जांच कराएं।' : 'Get soil samples tested at your district KVK lab.',
      chemicalTreatment: 'Not Required',
      preventiveMeasures: ['Keep Farmer ID ready when contacting Krishi Officer Desk.'],
      matchedKnowledgeRefs: ['Kisan Call Center 1800-180-1551', 'KVK Bhopal'],
      shouldEscalate: false,
      escalationReason: '',
    };
  }

  // 4. Mandi Rate / Price / MSP intent
  if (/(mandi|price|rate|msp|bhav|daam|sell|मंडी|भाव|दाम|रेट|बेच)/.test(q)) {
    const explicitCrop = detectExplicitCropInQuery(q);
    const cropKey = (explicitCrop?.cropMatch || crop).split(' ')[0].toLowerCase();
    const rate =
      rates.find((m) => m.crop.toLowerCase().includes(cropKey) || q.includes(m.crop.split(' ')[0].toLowerCase())) ||
      rates[0];
    const allRatesSummary = rates.map(
      (m) => `${isHi ? m.hindiName : m.crop}: MSP ₹${m.mspPerQuintal} / Mandi ₹${m.modalRatePerQuintal}/qtl (${m.mandiLocation})`
    );
    return {
      queryId: `MD-${Date.now().toString().slice(-5)}`,
      timestamp: new Date().toISOString(),
      sourceType: 'local-dataset',
      detectedIssue: isHi
        ? `${rate.hindiName} मंडी भाव एवं MSP (${rate.mandiLocation})`
        : `${rate.crop} Mandi Rate & MSP (${rate.mandiLocation})`,
      issueCategory: 'General Agronomy',
      confidenceLevel: 'High',
      severity: 'Low',
      localizedSummary: isHi
        ? `${rate.mandiLocation} में ${rate.hindiName} का प्रचलित भाव लगभग ₹${rate.modalRatePerQuintal} प्रति क्विंटल और सरकारी MSP ₹${rate.mspPerQuintal} प्रति क्विंटल है।`
        : `At ${rate.mandiLocation}, ${rate.crop} is trading around ₹${rate.modalRatePerQuintal}/quintal against Government MSP of ₹${rate.mspPerQuintal}/quintal.`,
      immediateActionSteps: allRatesSummary.slice(0, 4),
      organicRemedy: isHi
        ? 'बेचने से पहले अनाज को अच्छे से सुखाकर (12% से कम नमी) साफ ग्रेडिंग करें ताकि बेहतर दाम मिले।'
        : 'Dry harvested grain below 12% moisture and clean grade before auction for top modal prices.',
      chemicalTreatment: 'Not Required',
      preventiveMeasures: ['Check e-NAM / Karond Mandi daily bulletin before transport.'],
      matchedKnowledgeRefs: [`MP Mandi & MSP Bulletin (${rate.season})`],
      shouldEscalate: false,
      escalationReason: '',
    };
  }

  // 5. Seed Varieties & Sowing Window intent
  if (/(seed|variety|varieties|beej|bij|sowing|buwai|kism|बीज|बुवाई|किस्म)/.test(q)) {
    const targetCrop = detectExplicitCropInQuery(q)?.cropMatch || crop;
    return {
      queryId: `SD-${Date.now().toString().slice(-5)}`,
      timestamp: new Date().toISOString(),
      sourceType: 'local-dataset',
      detectedIssue: isHi ? `${targetCrop} उन्नत बीज एवं बुवाई सलाह` : `${targetCrop} Improved Seeds & Sowing Guide`,
      issueCategory: 'General Agronomy',
      confidenceLevel: 'High',
      severity: 'Low',
      localizedSummary: isHi
        ? `${district} में ${targetCrop} की अच्छी उपज और रोग प्रतिरोधक क्षमता के लिए प्रमाणित व क्षेत्र-उपयुक्त बीज का बीजोपचार करके समय पर बुवाई करें।`
        : `For ${targetCrop} in ${district}, use certified disease-tolerant MP varieties with proper seed treatment before sowing.`,
      immediateActionSteps: isHi
        ? [
            'गेहूँ: HI-1544 (पूर्णा), GW-322, MP-1203 (बुवाई: नवंबर प्रथम पखवाड़ा)।',
            'सोयाबीन: JS 20-34, JS 20-69, RVS 2001-4 (मानसून की पहली अच्छी बारिश के बाद)।',
            'चना: JG-11, RVG-202 (अक्टूबर अंत से नवंबर मध्य) · मक्का: JM-216 / संकर किस्में।',
            'बुवाई से पहले कार्बेन्डाजिम या ट्राइकोडर्मा (4 ग्राम/किलो बीज) से बीजोपचार जरूर करें।',
          ]
        : [
            'Wheat (Rabi): HI-1544 (Purna), GW-322, MP-1203 — sow first half of November.',
            'Soybean (Kharif): JS 20-34, JS 20-69, RVS 2001-4 — sow after onset of monsoon.',
            'Gram: JG-11, RVG-202 (late Oct–mid Nov) · Mustard: Pusa Bold / Giriraj.',
            'Treat seeds with Trichoderma viride (5 g/kg) or Carbendazim before sowing.',
          ],
      organicRemedy: isHi
        ? 'ट्राइकोडर्मा विरिडी (5 ग्राम/किलो) व राइजोबियम/PSB कल्चर से बीज उपचार करें।'
        : 'Treat seeds organically using Trichoderma viride (5 g/kg) + Rhizobium/PSB bio-culture.',
      chemicalTreatment: isHi
        ? 'भूमि जनित फफूंद से बचाव हेतु कार्बेन्डाजिम + थीरम (2 ग्राम/किलो बीज) से उपचार करें।'
        : 'Seed dressing with Carbendazim + Thiram (2 g/kg seed) prevents early root wilt.',
      preventiveMeasures: ['Purchase tagged certified seeds from MP Beej Nigam or Cooperative Societies.'],
      matchedKnowledgeRefs: [`JNKVV & RVSKVV MP Variety Bulletin (${district})`],
      shouldEscalate: false,
      escalationReason: '',
    };
  }

  // 6. Weather / Rain / Cold / Heat / Frost intent
  if (/(weather|mausam|rain|barish|baarish|cold|thand|frost|pala|heat|garmi|humidity|मौसम|बारिश|ठंड|पाला|गर्मी)/.test(q)) {
    return {
      queryId: `WT-${Date.now().toString().slice(-5)}`,
      timestamp: new Date().toISOString(),
      sourceType: 'local-dataset',
      detectedIssue: isHi ? `${crop} मौसम सुरक्षा सलाह (${district})` : `${crop} Weather & Climate Care (${district})`,
      issueCategory: 'Weather & Irrigation',
      confidenceLevel: 'High',
      severity: 'Low',
      localizedSummary: isHi
        ? `${district} में बदलते मौसम (${season || 'मौसमी बदलाव'}) के दौरान ${crop} को पाला, अत्यधिक बारिश या नमी जनित फफूंद से बचाने के लिए खेत में जल निकासी और हल्की सिंचाई संतुलित रखें।`
        : `During shifting weather in ${district}, protect ${crop} from frost, excess rain waterlogging, or humid fungal outbreaks using timely drainage and calm-hour spraying.`,
      immediateActionSteps: isHi
        ? [
            'तेज बारिश में खेत से अतिरिक्त पानी की निकासी तुरंत खोलें ताकि जड़ सड़न न हो।',
            'अत्यधिक ठंड/पाले की संभावना पर शाम के समय खेत में हल्की सिंचाई करें।',
            'किसी भी दवा का छिड़काव केवल साफ मौसम में सुबह या शाम (कम हवा) में ही करें।',
          ]
        : [
            'Open field drainage channels immediately during heavy rain to prevent root wilt.',
            'Give light evening irrigation when frost (pala) is forecast in Rabi.',
            'Avoid spraying right before rain; spray only during calm morning/evening hours.',
          ],
      organicRemedy: isHi ? 'ठंड/तनाव से बचाव के लिए पोटाश व नीम घोल सहायक है।' : 'Seaweed or dilute NPK 0:0:50 helps crops tolerate temperature stress.',
      chemicalTreatment: isHi ? 'नमी अधिक होने पर फफूंद रोग की निगरानी करें।' : 'Monitor lower leaves closely for fungal spots after cloudy humid days.',
      preventiveMeasures: ['Check IMD Bhopal agromet forecast twice a week.'],
      matchedKnowledgeRefs: [`IMD Bhopal / GKMS Agromet Advisory (${district})`],
      shouldEscalate: false,
      escalationReason: '',
    };
  }

  // 7. Fertilizer / Nutrient / Irrigation Schedule intent
  if (
    /(fertilizer|urea|dap|npk|potash|zinc|nutrient|water|irrigat|schedule|sichai|sinchai|khad|paani|pani|खाद|यूरिया|सिंचाई|पानी|डीएपी|पोटाश|उर्वरक)/.test(
      q
    )
  ) {
    const targetCrop = detectExplicitCropInQuery(q)?.cropMatch || crop;
    const isWaterOnly = /(water|irrigat|sichai|sinchai|paani|pani|सिंचाई|पानी)/.test(q) && !/(urea|dap|fertilizer|khad|खाद|यूरिया)/.test(q);
    const soilNoteEn =
      soilType && soilType.toLowerCase().includes('black')
        ? 'Black Cotton Soil holds moisture longer—avoid over-watering and ensure drainage.'
        : 'Maintain light, uniform irrigation without waterlogging.';
    const soilNoteHi =
      soilType && soilType.toLowerCase().includes('black')
        ? 'काली मिट्टी में नमी देर तक टिकती है, इसलिए अधिक सिंचाई और जलभराव से बचें।'
        : 'खेत में हल्की व समान सिंचाई करें, पानी जमा न होने दें।';

    return {
      queryId: `AG-${Date.now().toString().slice(-5)}`,
      timestamp: new Date().toISOString(),
      sourceType: 'local-dataset',
      detectedIssue: isHi
        ? isWaterOnly
          ? `${targetCrop} सिंचाई सलाह (${district})`
          : `${targetCrop} खाद एवं सिंचाई प्रबंधन (${district})`
        : isWaterOnly
        ? `${targetCrop} Irrigation Guidance (${district})`
        : `${targetCrop} Fertilizer & Irrigation Schedule (${district})`,
      issueCategory: isWaterOnly ? 'Weather & Irrigation' : 'Nutrient Deficiency',
      confidenceLevel: 'High',
      severity: 'Low',
      localizedSummary: isHi
        ? `${district} की ${soilType || 'मिट्टी'} और ${season || 'वर्तमान'} सीजन में ${targetCrop} के लिए संतुलित पोषण और समय पर सिंचाई जरूरी है। ${soilNoteHi}`
        : `For ${targetCrop} in ${district} (${soilType || 'local soil'}, ${season || 'current season'}), balanced basal nutrition and stage-wise watering maximize yield. ${soilNoteEn}`,
      immediateActionSteps: isHi
        ? [
            'बुवाई के समय सड़ी गोबर खाद/कम्पोस्ट और संतुलित DAP + पोटाश आधार खुराक के रूप में दें।',
            'फसल में नाइट्रोजन (यूरिया) को 2–3 बराबर भागों में सिंचाई के बाद दें—रोग दिखने पर यूरिया रोक दें।',
            'फूल और दाने/फली बनते समय मिट्टी में हल्की नमी बनाए रखें (क्रांतिक अवस्था सिंचाई)।',
          ]
        : [
            'Apply well-rotted FYM compost with balanced basal DAP + MOP at sowing.',
            'Split Nitrogen (Urea) into 2–3 doses right after light irrigation; pause Urea if fungal spots appear.',
            'Prioritize critical irrigation during flowering and grain/pod filling stages.',
          ],
      organicRemedy: isHi
        ? '2–3 टन प्रति एकड़ सड़ी गोबर खाद के साथ जीवामृत या PSB/Azotobacter जैव उर्वरक का उपयोग करें।'
        : 'Mix 2–3 tons/acre decomposed FYM with Rhizobium/Azotobacter + PSB bio-fertilizer.',
      chemicalTreatment: isHi
        ? 'पीलेपन या सूक्ष्म पोषक कमी पर NPK 19:19:19 (5 ग्राम/लीटर) या जिंक सल्फेट + बुझे चूने का छिड़काव करें।'
        : 'For leaf yellowing from nutrient stress, spray water-soluble NPK 19:19:19 (5 g/L) during cool hours.',
      preventiveMeasures: [
        isHi ? 'हर 2–3 साल में मिट्टी परीक्षण (Soil Health Card) जरूर कराएं।' : 'Test soil every 2–3 years under Soil Health Card scheme.',
        soilNoteEn,
      ],
      matchedKnowledgeRefs: [`JNKVV / RVSKVV MP Agronomy Guide (${district})`],
      shouldEscalate: false,
      escalationReason: '',
    };
  }

  // 8. Follow-up question on prior diagnosed crop issue (when no different crop was explicitly named)
  const explicitCropMention = detectExplicitCropInQuery(q);
  const isFollowUpAspect =
    /(dose|dosage|kitna|kitni|how much|organic|jaivik|gharelu|spray|chemical|dawa|ilaj|upay|treatment|symptom|lakshan|cause|karan|prevent|bachav|roktham|isko|iska|इसकी|इसका|कितना|मात्रा|जैविक|दवा|बचाव|लक्षण|कारण|इलाज)/.test(
      q
    ) &&
    !explicitCropMention &&
    Boolean(history && history.length > 0);

  let priorArticle: KnowledgeArticle | undefined;
  if (isFollowUpAspect && history) {
    const lastBotText = [...history]
      .reverse()
      .find((h) => h.role === 'assistant')
      ?.text.toLowerCase();
    if (lastBotText) {
      priorArticle = list.find(
        (k) => lastBotText.includes(k.title.toLowerCase()) || lastBotText.includes(k.titleHi.toLowerCase())
      );
    }
  }

  if (isFollowUpAspect && priorArticle) {
    const wantsOrganic = /(organic|jaivik|gharelu|जैविक|घरेलू)/.test(q);
    const wantsSymptoms = /(symptom|lakshan|pehchan|दिखता|लक्षण|पहचान)/.test(q);
    const wantsCause = /(cause|karan|kyon|kyu|क्यों|कारण)/.test(q);
    const wantsPrevent = /(prevent|bachav|roktham|बचाव|रोकथाम)/.test(q);

    let titleSuffixEn = 'Treatment & Spray Dosage';
    let titleSuffixHi = 'दवा एवं छिड़काव मात्रा';
    let summaryText = isHi
      ? `${priorArticle.titleHi} के लिए अनुशंसित दवा: ${priorArticle.chemicalControlHi}`
      : `Recommended treatment for ${priorArticle.title}: ${priorArticle.chemicalControl}`;
    let stepList = isHi ? priorArticle.stepsHi : priorArticle.stepsEn;

    if (wantsOrganic) {
      titleSuffixEn = 'Organic / Bio-Control';
      titleSuffixHi = 'जैविक एवं घरेलू उपचार';
      summaryText = isHi
        ? `${priorArticle.titleHi} के जैविक नियंत्रण के लिए: ${priorArticle.organicControlHi}`
        : `Organic control for ${priorArticle.title}: ${priorArticle.organicControl}`;
    } else if (wantsSymptoms) {
      titleSuffixEn = 'Key Field Symptoms';
      titleSuffixHi = 'प्रमुख लक्षण पहचान';
      summaryText = isHi
        ? `${priorArticle.titleHi} का मुख्य कारण (${priorArticle.pathogenOrCause}) है। खेत में ये प्रमुख लक्षण दिखाई देते हैं:`
        : `${priorArticle.title} is caused by ${priorArticle.pathogenOrCause}. Check your crop for these exact field symptoms:`;
      stepList = priorArticle.symptoms;
    } else if (wantsCause) {
      titleSuffixEn = 'Cause & Spread Conditions';
      titleSuffixHi = 'रोग का कारण एवं फैलाव';
      summaryText = isHi
        ? `${priorArticle.titleHi} मुख्य रूप से ${priorArticle.pathogenOrCause} के कारण ${priorArticle.peakSeason} में फैलता है।`
        : `${priorArticle.title} is caused by ${priorArticle.pathogenOrCause} and peaks during ${priorArticle.peakSeason}.`;
      stepList = priorArticle.symptoms;
    } else if (wantsPrevent) {
      titleSuffixEn = 'Prevention Plan';
      titleSuffixHi = 'आगामी बचाव उपाय';
      summaryText = isHi
        ? `${priorArticle.titleHi} से आगे बचाव: ${priorArticle.prevention}`
        : `To prevent ${priorArticle.title} in upcoming cycles: ${priorArticle.prevention}`;
      stepList = [priorArticle.prevention, ...(isHi ? priorArticle.stepsHi.slice(0, 2) : priorArticle.stepsEn.slice(0, 2))];
    }

    return {
      queryId: `FU-${Date.now().toString().slice(-5)}`,
      timestamp: new Date().toISOString(),
      sourceType: 'local-dataset',
      detectedIssue: isHi ? `${priorArticle.titleHi} — ${titleSuffixHi}` : `${priorArticle.title} — ${titleSuffixEn}`,
      issueCategory: priorArticle.category,
      confidenceLevel: 'High',
      severity: priorArticle.severity,
      localizedSummary: summaryText,
      immediateActionSteps: stepList,
      organicRemedy: isHi ? priorArticle.organicControlHi : priorArticle.organicControl,
      chemicalTreatment: isHi ? priorArticle.chemicalControlHi : priorArticle.chemicalControl,
      preventiveMeasures: [priorArticle.prevention, `District Advisory: ${district}`],
      matchedKnowledgeRefs: [`${priorArticle.id}: ${priorArticle.title}`, priorArticle.sourceRef],
      shouldEscalate: priorArticle.severity === 'High',
      escalationReason: '',
    };
  }

  // 9. Explicit symptom / crop match across all 10 MP classes
  const normalizedCrop = crop.toLowerCase();
  const normalizedDistrict = district.toLowerCase();
  const pestHints = ['pest', 'insect', 'bug', 'worm', 'borer', 'aphid', 'caterpillar', 'keeda', 'keede', 'illi', 'mahoo', 'कीड़ा', 'कीड़े', 'कीट', 'इल्ली', 'माहू'];
  const diseaseHints = ['disease', 'fungus', 'rust', 'blight', 'spot', 'rings', 'yellow', 'mosaic', 'wilt', 'blotch', 'blast', 'purple', 'रोग', 'फफूंद', 'धब्बे', 'पीला', 'झुलसा', 'झोंका', 'बैंगनी', 'उकठा'];
  const queryHasPest = pestHints.some((h) => q.includes(h));
  const queryHasDisease = diseaseHints.some((h) => q.includes(h));

  const scored = list.map((item) => {
    let explicitScore = 0;
    let contextScore = 0;
    if (explicitCropMention) {
      if (explicitCropMention.articleId && item.id === explicitCropMention.articleId) explicitScore += 14;
      else if (item.crop === explicitCropMention.cropMatch) explicitScore += 10;
    } else if (
      item.crop.toLowerCase() === normalizedCrop ||
      normalizedCrop.includes(item.crop.split(' ')[0].toLowerCase())
    ) {
      contextScore += 1;
    }
    if (queryHasPest && item.category === 'Pest') explicitScore += 4;
    if (queryHasDisease && item.category === 'Disease') explicitScore += 3;
    if (item.highRiskDistricts.some((d) => d.toLowerCase() === normalizedDistrict)) contextScore += 1;
    const words = [
      ...item.title.toLowerCase().split(/[\s()/]+/),
      ...item.titleHi.toLowerCase().split(/[\s()/]+/),
      ...item.symptoms.join(' ').toLowerCase().split(/[\s()/]+/),
      ...item.pathogenOrCause.toLowerCase().split(/[\s()/]+/),
    ];
    for (const w of words) {
      if (w.length > 3 && q.includes(w)) explicitScore += 3;
    }
    return { item, totalScore: explicitScore + contextScore };
  });
  const topCandidate = scored.sort((a, b) => b.totalScore - a.totalScore)[0]?.item;

  const hasExplicitSignal =
    Boolean(explicitCropMention) ||
    /(pest|insect|bug|worm|borer|aphid|caterpillar|disease|fungus|rust|blight|spot|rings|yellow|mosaic|wilt|blotch|blast|purple|hole|chew|curling|sticky|powder|streak|कीड़ा|कीड़े|कीट|इल्ली|माहू|रोग|फफूंद|धब्बे|पीला|झुलसा|झोंका|बैंगनी|उकठा|छेद|पाउडर|धारियां)/.test(
      q
    );

  if (hasExplicitSignal && topCandidate) {
    return {
      queryId: `DS-${Date.now().toString().slice(-5)}`,
      timestamp: new Date().toISOString(),
      sourceType: 'local-dataset',
      detectedIssue: isHi ? topCandidate.titleHi : topCandidate.title,
      issueCategory: topCandidate.category,
      confidenceLevel: explicitCropMention ? 'High' : 'Moderate',
      severity: topCandidate.severity,
      localizedSummary: isHi ? topCandidate.summaryHi : topCandidate.summaryEn,
      immediateActionSteps: isHi ? topCandidate.stepsHi : topCandidate.stepsEn,
      organicRemedy: isHi ? topCandidate.organicControlHi : topCandidate.organicControl,
      chemicalTreatment: isHi ? topCandidate.chemicalControlHi : topCandidate.chemicalControl,
      preventiveMeasures: [topCandidate.prevention, `District Advisory: ${district} (${topCandidate.peakSeason})`],
      matchedKnowledgeRefs: [`${topCandidate.id}: ${topCandidate.title}`, topCandidate.sourceRef],
      shouldEscalate: topCandidate.severity === 'High',
      escalationReason:
        topCandidate.severity === 'High'
          ? isHi
            ? 'रोग की गंभीरता अधिक होने के कारण कृषि अधिकारी से सलाह लें।'
            : 'High crop risk — confirm dosage with your local Krishi Officer.'
          : '',
    };
  }

  // 10. Clean general response when query didn't specify a disease/symptom (never repeats prior photo blindly)
  const cropSpecificExamples = list.filter((k) => k.crop === crop);
  const cropTopics = (cropSpecificExamples.length > 0 ? cropSpecificExamples : list.slice(0, 3)).map((k) =>
    isHi ? `${k.titleHi} (${k.category})` : `${k.title} (${k.category})`
  );

  return {
    queryId: `GN-${Date.now().toString().slice(-5)}`,
    timestamp: new Date().toISOString(),
    sourceType: 'local-dataset',
    detectedIssue: isHi ? `${crop} के लिए प्रश्न मार्गदर्शन` : `${crop} Query Guidance`,
    issueCategory: 'General Agronomy',
    confidenceLevel: 'Moderate',
    severity: 'Low',
    localizedSummary: isHi
      ? `आपका प्रश्न "${query}" प्राप्त हुआ। ${district} में ${crop} के बारे में सटीक सलाह के लिए कृपया फसल का मुख्य लक्षण (जैसे पीले धब्बे, इल्ली/कीट, मुरझाना) लिखें, या खाद, सिंचाई, बीज किस्में व मंडी भाव के बारे में पूछें।`
      : `Received your question: "${query}". For accurate guidance on ${crop} in ${district}, mention specific symptoms (e.g., yellow spots, leaf holes, aphids, wilting), or ask about fertilizer, irrigation, seeds, weather, or mandi prices.`,
    immediateActionSteps: isHi
      ? [
          `${crop} की प्रमुख समस्याएं: ${cropTopics.join(' · ')}`,
          'पत्ती की फोटो अपलोड करें (10-क्लास डेटासेट से तुरंत पहचान होगी)।',
          'सटीक मात्रा के लिए "खाद/सिंचाई", "मंडी भाव" या "बीज किस्में" लिखकर पूछें।',
        ]
      : [
          `Common ${crop} issues monitored: ${cropTopics.join(' · ')}`,
          'Upload a crop photo for instant 10-image classified dataset diagnosis.',
          'Ask about "fertilizer schedule", "mandi rate", "seed varieties", or "organic treatment".',
        ],
    organicRemedy: isHi
      ? 'सामान्य बचाव के लिए नीम तेल 1500 ppm (3 मिली/लीटर) का छिड़काव उपयोगी है।'
      : 'Preventive Neem oil 1500 ppm (3 ml/L) helps keep common pests under control.',
    chemicalTreatment: isHi ? 'सही लक्षण पुष्टि के बाद ही दवा चुनें।' : 'Confirm symptom or upload a crop photo before applying sprays.',
    preventiveMeasures: [`District: ${district}`, `Crop: ${crop}`],
    matchedKnowledgeRefs: ['MP KVK Multi-Topic Advisory Engine'],
    shouldEscalate: false,
    escalationReason: '',
  };
}

export function getCachedEscalations(): EscalationTicket[] {
  try {
    const raw = localStorage.getItem(ESCALATIONS_STORAGE_KEY);
    if (!raw) return SEED_ESCALATIONS;
    const parsed = JSON.parse(raw) as EscalationTicket[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_ESCALATIONS;
  } catch {
    return SEED_ESCALATIONS;
  }
}

export function saveCachedEscalations(tickets: EscalationTicket[]): void {
  try {
    localStorage.setItem(ESCALATIONS_STORAGE_KEY, JSON.stringify(tickets));
  } catch {
    // Ignore storage errors
  }
}
