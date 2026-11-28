export const EXPERIMENT_TARGETS = [
  {
    sequence: 1,
    target_job_id: 'target-gm',
    target_title: 'General Manager',
    target_hotel: 'The Trans Resort Seminyak',
    target_area: 'Seminyak',
    department: 'Management',
    description: 'Temukan dan buka halaman detail lowongan "General Manager" di Seminyak, lalu klik tombol "Apply Now" pada halaman detail.',
    slot_index: 7 // Placed at index 7 (depth ~8th card)
  },
  {
    sequence: 2,
    target_job_id: 'target-chef',
    target_title: 'Executive Chef',
    target_hotel: 'Kayumanis Nusa Dua Private Villa',
    target_area: 'Nusa Dua',
    department: 'Food & Beverage',
    description: 'Temukan dan buka halaman detail lowongan "Executive Chef" di Nusa Dua, lalu klik tombol "Apply Now" pada halaman detail.',
    slot_index: 7 // Equated depth
  },
  {
    sequence: 3,
    target_job_id: 'target-fom',
    target_title: 'Front Office Manager',
    target_hotel: 'Alila Seminyak Beachfront',
    target_area: 'Seminyak',
    department: 'Front Office',
    description: 'Temukan dan buka halaman detail lowongan "Front Office Manager" di Seminyak, lalu klik tombol "Apply Now" pada halaman detail.',
    slot_index: 7 // Equated depth
  }
];

export const LATIN_SQUARE_ORDERS = [
  '10-20-30',
  '20-30-10',
  '30-10-20'
];

export function parseLatinSquareOrder(orderStr) {
  return orderStr.split('-').map(Number);
}

const buildJob = (id, title, hotel, area, department, job_type, experience_level, min_years, salary_min, salary_max, posted_at, is_target = false) => ({
  id,
  slug: `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${id}`,
  title,
  hotel,
  area,
  department,
  job_type,
  experience_level,
  min_years,
  salary_min,
  salary_max,
  posted_at,
  is_target,
  is_featured: is_target,
  summary: `Bergabunglah bersama tim profesional ${department} di ${hotel}, Bali dan nikmati jenjang karir hospitality berstandar internasional.`,
  responsibilities: [
    'Memimpin serta mengawasi operasional harian departemen dengan dedikasi tinggi.',
    'Menjamin kepuasan tamu sesuai standar pelayanan bintang lima.',
    'Meningkatkan efisiensi kerja tim serta membina koordinasi antar divisi.',
    'Menyusun laporan kinerja berkala dan evaluasi kepatuhan operasional.'
  ],
  requirements: [
    `Pengalaman kerja minimal ${min_years} tahun di bidang perhotelan atau industri terkait.`,
    'Kemampuan komunikasi bahasa Inggris yang baik dan kepemimpinan yang solid.',
    'Sikap ramah, berintegritas, serta mampu bekerja dinamis dalam ritme cepat.',
    'Memiliki sertifikasi atau pendidikan formal yang relevan.'
  ],
  benefits: [
    'Gaji pokok kompetitif beserta pembagian service charge bulanan hotel.',
    'Asuransi kesehatan lengkap, BPJS Ketenagakerjaan & Kesehatan.',
    'Fasilitas makan kerja duty meal harian dan seragam resmi.',
    'Program pelatihan profesional dan jenjang karir terstruktur.'
  ]
});

