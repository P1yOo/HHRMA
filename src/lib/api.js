import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
export const supabase = url && key ? createClient(url, key) : null

export const LEVELS = [
  { id: 'fresh_graduate', label: 'Fresh graduate', hint: '0 tahun' },
  { id: 'junior', label: 'Junior', hint: '1–2 tahun' },
  { id: 'mid', label: 'Menengah', hint: '3–5 tahun' },
  { id: 'senior', label: 'Senior', hint: '5+ tahun' },
  { id: 'manager', label: 'Manajer', hint: 'Memimpin tim' },
]
export const LEVEL_LABEL = Object.fromEntries(LEVELS.map(l => [l.id, l.label]))
export const TYPES = { full_time: 'Penuh waktu', part_time: 'Paruh waktu', kontrak: 'Kontrak', magang: 'Magang' }
export const AREAS = ['Seminyak', 'Ubud', 'Nusa Dua', 'Canggu', 'Sanur', 'Uluwatu']
export const DEPTS = ['Front Office', 'F&B Service', 'Kitchen', 'Housekeeping', 'Sales & Marketing', 'Spa & Wellness']

const J = (i, title, hotel, area, department, job_type, experience_level, min_years, a, b, days, f = false) => ({
  id: String(i), slug: `${title.toLowerCase().replace(/[^a-z]+/g, '-')}-${i}`, title, hotel, area, department, job_type,
  experience_level, min_years, salary_min: a * 1e6, salary_max: b * 1e6, is_featured: f,
  posted_at: new Date(Date.now() - days * 864e5).toISOString(),
  summary: `Bergabung dengan tim ${department} di ${hotel} dan bantu tamu merasakan keramahan khas Bali.`,
  responsibilities: ['Melayani tamu dengan ramah dan profesional', 'Menjaga standar operasional dan kebersihan area kerja', 'Berkoordinasi dengan tim dan departemen lain', 'Mencatat dan melaporkan kebutuhan tamu dengan jelas'],
  requirements: ['Komunikasi baik dalam Bahasa Indonesia dan Inggris', 'Bersedia bekerja shift, termasuk akhir pekan', min_years ? `Pengalaman minimal ${min_years} tahun di bidang serupa` : 'Fresh graduate dipersilakan melamar', 'Pendidikan minimal D3/S1 Perhotelan atau setara'],
  benefits: ['Makan 3x sehari', 'Service charge', 'BPJS Kesehatan & Ketenagakerjaan', 'Jenjang karier dan pelatihan'],
})
export const MOCK_JOBS = [
  J(1, 'Front Office Associate', 'Samudra Seminyak Resort', 'Seminyak', 'Front Office', 'full_time', 'fresh_graduate', 0, 5, 7, 1, true),
  J(2, 'Commis Chef', 'Padi Ubud Villas', 'Ubud', 'Kitchen', 'full_time', 'junior', 1, 5.5, 7.5, 2),
  J(3, 'Restaurant Supervisor', 'Karang Nusa Dua Hotel', 'Nusa Dua', 'F&B Service', 'full_time', 'mid', 3, 8, 11, 3, true),
  J(4, 'Executive Housekeeper', 'Biru Sanur Beach Hotel', 'Sanur', 'Housekeeping', 'full_time', 'senior', 6, 14, 18, 4),
  J(5, 'Hotel General Manager', 'Cliffside Uluwatu', 'Uluwatu', 'Front Office', 'full_time', 'manager', 10, 35, 50, 5),
  J(6, 'Spa Therapist', 'Teduh Canggu Wellness', 'Canggu', 'Spa & Wellness', 'kontrak', 'junior', 1, 5, 7, 6),
  J(7, 'Management Trainee', 'Samudra Seminyak Resort', 'Seminyak', 'Sales & Marketing', 'magang', 'fresh_graduate', 0, 3, 4, 7),
  J(8, 'Sales Manager', 'Karang Nusa Dua Hotel', 'Nusa Dua', 'Sales & Marketing', 'full_time', 'senior', 5, 16, 22, 8),
]

function applyMockFilters(f = {}) {
  const s = (f.q || '').toLowerCase()
  return MOCK_JOBS
    .filter(j =>
      (!s || (j.title + j.hotel).toLowerCase().includes(s)) &&
      (!f.level || f.level.split(',').includes(j.experience_level)) &&
      (!f.area || j.area === f.area) && (!f.dept || j.department === f.dept) && (!f.type || j.job_type === f.type))
    .sort((a, b) => new Date(b.posted_at) - new Date(a.posted_at))
}

export async function listJobsPage(f = {}, { page = 1, limit = 10 } = {}) {
  const safePage = Math.max(1, Number(page) || 1)
  const from = (safePage - 1) * limit
  const to = from + limit - 1
  if (supabase) {
    let q = supabase.from('jobs').select('*', { count: 'exact' }).eq('status', 'open').order('posted_at', { ascending: false }).range(from, to)
    if (f.q) q = q.or(`title.ilike.%${f.q}%,hotel.ilike.%${f.q}%`)
    if (f.level) q = q.in('experience_level', f.level.split(','))
    if (f.area) q = q.eq('area', f.area)
    if (f.dept) q = q.eq('department', f.dept)
    if (f.type) q = q.eq('job_type', f.type)
    const { data, count, error } = await q
    if (error) throw error
    const total = count ?? data.length
    return { items: data, total, page: safePage, totalPages: Math.max(1, Math.ceil(total / limit)) }
  }
  const all = applyMockFilters(f)
  const total = all.length
  return { items: all.slice(from, to + 1), total, page: safePage, totalPages: Math.max(1, Math.ceil(total / limit)) }
}

export async function listJobs(f = {}) {
  const { items } = await listJobsPage(f, { page: 1, limit: Number(f.limit) || 10 })
  return items
}
export async function getJob(slug) {
  if (supabase) { const { data, error } = await supabase.from('jobs').select('*').eq('slug', slug).single(); if (error) throw error; return data }
  return MOCK_JOBS.find(j => j.slug === slug) || null
}
export async function submitApplication({ job, file, ...f }) {
  if (!supabase) return new Promise(r => setTimeout(r, 700))
  let cv_path = null
  if (file) {
    cv_path = `${job.id}/${Date.now()}-${file.name.replace(/\s+/g, '_')}`
    const { error } = await supabase.storage.from('cv').upload(cv_path, file)
    if (error) throw error
  }
  const { error } = await supabase.from('applications').insert({ job_id: job.id, full_name: f.name, email: f.email, phone: f.phone, cover_note: f.note, cv_path })
  if (error) throw error
}
export async function submitJob(d) {
  if (!supabase) return new Promise(r => setTimeout(r, 700))
  const lines = t => (t || '').split('\n').map(x => x.trim()).filter(Boolean)
  const { error } = await supabase.from('jobs').insert({
    slug: `${d.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
    title: d.title, hotel: d.hotel, area: d.area, department: d.department, job_type: d.job_type, experience_level: d.experience_level,
    salary_min: d.salary_min || null, salary_max: d.salary_max || null, summary: d.summary, requirements: lines(d.requirements),
    contact_email: d.contact_email, status: 'draft' })
  if (error) throw error
}
export const rupiah = n => 'Rp ' + (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt'
export const salary = j => j.salary_min ? `${rupiah(j.salary_min)} – ${rupiah(j.salary_max)}` : 'Gaji dirahasiakan'
export const ago = d => { const n = Math.max(0, Math.round((Date.now() - new Date(d)) / 864e5)); return n === 0 ? 'Hari ini' : `${n} hari lalu` }
