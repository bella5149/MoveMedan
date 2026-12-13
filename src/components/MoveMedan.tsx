'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { MoveCatalog } from '@/lib/move-catalog'
import type { ActivityEvent, LearningModule } from '@/payload-types'
import MoveIllustration from './MoveIllustration'

type IconName = 'bus' | 'leaf' | 'arrow' | 'pin' | 'coin' | 'check' | 'book' | 'award' | 'menu' | 'close' | 'user'
function Icon({ name, large = false }: { name: IconName; large?: boolean }) {
  const paths: Record<IconName, string> = {
    bus: 'M5 17V5q0-2 7-2t7 2v12H5Zm0-7h14M8 17v3m8-3v3M8 14h1m6 0h1M12 4v6',
    leaf: 'M20 3C8 2 2 8 5 15s16 4 15-12ZM5 20 16 8M9 15v-5m1 4h5',
    arrow: 'M4 12h16m-6-6 6 6-6 6', pin: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Zm-5 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
    coin: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM15 8h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9m3-10v12',
    check: 'm5 12 4 4L19 6', book: 'M12 5Q7 2 3 4v15q4-2 9 1 5-3 9-1V4q-4-2-9 1Zm0 0v15',
    award: 'M17 8a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM8 12 6 22l6-3 6 3-2-10',
    menu: 'M4 6h16M4 12h16M4 18h16', close: 'm6 6 12 12M6 18 18 6',
    user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-3a8 8 0 0 1 16 0v3',
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`${large ? 'h-8 w-8' : 'h-5 w-5'} shrink-0`}><path d={paths[name]} /></svg>
}
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:translate-y-0 disabled:bg-slate-100 disabled:text-slate-600'
const primary = `${button} bg-[#176b4d] text-white hover:bg-[#10563d]`
const secondary = `${button} border border-[#d9e3d4] bg-white text-[#204c3b] hover:bg-[#edf4e9]`
const card = 'rounded-2xl border border-[#e0e7da] bg-white p-6'
const field = 'mt-2 min-h-12 w-full rounded-xl border border-[#d5dfcf] bg-white px-4 text-base outline-emerald-600'
const navigation = [['/', 'Beranda'], ['/belajar', 'Pusat Belajar'], ['/rute', 'Rute & Halte'], ['/kalkulator', 'Kalkulator Karbon'], ['/tantangan', 'Tantangan']]
const viewTitles: Record<string, [string, string, string]> = {
  belajar: ['MOBILITY LEARNING CENTER', 'Belajar hari ini. Bergerak lebih baik esok.', 'Materi singkat untuk pelajar, mahasiswa, dan pekerja Medan. Baca, jawab kuis, lalu kumpulkan Poin Hijau.'],
  rute: ['JELAJAHI MEDAN & SEKITARNYA', 'Rute tepat, perjalanan lebih dekat.', 'Telusuri referensi koridor, titik transportasi, serta rencana pengembangan BRT Mebidang.'],
  tantangan: ['MOBILITY CHALLENGE', 'Kebiasaan kecil. Perubahan besar.', 'Wujudkan pengetahuanmu menjadi aksi. Pilih tantangan dan mulai perjalanan yang lebih hijau.'],
  pencapaian: ['RUANG APRESIASI', 'Setiap langkahmu layak dirayakan.', 'Poin, lencana, dan riwayat belajar yang tersimpan di akun MoveMedan milikmu.'],
  kalkulator: ['KENALI JEJAK PERJALANANMU', 'Seberapa Besar Jejak Karbon Perjalananmu?', 'Bandingkan estimasi emisi berbagai moda dan lihat potensi pengurangan karbon perjalananmu.'],
  panduan: ['PERJALANAN PERTAMAMU', 'Tenang, semudah lima langkah.', 'Dari mencari halte hingga sampai tujuan, kami bantu kamu lebih percaya diri.'],
  edukasi: ['EDUKASI LINGKUNGAN', 'Pahami kotanya. Ubah kebiasaannya.', 'Pelajari kemacetan, kualitas udara, dan mobilitas berkelanjutan bersama MoveMedan.'],
}
const relationId = (v: unknown): string => typeof v === 'string' || typeof v === 'number' ? String(v) : v && typeof v === 'object' && 'id' in v ? String(v.id) : ''
const todayJakarta = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
function Progress({ value, label }: { value: number; label: string }) {
  return <div role="progressbar" aria-valuenow={Math.min(100, Math.round(value))} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-2 overflow-hidden rounded-full bg-[#e9eee2]"><div className="h-full rounded-full bg-[#35a879] transition-all" style={{ width: `${Math.min(100, value)}%` }} /></div>
}
function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const last = document.activeElement as HTMLElement
    ref.current?.querySelector<HTMLElement>('button,input')?.focus()
    const listener = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key !== 'Tab') return
      const items = Array.from(ref.current?.querySelectorAll<HTMLElement>('button:not(:disabled),input,a,select') ?? [])
      if (e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); items[items.length - 1]?.focus() }
      else if (!e.shiftKey && document.activeElement === items[items.length - 1]) { e.preventDefault(); items[0]?.focus() }
    }
    document.addEventListener('keydown', listener)
    return () => { document.removeEventListener('keydown', listener); last?.focus() }
  }, []) // Focus belongs to the dialog's lifetime.
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#103b2d]/60 p-5 backdrop-blur-sm" onMouseDown={close}><div ref={ref} role="dialog" aria-modal="true" aria-labelledby="dialog-title" onMouseDown={e => e.stopPropagation()} className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#f5f8f5] p-6 md:p-8"><div className="mb-6 flex items-start justify-between gap-4"><h2 id="dialog-title" className="pt-2 text-2xl font-semibold">{title}</h2><button onClick={close} aria-label="Tutup dialog" className={`${secondary} px-3`}><Icon name="close" /></button></div>{children}</div></div>
}