export function generateBaseJobs(targetJob) {
  const fillers = [
    buildJob('f-1', 'Food & Beverage Supervisor', 'Potato Head Beach Club', 'Seminyak', 'Food & Beverage', 'full_time', 'mid', 3, 7000000, 9500000, '2 jam lalu'),
    buildJob('f-2', 'Spa Therapist', 'Maya Ubud Resort & Spa', 'Ubud', 'Spa & Wellness', 'full_time', 'junior', 1, 4500000, 6000000, '3 jam lalu'),
    buildJob('f-3', 'Assistant Chief Engineer', 'W Bali - Seminyak', 'Seminyak', 'Engineering', 'full_time', 'senior', 5, 12000000, 16000000, '4 jam lalu'),
    buildJob('f-4', 'Sous Chef - Asian Cuisine', 'Sundara Four Seasons', 'Jimbaran', 'Food & Beverage', 'full_time', 'senior', 4, 10000000, 14000000, '5 jam lalu'),
    buildJob('f-5', 'Sales Executive - MICE', 'The Mulia Bali', 'Nusa Dua', 'Sales & Marketing', 'full_time', 'mid', 2, 8000000, 11000000, '6 jam lalu'),
    buildJob('f-6', 'Duty Manager', 'Padma Resort Legian', 'Kuta / Legian', 'Front Office', 'full_time', 'mid', 3, 7500000, 10000000, '8 jam lalu'),
    buildJob('f-7', 'Guest Experience Ambassador', 'Bulgari Resort Bali', 'Uluwatu', 'Front Office', 'full_time', 'junior', 1, 6000000, 8500000, '10 jam lalu'),
    
    // Target will be inserted at index 7
    
    buildJob('f-8', 'Human Resources Coordinator', 'RIMBA by AYANA Bali', 'Jimbaran', 'HR & GA', 'full_time', 'junior', 1, 5000000, 7000000, '12 jam lalu'),
    buildJob('f-9', 'Pastry Commis', 'Apurva Kempinski Bali', 'Nusa Dua', 'Food & Beverage', 'full_time', 'fresh_graduate', 0, 4000000, 5500000, '1 hari lalu'),
    buildJob('f-10', 'Barista & Mixologist', 'Desa Potato Head', 'Seminyak', 'Food & Beverage', 'kontrak', 'junior', 1, 4500000, 6000000, '1 hari lalu'),
    buildJob('f-11', 'Revenue Analyst', 'Marriott Bali Nusa Dua', 'Nusa Dua', 'Revenue / E-Commerce', 'full_time', 'mid', 3, 9000000, 13000000, '1 hari lalu'),
    buildJob('f-12', 'Housekeeping Supervisor', 'COMO Uma Ubud', 'Ubud', 'Housekeeping', 'full_time', 'mid', 2, 6500000, 8500000, '2 hari lalu'),
    buildJob('f-13', 'Digital Marketing Specialist', 'Discovery Kartika Plaza', 'Kuta / Legian', 'Sales & Marketing', 'full_time', 'mid', 3, 7500000, 10500000, '2 hari lalu'),
    buildJob('f-14', 'Guest Service Agent', 'Hard Rock Hotel Bali', 'Kuta / Legian', 'Front Office', 'full_time', 'fresh_graduate', 0, 4200000, 5800000, '2 hari lalu'),
    buildJob('f-15', 'Security Supervisor', 'St. Regis Bali Resort', 'Nusa Dua', 'Security', 'full_time', 'senior', 5, 7000000, 9500000, '3 hari lalu'),
    buildJob('f-16', 'Landscape & Pool Attendant', 'Hanging Gardens of Bali', 'Ubud', 'Engineering', 'kontrak', 'fresh_graduate', 0, 3800000, 5000000, '3 hari lalu'),
    buildJob('f-17', 'Cost Controller', 'Renaissance Bali Uluwatu', 'Uluwatu', 'Finance & Accounting', 'full_time', 'mid', 3, 8000000, 11000000, '3 hari lalu'),
    buildJob('f-18', 'Event Coordinator', 'InterContinental Bali Resort', 'Jimbaran', 'Sales & Marketing', 'full_time', 'junior', 1, 5500000, 7500000, '4 hari lalu'),
    buildJob('f-19', 'Purchasing Officer', 'Anantara Seminyak Bali', 'Seminyak', 'Finance & Accounting', 'full_time', 'junior', 1, 5000000, 7000000, '4 hari lalu')
  ];

  const targetEntry = buildJob(
    targetJob.target_job_id,
    targetJob.target_title,
    targetJob.target_hotel,
    targetJob.target_area,
    targetJob.department,
    'full_time',
    'manager',
    8,
    25000000,
    40000000,
    'Baru saja',
    true
  );

  const list = [...fillers];
  list.splice(targetJob.slot_index, 0, targetEntry);
  return list;
}

export const EXPERIMENT_ADS = [
  { id: 'ad-1', sponsor: 'Bali Hospitality Academy', headline: 'Sertifikasi Manajemen Hotel Internasional', body: 'Tingkatkan kualifikasi perhotelan Anda dengan akreditasi AHLEI resmi di Bali.', cta: 'Pelajari Diskon 25%' },
  { id: 'ad-2', sponsor: 'EcoAmenities Bali', headline: 'Perlengkapan Hotel Ramah Lingkungan & Biodegradable', body: 'Supplier terpercaya lebih dari 150 resor bintang 5 di Bali dan Lombok.', cta: 'Minta Katalog Gratis' },
  { id: 'ad-3', sponsor: 'ProClean Linen Solution', headline: 'Layanan Laundry Industri Resor Berkapasitas Tinggi', body: 'Jaminan sanitasi higienis standar internasional dan penjemputan on-time 24 jam.', cta: 'Konsultasi Sekarang' },
  { id: 'ad-4', sponsor: 'VillasTech PMS', headline: 'Software Property Management System Cloud No. 1', body: 'Kelola reservasi, housekeeping, & OTA terpusat otomatis tanpa kendala.', cta: 'Coba Demo 14 Hari' },
  { id: 'ad-5', sponsor: 'Bali Culinary Suppliers', headline: 'Bahan Makanan Organik & Seafood Segar Jimbaran', body: 'Pasokan harian langsung dari nelayan dan perkebunan hidroponik Bedugul.', cta: 'Lihat Daftar Harga' },
  { id: 'ad-6', sponsor: 'Island Insurance Pro', headline: 'Asuransi Kesehatan Karyawan Hospitalitas Premium', body: 'Perlindungan menyeluruh rawat inap & jalan di seluruh RS ternama Bali.', cta: 'Hitung Premi Tim' }
];
