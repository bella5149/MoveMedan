
'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

type ModuleContent = {
  badge: string
  steps: { title: string; body: string }[]
  options: { id: string; label: string }[]
  question: string
  correctAnswer: string
}

type LearningModule = {
  id: string
  title: string
  description: string
  content: ModuleContent | string | null
  category: string
  duration_minutes: number
  eco_points: number
  order_number: number
  is_published: boolean
  created_at: string
  slug: string
}

const emptyContent: ModuleContent = {
  badge: 'Penjelajah Mobilitas Hijau',
  steps: [
    { title: 'Langkah pertama', body: 'Tuliskan materi pembelajaran di sini.' },
    { title: 'Langkah kedua', body: 'Tambahkan penjelasan berikutnya.' },
    { title: 'Langkah ketiga', body: 'Tambahkan penjelasan terakhir.' },
  ],
  options: [
    { id: 'a', label: 'Pilihan jawaban pertama' },
    { id: 'b', label: 'Pilihan jawaban kedua' },
    { id: 'c', label: 'Pilihan jawaban ketiga' },
  ],
  question: 'Tuliskan pertanyaan kuis di sini.',
  correctAnswer: 'a',
}



// Konten lama mungkin tersimpan sebagai JSON string yang ter-encode lebih dari sekali.
// Fungsi ini mengubahnya kembali menjadi object agar steps dapat dibaca dengan benar.
function normalizeModuleContent(value: unknown): ModuleContent {
  let parsed = value

  for (let attempt = 0; attempt < 3 && typeof parsed === 'string'; attempt += 1) {
    try {
      parsed = JSON.parse(parsed)
    } catch {
      return emptyContent
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return emptyContent
  }

  const content = parsed as Partial<ModuleContent>

  return {
    badge: typeof content.badge === 'string' ? content.badge : emptyContent.badge,
    steps: Array.isArray(content.steps)
      ? content.steps.filter(
          (step): step is { title: string; body: string } =>
            !!step &&
            typeof step === 'object' &&
            typeof step.title === 'string' &&
            typeof step.body === 'string',
        )
      : emptyContent.steps,
    options: Array.isArray(content.options)
      ? content.options.filter(
          (option): option is { id: string; label: string } =>
            !!option &&
            typeof option === 'object' &&
            typeof option.id === 'string' &&
            typeof option.label === 'string',
        )
      : emptyContent.options,
    question:
      typeof content.question === 'string' ? content.question : emptyContent.question,
    correctAnswer:
      typeof content.correctAnswer === 'string'
        ? content.correctAnswer
        : emptyContent.correctAnswer,
  }
}

const initialForm = {
  title: '',
  description: '',
  category: 'DASAR MOBILITAS',
  duration_minutes: 5,
  eco_points: 30,
  order_number: 1,
  is_published: false,
  slug: '',
  content: JSON.stringify(emptyContent, null, 2),
}

const categories = [
  'DASAR MOBILITAS',
  'LAYANAN MEDAN',
  'PANDUAN PERJALANAN',
  'PANDUAN RUTE',
  'MOBILITAS HIJAU',
  'ETIKA & KESELAMATAN',
  'LAINNYA',
]

function createSlug(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function ModuleManager() {
  const supabase = useMemo(() => createClient(), [])

  const [modules, setModules] = useState<LearningModule[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(initialForm)
  const [contentError, setContentError] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function loadModules() {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('learning_modules')
      .select('*')
      .order('order_number', { ascending: true })

    if (error) {
      setError(error.message)
      setModules([])
    } else {
      setModules(
        (data || []).map((item) => ({
          ...(item as LearningModule),
          content: normalizeModuleContent((item as LearningModule).content),
        })),
      )
    }

    setLoading(false)
  }

  useEffect(() => {
    loadModules()
  }, [])

  const filteredModules = modules.filter((module) => {
    const matchesSearch =
      module.title.toLowerCase().includes(search.toLowerCase()) ||
      module.description.toLowerCase().includes(search.toLowerCase())

    const matchesFilter =
      filter === 'all' ||
      (filter === 'published' && module.is_published) ||
      (filter === 'draft' && !module.is_published)

    return matchesSearch && matchesFilter
  })

  function openCreateModal() {
    setEditingId(null)
    setForm({
      ...initialForm,
      order_number: modules.length + 1,
    })
    setContentError('')
    setMessage('')
    setModalOpen(true)
  }

  function openEditModal(module: LearningModule) {
    setEditingId(module.id)

    setForm({
      title: module.title || '',
      description: module.description || '',
      category: module.category || 'DASAR MOBILITAS',
      duration_minutes: module.duration_minutes || 5,
      eco_points: module.eco_points || 30,
      order_number: module.order_number || 1,
      is_published: module.is_published,
      slug: module.slug || '',
      content: JSON.stringify(normalizeModuleContent(module.content), null, 2),
    })

    setContentError('')
    setMessage('')
    setModalOpen(true)
  }

  function updateField(field: string, value: string | number | boolean) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
      ...(field === 'title' && !editingId
        ? { slug: createSlug(String(value)) }
        : {}),
    }))
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setError('')
    setContentError('')

    let parsedContent: ModuleContent

    try {
      parsedContent = JSON.parse(form.content)

      if (typeof parsedContent === 'string') {
        parsedContent = JSON.parse(parsedContent)
      }

      if (
        !parsedContent.badge ||
        !Array.isArray(parsedContent.steps) ||
        !Array.isArray(parsedContent.options) ||
        !parsedContent.question ||
        !parsedContent.correctAnswer
      ) {
        throw new Error('Struktur content belum lengkap.')
      }

      if (parsedContent.steps.length === 0 || parsedContent.options.length < 2) {
        throw new Error('Minimal harus ada satu langkah dan dua pilihan kuis.')
      }

      if (!parsedContent.options.some(
        (option) => option.id === parsedContent.correctAnswer
      )) {
        throw new Error('Jawaban benar harus sesuai dengan salah satu ID pilihan.')
      }
    } catch (err) {
      setContentError(
        err instanceof Error ? err.message : 'Format JSON tidak valid.'
      )
      return
    }

    if (!form.title.trim() || !form.description.trim()) {
      setError('Judul dan deskripsi wajib diisi.')
      return
    }

    setSaving(true)

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      duration_minutes: Number(form.duration_minutes),
      eco_points: Number(form.eco_points),
      order_number: Number(form.order_number),
      is_published: form.is_published,
      slug: form.slug.trim() || createSlug(form.title),
      content: parsedContent,
    }

    const result = editingId
      ? await supabase
          .from('learning_modules')
          .update(payload)
          .eq('id', editingId)
      : await supabase
          .from('learning_modules')
          .insert(payload)

    setSaving(false)

    if (result.error) {
      setError(result.error.message)
      return
    }

    setModalOpen(false)
    setMessage(
      editingId
        ? 'Modul berhasil diperbarui.'
        : 'Modul baru berhasil ditambahkan.'
    )

    await loadModules()
  }

  async function togglePublish(module: LearningModule) {
    setError('')
    setMessage('')

    const { error } = await supabase
      .from('learning_modules')
      .update({ is_published: !module.is_published })
      .eq('id', module.id)

    if (error) {
      setError(error.message)
      return
    }

    setMessage(
      module.is_published
        ? 'Modul berhasil disembunyikan.'
        : 'Modul berhasil dipublikasikan.'
    )

    await loadModules()
  }

  async function deleteModule(module: LearningModule) {
    const confirmed = window.confirm(
      `Apakah kamu yakin ingin menghapus modul "${module.title}"? Tindakan ini tidak dapat dibatalkan.`
    )

    if (!confirmed) return

    setError('')
    setMessage('')

    const { error } = await supabase
      .from('learning_modules')
      .delete()
      .eq('id', module.id)

    if (error) {
      setError(
        `Modul gagal dihapus: ${error.message}. Periksa apakah modul sudah memiliki riwayat pembelajaran atau kuis.`
      )
      return
    }

    setMessage('Modul berhasil dihapus.')
    await loadModules()
  }

  return (
    <div className="min-h-screen bg-[#f5f8f5] text-[#193e30]">

      {/* HEADER */}
      <header className="flex min-h-20 items-center justify-between border-b border-[#e2e8dc] bg-white px-6 lg:px-10">
        <div>
          <p className="text-xs text-slate-500">
            MoveMedan / Administration / Modul
          </p>
          <h1 className="mt-1 text-xl font-bold">
            Manajemen Modul Pembelajaran
          </h1>
        </div>

        <Link
          href="/admin"
          className="rounded-xl border border-[#e2e8dc] px-4 py-2 text-sm font-semibold text-[#176b4d] hover:bg-[#eaf2df]"
        >
          ← Dashboard
        </Link>
      </header>

      <main className="mx-auto max-w-7xl p-6 lg:p-10">

        {/* TITLE */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="rounded-full bg-[#eaf2df] px-3 py-2 text-xs font-semibold text-[#176b4d]">
              CONTENT MANAGEMENT
            </span>
            <h2 className="mt-4 text-3xl font-bold">
              Modul Pembelajaran
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Kelola materi edukasi mobilitas berkelanjutan MoveMedan.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="rounded-xl bg-[#176b4d] px-5 py-3 text-sm font-semibold text-white hover:bg-[#12583e]"
          >
            + Tambah Modul
          </button>
        </div>

        {/* NOTIFICATIONS */}
        {message && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* SUMMARY */}
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <SummaryCard label="Total Modul" value={modules.length} />
          <SummaryCard
            label="Dipublikasikan"
            value={modules.filter((item) => item.is_published).length}
          />
          <SummaryCard
            label="Draft"
            value={modules.filter((item) => !item.is_published).length}
          />
        </div>

        {/* SEARCH AND FILTER */}
        <section className="mb-6 rounded-2xl border border-[#e2e8dc] bg-white p-5">
          <div className="flex flex-col gap-3 md:flex-row">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari judul atau deskripsi modul..."
              className="min-w-0 flex-1 rounded-xl border border-[#dce5d9] px-4 py-3 text-sm outline-none focus:border-[#176b4d]"
            />

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-xl border border-[#dce5d9] px-4 py-3 text-sm outline-none focus:border-[#176b4d]"
            >
              <option value="all">Semua modul</option>
              <option value="published">Dipublikasikan</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </section>

        {/* MODULE LIST */}
        <section className="rounded-2xl border border-[#e2e8dc] bg-white p-5">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-lg font-bold">Daftar Modul</h3>
            <span className="text-xs text-slate-400">
              {filteredModules.length} modul
            </span>
          </div>

          {loading ? (
            <div className="py-16 text-center text-sm text-slate-400">
              Memuat data modul...
            </div>
          ) : filteredModules.length === 0 ? (
            <div className="rounded-xl bg-[#f5f8f5] p-10 text-center">
              <p className="font-semibold">Modul tidak ditemukan</p>
              <p className="mt-2 text-sm text-slate-500">
                Coba ubah pencarian atau tambahkan modul baru.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredModules.map((module) => (
                <div
                  key={module.id}
                  className="rounded-xl border border-[#e2e8dc] p-5"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-[#eaf2df] px-2 py-1 text-xs font-semibold text-[#176b4d]">
                          #{module.order_number}
                        </span>

                        <span className="text-xs text-slate-400">
                          {module.category}
                        </span>

                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            module.is_published
                              ? 'bg-green-100 text-green-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {module.is_published ? 'Dipublikasikan' : 'Draft'}
                        </span>
                      </div>

                      <h4 className="mt-3 text-base font-bold">
                        {module.title}
                      </h4>

                      <p className="mt-1 text-sm leading-6 text-slate-500">
                        {module.description}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-400">
                        <span>{module.duration_minutes} menit</span>
                        <span>{module.eco_points} Eco Points</span>
                        <span>{normalizeModuleContent(module.content).steps.length} langkah</span>
                        <span>Dibuat {formatDate(module.created_at)}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => openEditModal(module)}
                        className="rounded-lg border border-[#dce5d9] px-3 py-2 text-xs font-semibold text-[#176b4d] hover:bg-[#eaf2df]"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => togglePublish(module)}
                        className="rounded-lg border border-[#dce5d9] px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        {module.is_published ? 'Sembunyikan' : 'Publikasikan'}
                      </button>

                      <button
                        onClick={() => deleteModule(module)}
                        className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* FORM MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 p-4">
          <div className="mx-auto my-6 max-w-3xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#e2e8dc] p-6">
              <div>
                <h3 className="text-xl font-bold">
                  {editingId ? 'Edit Modul' : 'Tambah Modul Baru'}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Lengkapi informasi dan materi pembelajaran.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
                aria-label="Tutup"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5 p-6">

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Judul Modul *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(event) => updateField('title', event.target.value)}
                  className="w-full rounded-xl border border-[#dce5d9] px-4 py-3 text-sm outline-none focus:border-[#176b4d]"
                  placeholder="Contoh: Mengenal transportasi umum di Medan"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Deskripsi *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(event) => updateField('description', event.target.value)}
                  className="w-full rounded-xl border border-[#dce5d9] px-4 py-3 text-sm outline-none focus:border-[#176b4d]"
                  placeholder="Deskripsi singkat modul..."
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Kategori
                  </label>
                  <select
                    value={form.category}
                    onChange={(event) => updateField('category', event.target.value)}
                    className="w-full rounded-xl border border-[#dce5d9] px-4 py-3 text-sm"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Slug
                  </label>
                  <input
                    value={form.slug}
                    onChange={(event) => updateField('slug', event.target.value)}
                    className="w-full rounded-xl border border-[#dce5d9] px-4 py-3 text-sm"
                    placeholder="slug-modul"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Durasi (menit)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.duration_minutes}
                    onChange={(event) => updateField('duration_minutes', Number(event.target.value))}
                    className="w-full rounded-xl border border-[#dce5d9] px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Eco Points
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.eco_points}
                    onChange={(event) => updateField('eco_points', Number(event.target.value))}
                    className="w-full rounded-xl border border-[#dce5d9] px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Urutan Modul
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.order_number}
                    onChange={(event) => updateField('order_number', Number(event.target.value))}
                    className="w-full rounded-xl border border-[#dce5d9] px-4 py-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Konten Pembelajaran (JSON) *
                </label>
                <p className="mb-2 text-xs leading-5 text-slate-500">
                  Format harus berisi badge, steps, options, question, dan correctAnswer.
                  Gunakan format yang sama dengan modul yang sudah ada.
                </p>
                <textarea
                  required
                  rows={18}
                  value={form.content}
                  onChange={(event) => setForm((previous) => ({
                    ...previous,
                    content: event.target.value,
                  }))}
                  spellCheck={false}
                  className="w-full rounded-xl border border-[#dce5d9] bg-slate-50 px-4 py-3 font-mono text-xs leading-6 outline-none focus:border-[#176b4d]"
                />
                {contentError && (
                  <p className="mt-2 text-sm text-red-600">
                    {contentError}
                  </p>
                )}
              </div>

              <label className="flex items-center gap-3 rounded-xl bg-[#f5f8f5] p-4">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(event) => updateField('is_published', event.target.checked)}
                  className="h-4 w-4 accent-[#176b4d]"
                />
                <span>
                  <span className="block text-sm font-semibold">
                    Publikasikan modul
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    Modul akan dapat dilihat pengguna di Learning Center.
                  </span>
                </span>
              </label>

              {error && (
                <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#e2e8dc] pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#dce5d9] px-5 py-3 text-sm font-semibold text-slate-600"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#176b4d] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {saving
                    ? 'Menyimpan...'
                    : editingId
                      ? 'Simpan Perubahan'
                      : 'Tambah Modul'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function SummaryCard({
  label,
  value,
}: {
  label: string
  value: number
}) {
  return (
    <div className="rounded-2xl border border-[#e2e8dc] bg-white p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-bold text-[#176b4d]">
        {value}
      </p>
    </div>
  )
}