export default function MoveMedan({ catalog, view = 'beranda' }: { catalog: MoveCatalog; view?: string }) {
  const [session, setSession] = useState<{ user: { id: string; name: string } | null; events: ActivityEvent[] }>({ user: null, events: [] })
  const [sessionReady, setSessionReady] = useState(false)
  const [sessionError, setSessionError] = useState('')
  const [modal, setModal] = useState<'login' | 'signup' | 'lesson' | 'route' | 'info' | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState('')
  const [resendingVerify, setResendingVerify] = useState(false)
  const [info, setInfo] = useState('')
  const [menu, setMenu] = useState(false)
  const [lesson, setLesson] = useState<LearningModule | null>(null)
  const [step, setStep] = useState(0)
  const [answer, setAnswer] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('Referensi sekunder')
  const [routeId, setRouteId] = useState<string | number>(catalog.routes.find(r => r.status === 'Referensi sekunder')?.id ?? '')
  const [routeTab, setRouteTab] = useState('Koridor')
  const [period, setPeriod] = useState('Semua')
  const [faq, setFaq] = useState<number | null>(0)
  const [calculation, setCalculation] = useState({ distance: 10, frequency: 10, mode: 'Sepeda Motor' })
  const { modules, challenges, routes, stops } = catalog
  const refreshSession = async () => {
    try {
      const response = await fetch('/api/move', { cache: 'no-store' })
      if (!response.ok) throw new Error()
      setSession(await response.json()); setSessionError('')
    } catch { setSessionError('Akun belum dapat dimuat. Periksa koneksi dan coba lagi.') }
    finally { setSessionReady(true) }
  }
  useEffect(() => { void refreshSession() }, [])
  useEffect(() => { setError(''); setShowPassword(false); setPendingVerifyEmail('') }, [modal])
  useEffect(() => { if (toast) { const timer = setTimeout(() => setToast(''), 6000); return () => clearTimeout(timer) } }, [toast])
  const mutate = async (data: Record<string, unknown>) => {
    setBusy(true); setError('')
    try {
      const response = await fetch('/api/move', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-movemedan': '1' }, body: JSON.stringify(data) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Permintaan gagal.')
      await refreshSession()
      return true
    } catch (e) { setError(e instanceof Error ? e.message : 'Koneksi terputus. Coba lagi.'); return false }
    finally { setBusy(false) }
  }
  const requireLogin = () => {
    if (!session.user) { setModal('login'); return true }
    return false
  }
  const lessonEvents = session.events.filter(e => e.type === 'lesson')
  const challengeState = (id: string | number) => {
    const normalizedId = String(id)

    const enroll = session.events.find(
      e => e.type === 'enroll' && relationId(e.challenge) === normalizedId
    )

    const journeys = session.events.filter(
      e => e.type === 'journey' && relationId(e.challenge) === normalizedId
    )

    const target = Number(
      enroll?.target ??
      challenges.find(c => String(c.id) === normalizedId)?.target ??
      1
    )
    return {
      enroll,
      journeys,
      target,
      completed: journeys.length >= target,
    }
  }
  const completedChallenges = session.events.filter(e => e.type === 'enroll' && challengeState(relationId(e.challenge)).completed)
  const earned = [...lessonEvents, ...completedChallenges]
  const points = earned.reduce((sum, e) => sum + (e.points ?? 0), 0)
  const badges = [...new Set(earned.map(e => e.badge).filter(Boolean))]
  const learningPercent = modules.length ? Math.round(modules.filter(m => lessonEvents.some(e => relationId(e.module) === String(m.id))).length / modules.length * 100) : 0
  const level = points >= 500 ? 'Pahlawan Hijau' : points >= 150 ? 'Penjelajah Hijau' : 'Pemula Hijau'
  const nextLevel = points < 150 ? 150 : 500
  const filteredRoutes = routes.filter(r => (status === 'Semua' || r.status === status) && `${r.title} ${r.code} ${r.service} ${(r.stops ?? []).map(s => typeof s === 'object' ? s.title : '').join(' ')}`.toLowerCase().includes(query.toLowerCase()))
  const selectedRoute = filteredRoutes.find(r => String(r.id) === String(routeId)) ?? filteredRoutes[0]
  const routeStops = stops.filter(s => selectedRoute && (selectedRoute.stops ?? []).some(rs => relationId(rs) === String(s.id)))
  const filteredStops = stops.filter(s => (status === 'Semua' || s.status === status) && `${s.title} ${s.code ?? ''}`.toLowerCase().includes(query.toLowerCase()))
  const openLesson = (m: LearningModule) => { setLesson(m); setStep(0); setAnswer(null); setModal('lesson') }
  const showInfo = (text: string) => { setInfo(text); setModal('info') }
  const title = viewTitles[view]
  const header = title && <div className="mb-9 max-w-3xl"><p className="text-xs font-bold tracking-[.16em] text-[#176b4d]">{title[0]}</p><h1 className="mt-4 text-4xl font-semibold leading-tight tracking-[-1.3px] lg:text-5xl">{title[1]}</h1><p className="mt-4 text-base leading-7 text-slate-600">{title[2]}</p></div>
  const learningCards = (list = modules) => <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{list.map((m, i) => {
    const done = lessonEvents.some(e => relationId(e.module) === String(m.id))
    return <article key={m.id} className={`${card} flex flex-col`}>
      <div className={`mb-5 flex h-27 items-center justify-center rounded-xl ${i % 3 === 0 ? 'bg-[#e7efdc]' : i % 3 === 1 ? 'bg-[#e1eee6]' : 'bg-[#f6efd8]'}`}><Icon name={(['book', 'bus', 'pin', 'bus', 'user', 'award', 'leaf'] as IconName[])[i % 7]} large /></div>
      <div className="mb-3 flex justify-between gap-2 text-xs font-semibold text-[#176b4d]"><span>{m.category}</span><span>+{m.points} poin</span></div>
      <h2 className="text-lg font-semibold leading-7">{m.title}</h2><p className="mb-5 mt-2 flex-1 text-sm leading-6 text-slate-600">{m.summary}</p>
      <div className="flex items-center justify-between gap-2 border-t border-[#e5ebdf] pt-4"><span className="text-xs text-slate-600">{m.minutes} menit · {done ? 'Selesai' : 'Kuis singkat'}</span><button onClick={() => openLesson(m)} className={`${button} px-3 text-[#176b4d]`}>{done ? 'Ulangi Materi' : 'Pelajari'}<Icon name={done ? 'check' : 'arrow'} /></button></div>
    </article>
  })}</div>
  return <div className="min-h-screen overflow-x-hidden bg-[#f5f8f5] font-sans text-[#193e30]">
    <header className="relative z-30 border-b border-[#e2e8dc] bg-[#f5f8f5]">
      <div className="mx-auto flex min-h-23 max-w-[1320px] items-center justify-between gap-5 px-6 lg:px-10">
        <Link href="/" className="flex min-h-11 items-center gap-2.5 text-xl font-extrabold tracking-[-.7px]" aria-label="MoveMedan, beranda"><span className="rounded-xl bg-[#176b4d] p-2.5 text-white"><Icon name="bus" /></span><span>Move<span className="text-[#176b4d]">Medan.</span></span></Link>
        <nav className="hidden gap-6 xl:flex" aria-label="Navigasi utama">{navigation.map(([url, label]) => <Link key={url} href={url} aria-current={(url === '/' ? view === 'beranda' : url === `/${view}`) ? 'page' : undefined} className={`flex min-h-11 items-center text-sm font-medium ${url === `/${view}` || (view === 'beranda' && url === '/') ? 'text-[#176b4d]' : 'text-slate-600'}`}>{label}</Link>)}</nav>
        <div className="flex items-center gap-2">{session.user ? <><Link href="/pencapaian" className={`${secondary} hidden sm:inline-flex`}><Icon name="award" />{points} poin</Link><button onClick={async () => { if (await mutate({ action: 'logout' })) setToast('Kamu berhasil keluar. Progres tetap tersimpan di akunmu.') }} className={`${button} hidden px-3 sm:inline-flex`}>Keluar</button></> : <><button onClick={() => setModal('login')} className={`${button} hidden px-3 sm:inline-flex`}>Masuk</button><button onClick={() => setModal('signup')} className={`${primary} hidden sm:inline-flex`}>Daftar Gratis<Icon name="arrow" /></button></>}<button aria-label="Buka menu" aria-expanded={menu} onClick={() => setMenu(!menu)} className={`${secondary} px-3 xl:hidden`}><Icon name={menu ? 'close' : 'menu'} /></button></div>
      </div>
      {menu && <nav className="absolute inset-x-0 top-full grid border-b bg-[#f5f8f5] p-6 shadow-xl" aria-label="Menu tambahan">{[...navigation, ['/pencapaian', 'Pencapaian Saya'], ['/panduan', 'Panduan'], ['/edukasi', 'Edukasi Lingkungan']].map(([url, label]) => <Link key={url} href={url} className="flex min-h-11 items-center text-sm">{label}</Link>)}{!session.user ? <button className={primary} onClick={() => { setMenu(false); setModal('login') }}>Masuk / Daftar</button> : <button className={secondary} onClick={async () => { await mutate({ action: 'logout' }); setMenu(false) }}>Keluar</button>}</nav>}
    </header>
    {sessionError && <div role="alert" className="mx-auto flex max-w-6xl items-center justify-between gap-4 bg-amber-50 p-4 text-sm text-amber-900">{sessionError}<button className={secondary} onClick={() => void refreshSession()}>Coba Lagi</button></div>}
    <main>
      {view === 'beranda' ? <>
        <section className="mx-auto grid max-w-[1320px] items-center gap-4 px-6 pb-16 pt-14 lg:grid-cols-2 lg:px-10 lg:pt-17">
          <div><span className="inline-flex items-center gap-2 rounded-full border border-[#d8e4cc] bg-[#ecf2e4] px-3 py-2 text-xs font-medium text-[#456241]"><span className="h-2 w-2 rounded-full bg-[#35a879]" />Langkah kecil, dampak besar untuk Medan</span>
            <h1 className="mt-6 max-w-[600px] text-[44px] font-semibold leading-[1.12] tracking-[-1.9px] md:text-[58px]">Saatnya Bergerak<br />Lebih Cerdas untuk<br /><span className="text-[#176b4d]">Medan yang<br />Lebih Hijau.</span></h1>
            <p className="mt-5 max-w-[480px] text-base leading-7 text-slate-600">Kenali transportasi umum, pahami dampak perjalananmu, dan mulai berkontribusi untuk mobilitas Kota Medan yang lebih berkelanjutan.</p>
            <div className="mt-7 flex flex-wrap gap-3"><Link href="/belajar" className={primary}>Mulai Belajar<Icon name="arrow" /></Link><Link href="/kalkulator" className={secondary}>Hitung Jejak Karbon</Link></div>
            <div className="mt-7 flex items-center gap-3"><div className="flex -space-x-2">{['A', 'N', 'R', 'D'].map((letter, i) => <span key={letter} className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#f5f8f5] text-xs font-bold ${i % 2 ? 'bg-[#c3d2b4]' : 'bg-[#e6caa7]'}`}>{letter}</span>)}</div><p className="text-xs leading-5 text-slate-600"><strong className="text-[#234e3a]">Untuk pelajar, mahasiswa, dan pekerja.</strong><br />Bareng-bareng bikin Medan lebih nyaman.</p></div>
          </div>
          <div className="relative min-w-0"><div className="absolute right-2 top-7 z-10 flex -rotate-3 items-center gap-3 rounded-xl border border-white bg-white px-4 py-3 shadow-sm"><span className="rounded-full bg-[#eaf2df] p-2 text-[#176b4d]"><Icon name="leaf" /></span><p className="text-sm font-semibold">Lebih hijau, lebih baik.<span className="mt-1 block text-xs font-normal text-slate-600">Untuk kita & generasi berikutnya</span></p></div><MoveIllustration /><div className="absolute bottom-6 left-0 flex items-center gap-3 rounded-xl border border-[#e2e8d8] bg-white px-5 py-3 shadow-sm"><span className="rounded-lg bg-[#faf0cd] p-2 text-[#7b6220]"><Icon name="bus" /></span><p className="text-sm font-semibold">Satu bus, banyak kebaikan<span className="mt-1 block text-xs font-normal text-slate-600">Lebih sedikit kendaraan di jalan.</span></p><span className="ml-2 rounded-full bg-[#176b4d] p-1 text-white"><Icon name="check" /></span></div><p className="text-right text-xs italic text-[#536b4a]">Move Smarter, Make Medan Greener.</p></div>
        </section>
        <section className="border-y border-[#e0e7d8] bg-[#eaf0e2]"><div className="mx-auto grid max-w-[1240px] gap-7 px-6 py-8 md:grid-cols-4"><div><h2 className="text-lg font-semibold leading-6">Kenali pilihanmu.<br />Mulai perubahanmu.</h2><p className="mt-2 text-xs text-slate-600">Konten tersimpan di database MoveMedan</p></div>{[[modules.length, 'materi siap dipelajari', 'book'], [routes.filter(r => r.status === 'Referensi sekunder').length, 'koridor referensi layanan', 'bus'], [challenges.length, 'tantangan untuk dicoba', 'award']].map(([n, text, icon]) => <div key={String(text)} className="flex items-center gap-4 md:border-l md:border-[#d2ddc7] md:pl-6"><span className="text-[#176b4d]"><Icon name={icon as IconName} large /></span><div><p className="text-3xl font-semibold">{n}</p><p className="mt-1 text-xs text-slate-600">{text}</p></div></div>)}</div></section>
        <section className="mx-auto max-w-[1320px] px-6 py-16 lg:px-10"><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="text-xs font-bold tracking-[.16em] text-[#176b4d]">PILIHAN LEBIH BAIK, SETIAP HARI</p><h2 className="mt-3 text-3xl font-semibold tracking-tight">Kenapa harus transportasi umum?</h2><p className="mt-3 text-sm text-slate-600">Bukan sekadar sampai tujuan. Ini tentang masa depan kota kita.</p></div><Link href="/edukasi" className={`${button} px-0 text-[#176b4d]`}>Kenali dampaknya<Icon name="arrow" /></Link></div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">{[['bus', 'Lebih lancar, minim macet', 'Kemacetan menghabiskan ruang dan waktu. Berbagi perjalanan mengurangi kebutuhan kendaraan pribadi.'], ['leaf', 'Udara bersih, hidup lebih sehat', 'Emisi kendaraan memengaruhi kualitas udara. Pilihan moda yang efisien membantu mengurangi dampaknya.'], ['coin', 'Hemat ongkos, tambah untung', 'Bandingkan ongkos perjalanan dengan bensin dan parkir. Sisihkan lebih banyak untuk hal yang kamu suka.']].map(([icon, text, desc], i) => <article key={text} className={`rounded-2xl border border-[#e0e7d8] p-6 ${i === 2 ? 'bg-[#f7f0db]' : 'bg-[#eaf1e5]'}`}><span className="inline-flex rounded-xl bg-white p-3 text-[#176b4d]"><Icon name={icon as IconName} large /></span><h3 className="mt-5 text-lg font-semibold">{text}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{desc}</p></article>)}</div>
          <div className="mt-14 grid gap-5 md:grid-cols-2"><Link className={`${card} group flex items-center gap-5`} href="/rute"><span className="rounded-xl bg-[#edf3e7] p-4 text-[#176b4d]"><Icon name="pin" large /></span><div className="flex-1"><h3 className="text-xl font-semibold">Kenali rute kotamu</h3><p className="mt-2 text-sm text-slate-600">Referensi Medan, Binjai, dan Deli Serdang.</p></div><Icon name="arrow" /></Link><Link className={`${card} flex items-center gap-5`} href="/pencapaian"><span className="rounded-xl bg-[#fbf1ce] p-4 text-[#846623]"><Icon name="award" large /></span><div className="flex-1"><h3 className="text-xl font-semibold">Belajar jadi pencapaian</h3><p className="mt-2 text-sm text-slate-600">Selesaikan materi, kumpulkan poin dan lencana.</p></div><Icon name="arrow" /></Link></div>
        </section>
        <section className="mx-auto mb-16 flex max-w-[1240px] flex-wrap items-center justify-between gap-6 rounded-3xl bg-[#173f30] p-9 text-white"><div><p className="text-xs font-semibold tracking-widest text-[#cbdcb2]">JADI BAGIAN DARI GERAKAN</p><h2 className="mt-3 text-3xl font-semibold">Perjalananmu bisa jadi perubahan.</h2><p className="mt-3 text-sm text-slate-300">Mulai dari satu perjalanan, bangun kebiasaan untuk masa depan.</p></div><Link href="/tantangan" className={`${button} bg-[#f4c95d] text-[#263c28]`}>Ikuti Tantangan<Icon name="arrow" /></Link></section>
      </> : <section className="mx-auto min-h-[72vh] max-w-[1320px] px-6 py-12 lg:px-10 lg:py-14">
        {header}
        {(view === 'belajar' || view === 'edukasi') && <><div className="mb-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#e8f0df] p-5"><div className="flex items-center gap-3"><Icon name="book" /><p className="text-sm"><strong>{lessonEvents.length} dari {modules.length} materi selesai</strong><span className="mt-1 block text-slate-600">{session.user ? 'Progres tersimpan di akunmu.' : 'Materi terbuka untuk semua. Masuk untuk menyimpan progres dan memperoleh poin.'}</span></p></div><Link href="/pencapaian" className={secondary}>Lihat Pencapaian<Icon name="arrow" /></Link></div>{modules.length ? learningCards(view === 'edukasi' ? modules.filter(m => m.category === 'MOBILITAS HIJAU' || m.category === 'DASAR MOBILITAS' || m.category === 'LAYANAN MEDAN') : modules) : <p className={card}>Materi sedang disiapkan. Silakan kembali lagi.</p>}</>}
        {view === 'rute' && <>
          <div className="mb-6 rounded-xl border border-[#e9d7a2] bg-[#fff8e3] p-4 text-sm leading-6 text-[#735b20]"><strong>Transparansi data:</strong> Belum mencakup seluruh angkutan umum Sumatera Utara. Sumber sekunder mencatat peralihan Trans Metro Deli ke Bus Listrik Medan pada 2024. Situs operator belum dapat diverifikasi saat pengumpulan. Rencana BRT dan arsip bukan jaminan layanan aktif. Peta di bawah bukan navigasi.</div>
          <div className="mb-6 flex flex-wrap gap-3"><input aria-label="Cari lokasi, halte, atau koridor" value={query} onChange={e => setQuery(e.target.value)} placeholder="Cari lokasi, halte, atau koridor..." className={`${field} mt-0 flex-1 basis-64`} /><select aria-label="Status data transportasi" value={status} onChange={e => setStatus(e.target.value)} className={`${field} mt-0 w-auto`}>{['Referensi sekunder', 'Rencana BRT', 'Arsip layanan', 'Semua'].map(s => <option key={s}>{s}</option>)}</select></div>
          <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Jenis data rute">{['Koridor', 'Direktori Halte'].map(t => <button role="tab" aria-selected={routeTab === t} onClick={() => setRouteTab(t)} className={routeTab === t ? primary : secondary} key={t}>{t} · {t === 'Koridor' ? filteredRoutes.length : filteredStops.length}</button>)}</div>
          {routeTab === 'Koridor' ? <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]"><div className="max-h-[700px] space-y-3 overflow-y-auto pr-1">{filteredRoutes.map(r => <button key={r.id} onClick={() => setRouteId(r.id)} aria-pressed={String(routeId) === String(r.id)} className={`${card} w-full text-left focus-visible:ring-2 focus-visible:ring-emerald-600 ${String(routeId) === String(r.id) ? 'border-[#176b4d] ring-1 ring-[#176b4d]' : ''}`}><span className="flex items-center justify-between gap-3 text-xs font-semibold text-[#176b4d]"><span className="flex items-center gap-2"><Icon name="bus" />{r.code}</span><span>{r.status}</span></span><h2 className="mt-3 text-lg font-semibold">{r.title}</h2><p className="mt-2 text-sm text-slate-600">{r.service}</p><p className="mt-2 text-xs text-slate-600">{r.minutes ? `${r.minutes} menit / putaran (referensi)` : 'Durasi belum diverifikasi'}</p></button>)}{!filteredRoutes.length && <p className={card}>Tidak ada rute yang cocok. Coba kata kunci atau status lain.</p>}</div>
            <div className="min-w-0 overflow-hidden rounded-2xl border border-[#dbe4d4] bg-white">{selectedRoute ? <><div className="relative h-[340px] bg-[#e5ecdc]"><svg viewBox="0 0 700 340" className="h-full w-full" role="img" aria-label={`Skema ilustratif ${selectedRoute.title}, bukan koordinat geografis`}><defs><pattern id="blocks" width="110" height="85" patternUnits="userSpaceOnUse" patternTransform="rotate(-16)"><rect x="8" y="8" width="92" height="67" rx="9" fill="#d5dfcd" /><path d="M0 0h110v85" fill="none" stroke="#fffdf3" strokeWidth="14" /></pattern></defs><rect width="700" height="340" fill="url(#blocks)" /><path d="M460-10q-100 110-30 180t-15 230" fill="none" stroke="#b5d9d0" strokeWidth="24" /><path d="M-10 300 710 50M80-10l250 400" stroke="#fffdf6" strokeWidth="21" /><path d={['M80 260 200 220 330 195 475 145 580 106', 'M470 300 410 250 330 195 475 145 580 106', 'M210 40 250 105 330 195 475 145 580 106'][Math.max(0, routes.indexOf(selectedRoute)) % 3]} fill="none" stroke={selectedRoute.status === 'Rencana BRT' ? '#a47b20' : '#176b4d'} strokeWidth="7" strokeDasharray={selectedRoute.status === 'Rencana BRT' ? '12 9' : undefined} strokeLinejoin="round" />{[[330, 195], [475, 145], [580, 106]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="9" fill="white" stroke="#176b4d" strokeWidth="4" />)}<text x="275" y="155" fill="#315c42" fontSize="18" fontWeight="700">MEDAN</text></svg><span className="absolute bottom-4 left-4 rounded-lg bg-white px-3 py-2 text-xs text-slate-600">Skema ilustratif · Posisi halte tidak geografis</span></div><div className="p-6"><span className="rounded-full bg-[#edf2e5] px-3 py-1 text-xs font-semibold">{selectedRoute.code} · {selectedRoute.status}</span><h2 className="mt-4 text-2xl font-semibold">{selectedRoute.title}</h2><p className="mt-3 text-sm leading-6 text-slate-600">{selectedRoute.start} → {selectedRoute.end}</p><p className="mt-3 text-sm leading-6 text-slate-600">{selectedRoute.note}</p><button className={`${primary} mt-5`} onClick={() => setModal('route')}>Lihat Detail Rute<Icon name="arrow" /></button></div></> : <p className="p-6 text-sm">Belum ada rute. Data yang telah diverifikasi dapat ditambahkan melalui CMS.</p>}</div>
          </div> : <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{filteredStops.map(s => <article key={s.id} className={card}><div className="flex items-start gap-3"><span className="rounded-xl bg-[#edf3e5] p-3 text-[#176b4d]"><Icon name="pin" /></span><div><p className="text-xs font-semibold text-[#176b4d]">{s.code || 'TITIK REFERENSI'}</p><h2 className="mt-1 font-semibold">{s.title}</h2></div></div><p className="mt-4 text-xs font-semibold text-[#795f1e]">{s.status}</p><p className="mt-2 text-sm leading-6 text-slate-600">{s.note}</p><a className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#176b4d] underline" href={s.sourceURL} target="_blank" rel="noreferrer">Lihat sumber<Icon name="arrow" /></a></article>)}{!filteredStops.length && <p className={card}>Belum ada halte yang cocok dengan pencarianmu.</p>}</div>}
          <p className="mt-6 text-sm leading-6 text-slate-600">Tersimpan: {routes.length} entri koridor dan {stops.length} entri titik (termasuk rencana, bukan jumlah halte aktif). Perbedaan status dapat menghasilkan nama lokasi yang sama. Sumber dan waktu akses tersedia pada detail.</p>
        </>}
        {view === 'tantangan' && <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><div role="tablist" aria-label="Periode tantangan" className="flex flex-wrap gap-2">{['Semua', 'Harian', 'Mingguan', 'Bulanan'].map(p => <button role="tab" aria-selected={period === p} key={p} className={period === p ? primary : secondary} onClick={() => setPeriod(p)}>{p}</button>)}</div><Link href="/pencapaian" className={`${button} text-[#176b4d]`}><Icon name="award" />{points} Poin Hijau<Icon name="arrow" /></Link></div>
          <p className="mb-6 rounded-xl bg-[#eaf0e2] p-4 text-sm leading-6 text-slate-600">Pencatatan mandiri, bukan pelacakan GPS. Maksimal satu hari per tantangan per tanggal WIB. Kategori menunjukkan sasaran kebiasaan; tantangan tidak direset otomatis dan hadiah hanya sekali per akun.</p>
          <div className="grid gap-5 md:grid-cols-2">{challenges.filter(c => period === 'Semua' || c.period === period).map((c, i) => {
            const state = challengeState(String(c.id)), today = state.journeys.some(e => e.day === todayJakarta())
            return <article className={card} key={c.id}><div className="mb-5 flex items-center justify-between"><span className="rounded-xl bg-[#eaf2df] p-4 text-[#176b4d]"><Icon name={i % 2 ? 'bus' : 'leaf'} large /></span><span className="rounded-full bg-[#fbf0cb] px-3 py-2 text-xs font-semibold text-[#725719]">+{state.enroll?.points ?? c.points} poin</span></div><p className="text-xs font-semibold tracking-widest text-[#176b4d]">{c.period}</p><h2 className="mt-3 text-2xl font-semibold">{c.title}</h2><p className="mt-3 text-sm leading-7 text-slate-600">{c.summary}</p><p className="mb-3 mt-5 flex justify-between text-sm"><span>Target hari perjalanan</span><strong>{state.journeys.length}/{state.target}</strong></p><Progress value={state.journeys.length / state.target * 100} label={`Progres ${c.title}`} /><p className="mt-4 text-xs text-slate-600">Lencana: {state.enroll?.badge ?? c.badge}</p><button disabled={busy || state.completed || today} className={`${state.completed ? secondary : primary} mt-5 w-full`} onClick={async () => { if (requireLogin()) return; if (await mutate({ action: state.enroll ? 'journey' : 'enroll', id: c.id })) setToast(state.enroll ? state.journeys.length + 1 >= state.target ? `Tantangan selesai! +${state.enroll.points} poin dan lencana ${state.enroll.badge}.` : 'Hari perjalanan berhasil dicatat. Sampai jumpa besok!' : 'Tantangan diikuti. Catat setelah kamu melakukan perjalanan.') }}>{state.completed ? 'Selesai · Hadiah Diperoleh' : today ? 'Hari Ini Sudah Dicatat' : state.enroll ? 'Catat Perjalanan Hari Ini' : 'Ikuti Tantangan'}<Icon name={state.completed ? 'check' : 'arrow'} /></button></article>
          })}</div>{!challenges.length && <p className={card}>Tantangan sedang disiapkan.</p>}
        </>}
        {view === 'pencapaian' && (!sessionReady ? <p className={card}>Memuat akunmu…</p> : !session.user ? <div className={`${card} py-14 text-center`}><span className="mb-4 inline-flex rounded-full bg-[#e9f0df] p-5 text-[#176b4d]"><Icon name="user" large /></span><h2 className="text-2xl font-semibold">Pencapaianmu dimulai dari sini</h2><p className="mx-auto my-5 max-w-md text-sm leading-7 text-slate-600">Masuk atau daftar untuk menyimpan progres pembelajaran, mengikuti tantangan, dan mengumpulkan penghargaan di berbagai perangkat.</p><button className={primary} onClick={() => setModal('login')}>Masuk ke Akun<Icon name="arrow" /></button></div> : <>
          <div className="mb-6 grid gap-5 md:grid-cols-3">{[[`${points}`, 'Poin Hijau', 'award'], [`${learningPercent}%`, 'Materi selesai', 'book'], [`${completedChallenges.length}`, 'Tantangan selesai', 'leaf']].map(([value, label, icon]) => <div className={card} key={label}><span className="text-[#176b4d]"><Icon name={icon as IconName} large /></span><p className="mt-4 text-3xl font-semibold">{value}</p><p className="mt-2 text-sm text-slate-600">{label}</p></div>)}</div>
          <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]"><div className="rounded-2xl bg-[#e8f0df] p-7"><div className="flex items-center gap-4"><span className="rounded-full bg-[#d4e2c3] p-4"><Icon name="user" large /></span><div><h2 className="text-2xl font-semibold">{session.user.name}</h2><p className="mt-1 text-sm text-slate-600">{level}</p></div></div><h3 className="mb-3 mt-7 font-semibold">{points >= 500 ? 'Level tertinggi tercapai!' : `Menuju ${points < 150 ? 'Penjelajah Hijau' : 'Pahlawan Hijau'}`}</h3><Progress value={points / nextLevel * 100} label="Progres level pengguna" /><p className="mt-3 text-sm text-slate-600">{points} / {nextLevel} poin · Hadiah edukatif, tidak dapat diuangkan</p><h3 className="mb-4 mt-8 text-lg font-semibold">Koleksi lencanamu</h3><div className="grid grid-cols-2 gap-3">{[...new Set([...modules.map(m => m.badge), ...challenges.map(c => c.badge)])].map(b => <div className={`rounded-xl border p-4 ${badges.includes(b) ? 'border-[#d8c679] bg-[#fff3c8]' : 'border-[#d8e2cf] bg-[#f6f9f2] text-slate-600'}`} key={b}><Icon name="award" /><p className="mt-3 text-sm font-semibold">{b}</p><p className="mt-1 text-xs">{badges.includes(b) ? 'Berhasil diperoleh' : 'Belum terbuka'}</p></div>)}</div></div>
            <aside className={card}><h2 className="text-xl font-semibold">Riwayat pencapaian</h2><p className="mt-2 text-sm text-slate-600">Materi dan tantangan yang telah diselesaikan.</p>{earned.length ? earned.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(e => <div className="flex items-start gap-3 border-b border-[#e5ebdf] py-5" key={e.id}><span className="rounded-full bg-[#edf3e4] p-2 text-[#176b4d]"><Icon name="check" /></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{e.label}</p><p className="mt-1 text-xs text-slate-600">{new Date(e.type === 'enroll' ? challengeState(relationId(e.challenge)).journeys[0]?.createdAt ?? e.createdAt : e.createdAt).toLocaleDateString('id-ID')} · +{e.points} poin</p></div></div>) : <p className="py-8 text-sm leading-6 text-slate-600">Belum ada pencapaian. Selesaikan kuis pertamamu untuk mendapatkan 25 poin.</p>}<Link href="/belajar" className={`${primary} mt-6 w-full`}>Lanjutkan Belajar<Icon name="arrow" /></Link></aside></div>
        </>)}
        {view === 'kalkulator' && <CarbonCalculator calculation={calculation} setCalculation={setCalculation} />}
        {view === 'panduan' && <><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">{['Cari rute dan halte', 'Tunggu di halte resmi', 'Cek arah, lalu naik', 'Lakukan pembayaran', 'Turun di halte tujuan'].map((s, i) => <article className={card} key={s}><span className="text-3xl font-semibold text-[#176b4d]">0{i + 1}</span><h2 className="mt-5 text-lg font-semibold">{s}</h2><p className="mt-3 text-sm leading-7 text-slate-600">{['Verifikasi rute dan halte melalui operator. Rencanakan akses berjalan kaki yang aman.', 'Antre tertib dan berdiri di tempat aman, jauh dari tepi jalan.', 'Pastikan arah tujuan, lalu dahulukan penumpang yang turun.', 'Siapkan metode pembayaran yang diterima. Ikuti petunjuk petugas.', 'Pantau tujuan dan periksa barang bawaan sebelum turun.'][i]}</p></article>)}</div><div className="mt-10 grid gap-7 md:grid-cols-[1.5fr_1fr]"><div><h2 className="mb-4 text-2xl font-semibold">Sering ditanyakan</h2>{['Berapa tarif bus saat ini?', 'Apa yang perlu disiapkan?', 'Bagaimana jika salah rute?'].map((q, i) => <div key={q} className="border-b border-[#dce5d4]"><button aria-expanded={faq === i} onClick={() => setFaq(faq === i ? null : i)} className="flex min-h-16 w-full items-center justify-between gap-3 text-left text-sm font-semibold">{q}<span>{faq === i ? '−' : '+'}</span></button>{faq === i && <p className="pb-5 text-sm leading-7 text-slate-600">{['Tarif dan ketentuan dapat berubah. Periksa kanal operator Bus Listrik Medan atau tanyakan petugas sebelum berangkat.', 'Ponsel terisi, alat pembayaran yang diterima operator, air minum, serta waktu tambahan untuk menunggu bus.', 'Tetap tenang. Tanyakan kepada petugas, lalu turun hanya di halte resmi yang aman.'][i]}</p>}</div>)}</div><aside className="rounded-2xl bg-[#e8f0df] p-7"><Icon name="book" large /><h2 className="mt-4 text-xl font-semibold">Siap untuk kuis pertamamu?</h2><p className="mt-3 text-sm leading-7 text-slate-600">Materi panduan yang lengkap dan Poin Hijau menantimu di Pusat Belajar.</p><Link href="/belajar" className={`${primary} mt-5`}>Buka Pusat Belajar<Icon name="arrow" /></Link></aside></div></>}
        {error && !modal && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
      </section>}
    </main>
    <footer className="border-t border-[#dfe7d8] bg-[#eef3e8]"><div className="mx-auto grid max-w-[1320px] gap-8 px-6 py-11 md:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:px-10"><div><Link href="/" className="flex min-h-11 items-center gap-2 text-xl font-extrabold"><Icon name="bus" />MoveMedan.</Link><p className="mt-3 text-sm leading-7 text-slate-600">Move Smarter, Make Medan Greener.<br />Bergerak bersama, untuk kota kita.</p></div><div><h2 className="mb-3 text-sm font-semibold">Jelajahi</h2>{[['/belajar', 'Pusat Belajar'], ['/rute', 'Rute & Halte'], ['/panduan', 'Panduan Perjalanan'], ['/edukasi', 'Edukasi Lingkungan']].map(([url, label]) => <Link className="flex min-h-11 items-center text-sm text-slate-600" href={url} key={url}>{label}</Link>)}</div><div><h2 className="mb-3 text-sm font-semibold">Langkah Hijau</h2>{[['/tantangan', 'Tantangan Mobilitas'], ['/pencapaian', 'Pencapaian Saya'], ['/kalkulator', 'Kalkulator Karbon']].map(([url, label]) => <Link className="flex min-h-11 items-center text-sm text-slate-600" href={url} key={url}>{label}</Link>)}</div><div><h2 className="mb-3 text-sm font-semibold">Tentang MoveMedan</h2><p className="text-sm leading-7 text-slate-600">Platform edukasi untuk masyarakat Kota Medan, Sumatera Utara.</p><button onClick={() => showInfo('MoveMedan adalah proyek edukasi independen. Kontak contoh: halo@movemedan.example. Belum ada akun media sosial resmi yang terhubung.')} className={`${button} mt-2 px-0 text-[#176b4d]`}>Kontak & informasi<Icon name="arrow" /></button></div></div><p className="border-t border-[#dfe7d8] px-6 py-5 text-center text-xs leading-6 text-slate-600">MoveMedan · Proyek edukasi independen. Tidak berafiliasi dengan operator. Data transportasi belum lengkap dan bukan informasi operasional langsung.</p></footer>
    {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 items-center gap-3 rounded-xl bg-[#173f30] p-5 text-sm leading-6 text-white shadow-xl"><Icon name="check" /><span className="flex-1">{toast}</span><button onClick={() => setToast('')} aria-label="Tutup notifikasi" className="flex min-h-11 min-w-11 items-center justify-center"><Icon name="close" /></button></div>}
    {(modal === 'login' || modal === 'signup') && (
      <Modal
        title={modal === 'login' ? 'Selamat datang kembali.' : 'Mulai langkah hijaumu.'}
        close={() => setModal(null)}
      >
        <p className="mb-6 text-sm leading-7 text-slate-600">
          Satu akun untuk belajar, mengikuti tantangan, dan menyimpan setiap pencapaianmu.
        </p>

        <form
          className="space-y-5"
          onSubmit={async e => {
            e.preventDefault()
            const isSignup = modal === 'signup'
            const form = new FormData(e.currentTarget)
            const emailVal = String(form.get('email') ?? '').trim()
            const passwordVal = String(form.get('password') ?? '')
            const nameVal = String(form.get('name') ?? '')

            setBusy(true)
            setError('')
            setPendingVerifyEmail('')

            try {
              const response = await fetch('/api/auth', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'x-movemedan': '1',
                },
                body: JSON.stringify(
                  isSignup
                    ? { action: 'signup', name: nameVal, email: emailVal, password: passwordVal }
                    : { action: 'login', email: emailVal, password: passwordVal },
                ),
              })
              const result = await response.json().catch(() => ({}))

              if (!response.ok) {
                if (response.status === 403 && emailVal) {
                  setPendingVerifyEmail(emailVal)
                }
                setError(result.error || 'Permintaan autentikasi gagal.')
                return
              }

              if (isSignup && result.needsVerification) {
                setModal(null)
                setToast(
                  'Akun berhasil dibuat! Cek email kamu untuk tautan verifikasi sebelum masuk.',
                )
                return
              }

              await refreshSession()
              setModal(lesson ? 'lesson' : null)
              setToast('Berhasil masuk. Progres akan tersimpan di akunmu.')
            } catch {
              setError('Koneksi terputus. Coba lagi.')
            } finally {
              setBusy(false)
            }
          }}
        >
          {modal === 'signup' && (
            <label className="block text-sm font-semibold">
              Nama lengkap
              <input
                name="name"
                maxLength={80}
                autoComplete="name"
                required
                className={field}
                placeholder="Nama kamu"
              />
            </label>
          )}

          <label className="block text-sm font-semibold">
            Alamat email
            <input
              name="email"
              type="email"
              maxLength={254}
              autoComplete="email"
              required
              className={field}
              placeholder="nama@email.com"
            />
          </label>

          <label className="block text-sm font-semibold">
            Kata sandi
            <div className="relative mt-2">
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                minLength={8}
                maxLength={128}
                autoComplete={modal === 'signup' ? 'new-password' : 'current-password'}
                required
                className={`${field} mt-0 pr-24`}
                placeholder="Minimal 8 karakter"
              />

              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#176b4d] hover:bg-[#edf3e5]"
              >
                {showPassword ? 'Sembunyikan' : 'Tampilkan'}
              </button>
            </div>
          </label>

          {error && (
            <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800 space-y-2">
              <p>{error}</p>
              {pendingVerifyEmail && (
                <button
                  type="button"
                  disabled={resendingVerify}
                  onClick={async () => {
                    setResendingVerify(true)
                    try {
                      const res = await fetch('/api/auth', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          'x-movemedan': '1',
                        },
                        body: JSON.stringify({
                          action: 'resend-verification',
                          email: pendingVerifyEmail,
                        }),
                      })
                      const data = await res.json().catch(() => ({}))
                      if (!res.ok) {
                        setError(data.error || 'Gagal mengirim ulang email verifikasi.')
                      } else {
                        setPendingVerifyEmail('')
                        setError('')
                        setToast(
                          data.message ||
                            'Jika email terdaftar dan belum terverifikasi, tautan verifikasi baru telah dikirim.',
                        )
                      }
                    } catch {
                      setError('Koneksi terputus saat mengirim ulang email verifikasi.')
                    } finally {
                      setResendingVerify(false)
                    }
                  }}
                  className="inline-flex items-center rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-900 hover:bg-red-100 disabled:opacity-60"
                >
                  {resendingVerify ? 'Mengirim ulang…' : 'Kirim Ulang Email Verifikasi'}
                </button>
              )}
            </div>
          )}

          <button
            disabled={busy}
            className={`${primary} w-full`}
          >
            {busy ? 'Memproses…' : modal === 'signup' ? 'Buat Akun' : 'Masuk'}
            <Icon name="arrow" />
          </button>

          <button
            type="button"
            className={`${button} w-full text-[#176b4d]`}
            onClick={() => setModal(modal === 'login' ? 'signup' : 'login')}
          >
            {modal === 'login' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}
          </button>

          <p className="text-xs leading-6 text-slate-600">
            Gunakan kata sandi minimal 8 karakter. Pastikan email aktif agar progres dan pencapaianmu tersimpan aman.
          </p>
        </form>
      </Modal>
    )}
    {modal === 'lesson' && lesson && <Modal title={lesson.title} close={() => { setModal(null); setLesson(null) }}><p className="mb-4 text-xs font-semibold tracking-widest text-[#176b4d]">{lesson.category} · +{lesson.points} POIN</p><Progress value={(step + 1) / ((lesson.steps?.length ?? 0) + 1) * 100} label="Kemajuan membaca materi" />{step < (lesson.steps?.length ?? 0) ? <div className="mt-6"><span className="inline-flex rounded-xl bg-[#e8f0df] p-4 text-[#176b4d]"><Icon name="book" large /></span><p className="mt-5 text-xs font-semibold text-slate-600">LANGKAH {step + 1} DARI {lesson.steps?.length}</p><h3 className="mt-3 text-xl font-semibold">{lesson.steps?.[step]?.title}</h3><p className="mt-4 text-base leading-8 text-slate-600">{lesson.steps?.[step]?.body}</p><div className="mt-7 flex justify-between gap-3"><button className={secondary} disabled={step === 0} onClick={() => setStep(step - 1)}>Sebelumnya</button><button className={primary} onClick={() => setStep(step + 1)}>{step + 1 === lesson.steps?.length ? 'Mulai Kuis' : 'Selanjutnya'}<Icon name="arrow" /></button></div></div> : <div className="mt-6"><h3 className="text-xl font-semibold">Cek pemahamanmu</h3><p className="mt-4 text-base leading-7">{lesson.question}</p><fieldset className="mt-5 space-y-3"><legend className="sr-only">Pilih satu jawaban</legend>{(lesson.options ?? []).map((o, i) => <label key={o.id ?? i} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm ${answer === i ? 'border-[#176b4d] bg-[#edf4e5]' : 'border-[#dae3d3] bg-white'}`}><input type="radio" name="quiz" value={i} checked={answer === i} onChange={() => setAnswer(i)} className="h-4 w-4 accent-[#176b4d]" />{o.label}</label>)}</fieldset>{error && <p role="alert" className="mt-4 text-sm text-red-800">{error}</p>}<div className="mt-6 flex flex-wrap justify-between gap-3"><button className={secondary} onClick={() => setStep(0)}>Baca Kembali</button><button disabled={busy || answer === null || lessonEvents.some(e => relationId(e.module) === String(lesson.id))} className={primary} onClick={async () => { if (requireLogin()) return; if (await mutate({ action: 'lesson', id: lesson.id, answer })) { setModal(null); setLesson(null); setToast(`Materi selesai! +${lesson.points} poin. Lencana ${lesson.badge} diperoleh.`) } }}>{lessonEvents.some(e => relationId(e.module) === String(lesson.id)) ? 'Poin Sudah Diterima' : busy ? 'Menyimpan…' : 'Kirim Jawaban & Raih Poin'}<Icon name="award" /></button></div></div>}</Modal>}
    {modal === 'route' && selectedRoute && <Modal title={selectedRoute.title} close={() => setModal(null)}><p className="text-sm font-semibold text-[#176b4d]">{selectedRoute.code} · {selectedRoute.status}</p><p className="mt-4 text-sm leading-7 text-slate-600">{selectedRoute.note}</p><h3 className="mt-6 font-semibold">Titik yang tercatat pada database</h3><ol className="my-5 space-y-3 border-l-2 border-[#c5d8b4] pl-5">{routeStops.map(s => <li key={s.id} className="text-sm leading-6">{s.code && `${s.code} · `}{s.title}<span className="block text-xs text-slate-600">{s.status}</span></li>)}</ol>{!routeStops.length && <p className="my-4 text-sm text-slate-600">Daftar halte belum terverifikasi. Titik awal: {selectedRoute.start}; tujuan: {selectedRoute.end}.</p>}<p className="text-xs leading-6 text-slate-600">Sumber: {selectedRoute.source}<br />Diakses: {new Date(selectedRoute.checkedAt).toLocaleDateString('id-ID')}<br />Tidak ada pelacakan kedatangan bus langsung.</p><a href={selectedRoute.sourceURL} target="_blank" rel="noreferrer" className={`${primary} mt-5`}>Periksa Sumber<Icon name="arrow" /></a></Modal>}
    {modal === 'info' && <Modal title="Tentang MoveMedan" close={() => setModal(null)}><p className="text-base leading-8 text-slate-600">{info}</p></Modal>}
  </div>
}

type CarbonCalculatorProps = {
  calculation: {
    distance: number
    frequency: number
    mode: string
  }
  setCalculation: React.Dispatch<
    React.SetStateAction<{
      distance: number
      frequency: number
      mode: string
    }>
  >
}

function CarbonCalculator({
  calculation,
  setCalculation,
}: CarbonCalculatorProps) {
  // Faktor ilustratif dalam kg CO2e per penumpang-km.
  // Bukan faktor emisi resmi atau hasil pengukuran langsung.
  const emissionFactors: Record<string, number> = {
    'Sepeda Motor': 0.103,
    Mobil: 0.192,
    Bus: 0.089,
    Sepeda: 0,
    'Jalan Kaki': 0,
  }

  const factor = emissionFactors[calculation.mode] ?? 0
  const totalEmission =
    calculation.distance * calculation.frequency * factor

  const updateCalculation = (
    field: keyof CarbonCalculatorProps['calculation'],
    value: string | number,
  ) => {
    setCalculation(previous => ({
      ...previous,
      [field]: value,
    }))
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className={card}>
          <div className="mb-6">
            <span className="inline-flex rounded-xl bg-[#e8f0df] p-3 text-[#176b4d]">
              <Icon name="leaf" large />
            </span>
            <h2 className="mt-4 text-xl font-semibold">
              Data Perjalananmu
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Masukkan informasi perjalanan untuk menghitung estimasi jejak
              karbon yang dihasilkan.
            </p>
          </div>

          <div className="space-y-5">
            <label className="block text-sm font-semibold">
              Jarak perjalanan (km)
              <input
                type="number"
                min="0"
                max="10000"
                step="0.1"
                value={calculation.distance}
                onChange={e =>
                  updateCalculation(
                    'distance',
                    Math.max(0, Number(e.target.value)),
                  )
                }
                className={field}
              />
              <span className="mt-2 block text-xs font-normal text-slate-500">
                Masukkan jarak untuk satu kali perjalanan.
              </span>
            </label>

            <label className="block text-sm font-semibold">
              Frekuensi perjalanan per bulan
              <input
                type="number"
                min="0"
                max="1000"
                step="1"
                value={calculation.frequency}
                onChange={e =>
                  updateCalculation(
                    'frequency',
                    Math.max(0, Math.floor(Number(e.target.value))),
                  )
                }
                className={field}
              />
            </label>

            <label className="block text-sm font-semibold">
              Moda transportasi
              <select
                value={calculation.mode}
                onChange={e =>
                  updateCalculation('mode', e.target.value)
                }
                className={field}
              >
                {Object.keys(emissionFactors).map(mode => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="flex flex-col rounded-2xl bg-[#173f30] p-7 text-white">
          <span className="inline-flex w-fit rounded-xl bg-white/10 p-3 text-[#cbdcb2]">
            <Icon name="leaf" large />
          </span>

          <p className="mt-7 text-sm font-medium text-[#cbdcb2]">
            Estimasi Emisi Karbon Bulanan
          </p>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-5xl font-semibold tracking-tight">
              {totalEmission.toFixed(2)}
            </span>
            <span className="text-sm text-slate-300">kg CO2e</span>
          </div>

          <p className="mt-5 text-sm leading-7 text-slate-300">
            Berdasarkan perjalanan sejauh {calculation.distance} km,
            sebanyak {calculation.frequency} kali per bulan menggunakan{' '}
            {calculation.mode}.
          </p>

          <div className="mt-auto border-t border-white/20 pt-5">
            <p className="text-xs leading-6 text-slate-300">
              Hasil ini merupakan estimasi sederhana berdasarkan faktor
              emisi ilustratif. Emisi sebenarnya dapat berbeda tergantung
              jenis kendaraan, bahan bakar, kapasitas penumpang, dan kondisi
              perjalanan.
            </p>
          </div>
        </div>
      </div>

      <div className={card}>
        <h2 className="text-lg font-semibold">Rincian Perhitungan</h2>

        <p className="mt-3 text-sm leading-7 text-slate-600">
          Emisi bulanan dihitung dengan mengalikan jarak perjalanan,
          frekuensi perjalanan, dan faktor emisi moda transportasi.
        </p>

        <div className="mt-5 rounded-xl bg-[#edf3e7] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#176b4d]">
            Rumus Perhitungan
          </p>

          <p className="mt-3 text-lg font-semibold text-[#193e30]">
            Emisi = Jarak × Frekuensi × Faktor Emisi
          </p>

          <p className="mt-3 text-sm text-slate-600">
            {calculation.distance} × {calculation.frequency} × {factor}
          </p>

          <p className="mt-2 text-2xl font-semibold text-[#176b4d]">
            = {totalEmission.toFixed(3)} kg CO2e/bulan
          </p>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#e0e7da] p-4">
          <Icon name="leaf" />
          <p className="text-xs leading-6 text-slate-600">
            Sepeda dan jalan kaki menggunakan faktor emisi operasional
            langsung sebesar 0 dalam kalkulator sederhana ini. Emisi dari
            produksi kendaraan, infrastruktur, dan sumber tidak langsung
            belum dihitung.
          </p>
        </div>
      </div>
    </div>
  )
}