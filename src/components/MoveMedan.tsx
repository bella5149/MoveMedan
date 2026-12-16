'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode, type FormEvent } from 'react'
import type { MoveCatalog } from '@/lib/move-catalog'
import type { ActivityEvent } from '@/payload-types'
import MoveIllustration from './MoveIllustration'
import ChallengeProofForm from './ChallengeProofForm'

type CatalogModule = MoveCatalog['modules'][number]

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
  profil: ['AKUN MOVEMEDAN', 'Kenali perjalanan hijaumu.', 'Kelola informasi akun, pantau aktivitas, dan jaga keamanan akun MoveMedan-mu.'],
}
const relationId = (v: unknown): string => typeof v === 'string' ? v : v && typeof v === 'object' && 'id' in v ? String(v.id) : ''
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

export default function MoveMedan({ catalog, view: initialView = 'beranda' }: { catalog: MoveCatalog; view?: string }) {
  const [activeView, setActiveView] = useState(initialView)
  const view = activeView

  useEffect(() => {
    setActiveView(initialView)
  }, [initialView])

  useEffect(() => {
    const syncFromPath = () => {
      const slug = window.location.pathname.replace(/^\/+|\/+$/g, '') || 'beranda'
      setActiveView(slug)
    }
    window.addEventListener('popstate', syncFromPath)
    return () => window.removeEventListener('popstate', syncFromPath)
  }, [])

  const navigateView = (href: string, e?: { preventDefault: () => void; metaKey?: boolean; ctrlKey?: boolean; shiftKey?: boolean; altKey?: boolean }) => {
    if (!href.startsWith('/')) return
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return
    if (e) e.preventDefault()
    const nextView = href.replace(/^\/+|\/+$/g, '') || 'beranda'
    if (window.location.pathname !== href) {
      window.history.pushState(null, '', href)
    }
    setActiveView(nextView)
    setMenu(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const [session, setSession] = useState<{ user: { id: string; name: string; role?: string } | null; events: ActivityEvent[] }>({ user: null, events: [] })
  const [sessionReady, setSessionReady] = useState(false)
  const [sessionError, setSessionError] = useState('')
  const [modal, setModal] = useState<'login' | 'signup' | 'lesson' | 'route' | 'info' | null>(null)
  const [loginAs, setLoginAs] = useState<'user' | 'admin'>('user')
  const [info, setInfo] = useState('')
  const [menu, setMenu] = useState(false)
  const [lesson, setLesson] = useState<CatalogModule | null>(null)
  const [proofChallenge, setProofChallenge] = useState<{ id: string; title: string; method: 'qr' | 'photo' | 'reflection' } | null>(null)
  const [quizChallenge, setQuizChallenge] = useState<{ id: string; title: string } | null>(null)
  const [challengeQuizAnswer, setChallengeQuizAnswer] = useState<number | null>(null)
  const [challengeQuizChecked, setChallengeQuizChecked] = useState(false)
  const [step, setStep] = useState(0)
  const [answer, setAnswer] = useState<number | null>(null)
  const [activityAnswer, setActivityAnswer] = useState<number | null>(null)
  const [activityChecked, setActivityChecked] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('Referensi sekunder')
  const [routeId, setRouteId] = useState(catalog.routes.find(r => r.status === 'Referensi sekunder')?.id ?? '')
  const [routeTab, setRouteTab] = useState('Koridor')
  const [period, setPeriod] = useState('Semua')
  const [faq, setFaq] = useState<number | null>(0)
  const [showPassword, setShowPassword] = useState(false)
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState('')
  const [resendingVerify, setResendingVerify] = useState(false)
  const [calculation, setCalculation] = useState({ distance: 10, frequency: 10, mode: 'Sepeda Motor' })
  const [profileDetails, setProfileDetails] = useState<{ email: string; createdAt: string | null } | null>(null)
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileName, setProfileName] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')
  const [profileError, setProfileError] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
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
  useEffect(() => {
    if (view !== 'profil' || !session.user) return
    let active = true
    setProfileLoading(true)
    setProfileName(session.user.name || '')
    fetch('/api/profile', { cache: 'no-store' })
      .then(async response => {
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Profil gagal dimuat.')
        if (active) {
          setProfileDetails({ email: result.user?.email || '', createdAt: result.user?.createdAt || null })
          setProfileName(result.user?.name || session.user?.name || '')
        }
      })
      .catch(e => { if (active) setProfileError(e instanceof Error ? e.message : 'Profil gagal dimuat.') })
      .finally(() => { if (active) setProfileLoading(false) })
    return () => { active = false }
  }, [view, session.user?.id])
  useEffect(() => { setError('') }, [modal])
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
  const saveProfileName = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setProfileSaving(true); setProfileError(''); setProfileMessage('')
    try {
      const response = await fetch('/api/profile', { method: 'PATCH', headers: { 'Content-Type': 'application/json', 'x-movemedan': '1' }, body: JSON.stringify({ name: profileName }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Nama gagal diperbarui.')
      setProfileMessage('Nama profil berhasil diperbarui.')
      await refreshSession()
    } catch (e) { setProfileError(e instanceof Error ? e.message : 'Nama gagal diperbarui.') }
    finally { setProfileSaving(false) }
  }
  const changePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setProfileError(''); setProfileMessage('')
    if (newPassword.length < 8) { setProfileError('Kata sandi baru minimal 8 karakter.'); return }
    if (newPassword !== confirmPassword) { setProfileError('Konfirmasi kata sandi belum sama.'); return }
    setProfileSaving(true)
    try {
      const response = await fetch('/api/profile', { method: 'PATCH', headers: { 'Content-Type': 'application/json', 'x-movemedan': '1' }, body: JSON.stringify({ action: 'password', currentPassword, newPassword }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Kata sandi gagal diperbarui.')
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('')
      setProfileMessage('Kata sandi berhasil diperbarui. Silakan masuk kembali.')
      await refreshSession()
    } catch (e) { setProfileError(e instanceof Error ? e.message : 'Kata sandi gagal diperbarui.') }
    finally { setProfileSaving(false) }
  }
  const requireLogin = () => {
    if (!session.user) { setModal('login'); return true }
    return false
  }
  const isAdmin = session.user?.role === 'admin'
  const blockAdminAction = () => {
    if (!isAdmin) return false
    setError('Akun administrator tidak dapat mengikuti kuis, tantangan, atau memperoleh poin pengguna.')
    setToast('Akun administrator khusus pengelolaan sistem. Gunakan akun pengguna untuk mengumpulkan poin.')
    return true
  }
  const lessonEvents = session.events.filter(e => e.type === 'lesson')
  const challengeState = (id: string) => {
    const enroll = session.events.find(e => e.type === 'enroll' && relationId(e.challenge) === id)
    const journeys = session.events.filter(e => e.type === 'journey' && relationId(e.challenge) === id)
    const target = enroll?.target ?? challenges.find(c => String(c.id) === String(id))?.target ?? 1
    return { enroll, journeys, target, completed: journeys.length >= target }
  }
  const completedChallenges = session.events.filter(e => e.type === 'enroll' && challengeState(relationId(e.challenge)).completed)
  const earned = [...lessonEvents, ...completedChallenges]
  const points = earned.reduce((sum, e) => sum + (e.points ?? 0), 0)
  const badges = [...new Set(earned.map(e => e.badge).filter(Boolean))]
  const completedModuleIds = new Set(lessonEvents.map(e => relationId(e.module)))
  const completedModuleCount = modules.filter(m => completedModuleIds.has(String(m.id))).length
  const learningPercent = modules.length ? Math.round(completedModuleCount / modules.length * 100) : 0
  const level = points >= 500 ? 'Pahlawan Hijau' : points >= 150 ? 'Penjelajah Hijau' : 'Pemula Hijau'
  const nextLevel = points < 150 ? 150 : 500
  const learningDaySet = new Set(lessonEvents.map(e => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date(e.createdAt))).filter(Boolean))
  const today = todayJakarta()
  const yesterdayDate = new Date(`${today}T00:00:00+07:00`)
  yesterdayDate.setDate(yesterdayDate.getDate() - 1)
  const yesterday = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(yesterdayDate)
  let streak = 0
  let streakCursor = learningDaySet.has(today) ? new Date(`${today}T00:00:00+07:00`) : learningDaySet.has(yesterday) ? yesterdayDate : null
  while (streakCursor) {
    const key = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(streakCursor)
    if (!learningDaySet.has(key)) break
    streak += 1
    streakCursor.setDate(streakCursor.getDate() - 1)
  }
  const recommendedModules = modules.filter(m => !completedModuleIds.has(String(m.id)))
  const learningLevelFor = (index: number) => index < 2 ? 'Dasar' : index < 5 ? 'Menengah' : 'Lanjutan'
  const filteredRoutes = routes.filter(r => (status === 'Semua' || r.status === status) && `${r.title} ${r.code} ${r.service}`.toLowerCase().includes(query.toLowerCase()))
  const selectedRoute = filteredRoutes.find(r => r.id === routeId) ?? filteredRoutes[0]
  const filteredStops = stops.filter(s => (status === 'Semua' || s.status === status) && `${s.title} ${s.code ?? ''}`.toLowerCase().includes(query.toLowerCase()))
  const openLesson = (m: CatalogModule) => { setLesson(m); setStep(0); setAnswer(null); setActivityAnswer(null); setActivityChecked(false); setModal('lesson') }
  const showInfo = (text: string) => { setInfo(text); setModal('info') }
  const title = viewTitles[view]
  const header = title && <div className="mb-9 max-w-3xl"><p className="text-xs font-bold tracking-[.16em] text-[#176b4d]">{title[0]}</p><h1 className="mt-4 text-4xl font-semibold leading-tight tracking-[-1.3px] lg:text-5xl">{title[1]}</h1><p className="mt-4 text-base leading-7 text-slate-600">{title[2]}</p></div>
  const learningCards = (list = modules) => <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{list.map((m, i) => {
    const done = lessonEvents.some(e => relationId(e.module) === String(m.id))
    return <article key={m.id} className={`${card} flex flex-col`}>
      <div className={`mb-5 flex h-27 items-center justify-center rounded-xl ${i % 3 === 0 ? 'bg-[#e7efdc]' : i % 3 === 1 ? 'bg-[#e1eee6]' : 'bg-[#f6efd8]'}`}><Icon name={(['book', 'bus', 'pin', 'bus', 'user', 'award', 'leaf'] as IconName[])[i % 7]} large /></div>
      <div className="mb-3 flex justify-between gap-2 text-xs font-semibold text-[#176b4d]"><span>{m.category}</span><span>+{m.points} poin</span></div>
      <div className="mb-2 flex flex-wrap gap-2 text-[11px] font-semibold"><span className="rounded-full bg-[#edf3e7] px-3 py-1 text-[#456241]">Level {learningLevelFor(i)}</span><span className="rounded-full bg-[#f3f0df] px-3 py-1 text-[#79652a]">{m.minutes} menit</span></div>
      <h2 className="text-lg font-semibold leading-7">{m.title}</h2><p className="mb-5 mt-2 flex-1 text-sm leading-6 text-slate-600">{m.summary}</p>
      <div className="flex items-center justify-between gap-2 border-t border-[#e5ebdf] pt-4"><span className="text-xs text-slate-600">{m.minutes} menit · {done ? 'Selesai' : 'Kuis singkat'}</span><button onClick={() => openLesson(m)} className={`${button} px-3 text-[#176b4d]`}>{done ? 'Ulangi Materi' : 'Pelajari'}<Icon name={done ? 'check' : 'arrow'} /></button></div>
    </article>
  })}</div>
  return <div className="min-h-screen overflow-x-hidden bg-[#f5f8f5] font-sans text-[#193e30]">
    <header className="relative z-30 border-b border-[#e2e8dc] bg-[#f5f8f5]">
      <div className="mx-auto flex min-h-23 max-w-[1320px] items-center justify-between gap-5 px-6 lg:px-10">
        <Link href="/" className="flex min-h-11 items-center gap-2.5 text-xl font-extrabold tracking-[-.7px]" aria-label="MoveMedan, beranda" onClick={(e) => navigateView('/', e)}><span className="rounded-xl bg-[#176b4d] p-2.5 text-white"><Icon name="bus" /></span><span>Move<span className="text-[#176b4d]">Medan.</span></span></Link>
        <nav className="hidden gap-6 xl:flex" aria-label="Navigasi utama">{navigation.map(([url, label]) => <Link key={url} href={url} aria-current={(url === '/' ? view === 'beranda' : url === `/${view}`) ? 'page' : undefined} className={`flex min-h-11 items-center text-sm font-medium ${url === `/${view}` || (view === 'beranda' && url === '/') ? 'text-[#176b4d]' : 'text-slate-600'}`} onClick={(e) => navigateView(url, e)}>{label}</Link>)}</nav>
        <div className="flex items-center gap-2">{session.user ? <>{isAdmin && <Link href="/admin" prefetch className={`${primary} hidden sm:inline-flex`}>Dashboard Admin</Link>}<Link href="/profil" className={`${secondary} hidden sm:inline-flex`} onClick={(e) => navigateView('/profil', e)}><Icon name="user" />Profil</Link><Link href="/pencapaian" className={`${secondary} hidden sm:inline-flex`} onClick={(e) => navigateView('/pencapaian', e)}><Icon name="award" />{points} poin</Link><button onClick={async () => { if (await mutate({ action: 'logout' })) setToast('Kamu berhasil keluar. Progres tetap tersimpan di akunmu.') }} className={`${button} hidden px-3 sm:inline-flex`}>Keluar</button></> : <><button onClick={() => setModal('login')} className={`${button} hidden px-3 sm:inline-flex`}>Masuk</button><button onClick={() => setModal('signup')} className={`${primary} hidden sm:inline-flex`}>Daftar Gratis<Icon name="arrow" /></button></>}<button aria-label="Buka menu" aria-expanded={menu} onClick={() => setMenu(!menu)} className={`${secondary} px-3 xl:hidden`}><Icon name={menu ? 'close' : 'menu'} /></button></div>
      </div>
      {menu && <nav className="absolute inset-x-0 top-full grid border-b bg-[#f5f8f5] p-6 shadow-xl" aria-label="Menu tambahan">{[...navigation, ['/profil', 'Profil Saya'], ['/pencapaian', 'Pencapaian Saya'], ['/panduan', 'Panduan'], ['/edukasi', 'Edukasi Lingkungan']].map(([url, label]) => <Link key={url} href={url} className="flex min-h-11 items-center text-sm" onClick={(e) => navigateView(url, e)}>{label}</Link>)}{!session.user ? <button className={primary} onClick={() => { setMenu(false); setModal('login') }}>Masuk / Daftar</button> : <button className={secondary} onClick={async () => { await mutate({ action: 'logout' }); setMenu(false) }}>Keluar</button>}</nav>}
    </header>
    {sessionError && <div role="alert" className="mx-auto flex max-w-6xl items-center justify-between gap-4 bg-amber-50 p-4 text-sm text-amber-900">{sessionError}<button className={secondary} onClick={() => void refreshSession()}>Coba Lagi</button></div>}
    <main>
      {view === 'beranda' ? <>
        <section className="mx-auto grid max-w-[1320px] items-center gap-4 px-6 pb-16 pt-14 lg:grid-cols-2 lg:px-10 lg:pt-17">
          <div><span className="inline-flex items-center gap-2 rounded-full border border-[#d8e4cc] bg-[#ecf2e4] px-3 py-2 text-xs font-medium text-[#456241]"><span className="h-2 w-2 rounded-full bg-[#35a879]" />Langkah kecil, dampak besar untuk Medan</span>
            <h1 className="mt-6 max-w-[600px] text-[44px] font-semibold leading-[1.12] tracking-[-1.9px] md:text-[58px]">Saatnya Bergerak<br />Lebih Cerdas untuk<br /><span className="text-[#176b4d]">Medan yang<br />Lebih Hijau.</span></h1>
            <p className="mt-5 max-w-[480px] text-base leading-7 text-slate-600">Kenali transportasi umum, pahami dampak perjalananmu, dan mulai berkontribusi untuk mobilitas Kota Medan yang lebih berkelanjutan.</p>
            <div className="mt-7 flex flex-wrap gap-3"><Link href="/belajar" className={primary} onClick={(e) => navigateView('/belajar', e)}>Mulai Belajar<Icon name="arrow" /></Link><Link href="/kalkulator" className={secondary} onClick={(e) => navigateView('/kalkulator', e)}>Hitung Jejak Karbon</Link></div>
            <div className="mt-7 flex items-center gap-3"><div className="flex -space-x-2">{['A', 'N', 'R', 'D'].map((letter, i) => <span key={letter} className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#f5f8f5] text-xs font-bold ${i % 2 ? 'bg-[#c3d2b4]' : 'bg-[#e6caa7]'}`}>{letter}</span>)}</div><p className="text-xs leading-5 text-slate-600"><strong className="text-[#234e3a]">Untuk pelajar, mahasiswa, dan pekerja.</strong><br />Bareng-bareng bikin Medan lebih nyaman.</p></div>
          </div>
          <div className="relative min-w-0"><div className="absolute right-2 top-7 z-10 flex -rotate-3 items-center gap-3 rounded-xl border border-white bg-white px-4 py-3 shadow-sm"><span className="rounded-full bg-[#eaf2df] p-2 text-[#176b4d]"><Icon name="leaf" /></span><p className="text-sm font-semibold">Lebih hijau, lebih baik.<span className="mt-1 block text-xs font-normal text-slate-600">Untuk kita & generasi berikutnya</span></p></div><MoveIllustration /><div className="absolute bottom-6 left-0 flex items-center gap-3 rounded-xl border border-[#e2e8d8] bg-white px-5 py-3 shadow-sm"><span className="rounded-lg bg-[#faf0cd] p-2 text-[#7b6220]"><Icon name="bus" /></span><p className="text-sm font-semibold">Satu bus, banyak kebaikan<span className="mt-1 block text-xs font-normal text-slate-600">Lebih sedikit kendaraan di jalan.</span></p><span className="ml-2 rounded-full bg-[#176b4d] p-1 text-white"><Icon name="check" /></span></div><p className="text-right text-xs italic text-[#536b4a]">Move Smarter, Make Medan Greener.</p></div>
        </section>
        <section className="border-y border-[#e0e7d8] bg-[#eaf0e2]"><div className="mx-auto grid max-w-[1240px] gap-7 px-6 py-8 md:grid-cols-4"><div><h2 className="text-lg font-semibold leading-6">Kenali pilihanmu.<br />Mulai perubahanmu.</h2><p className="mt-2 text-xs text-slate-600">Konten tersimpan di database MoveMedan</p></div>{[[modules.length, 'materi siap dipelajari', 'book'], [routes.filter(r => r.status === 'Referensi sekunder').length, 'koridor referensi layanan', 'bus'], [challenges.length, 'tantangan untuk dicoba', 'award']].map(([n, text, icon]) => <div key={String(text)} className="flex items-center gap-4 md:border-l md:border-[#d2ddc7] md:pl-6"><span className="text-[#176b4d]"><Icon name={icon as IconName} large /></span><div><p className="text-3xl font-semibold">{n}</p><p className="mt-1 text-xs text-slate-600">{text}</p></div></div>)}</div></section>
        <section className="mx-auto max-w-[1320px] px-6 py-16 lg:px-10"><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="text-xs font-bold tracking-[.16em] text-[#176b4d]">PILIHAN LEBIH BAIK, SETIAP HARI</p><h2 className="mt-3 text-3xl font-semibold tracking-tight">Kenapa harus transportasi umum?</h2><p className="mt-3 text-sm text-slate-600">Bukan sekadar sampai tujuan. Ini tentang masa depan kota kita.</p></div><Link href="/edukasi" className={`${button} px-0 text-[#176b4d]`} onClick={(e) => navigateView('/edukasi', e)}>Kenali dampaknya<Icon name="arrow" /></Link></div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">{[['bus', 'Lebih lancar, minim macet', 'Kemacetan menghabiskan ruang dan waktu. Berbagi perjalanan mengurangi kebutuhan kendaraan pribadi.'], ['leaf', 'Udara bersih, hidup lebih sehat', 'Emisi kendaraan memengaruhi kualitas udara. Pilihan moda yang efisien membantu mengurangi dampaknya.'], ['coin', 'Hemat ongkos, tambah untung', 'Bandingkan ongkos perjalanan dengan bensin dan parkir. Sisihkan lebih banyak untuk hal yang kamu suka.']].map(([icon, text, desc], i) => <article key={text} className={`rounded-2xl border border-[#e0e7d8] p-6 ${i === 2 ? 'bg-[#f7f0db]' : 'bg-[#eaf1e5]'}`}><span className="inline-flex rounded-xl bg-white p-3 text-[#176b4d]"><Icon name={icon as IconName} large /></span><h3 className="mt-5 text-lg font-semibold">{text}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{desc}</p></article>)}</div>
          <div className="mt-14 grid gap-5 md:grid-cols-2"><Link className={`${card} group flex items-center gap-5`} href="/rute" onClick={(e) => navigateView('/rute', e)}><span className="rounded-xl bg-[#edf3e7] p-4 text-[#176b4d]"><Icon name="pin" large /></span><div className="flex-1"><h3 className="text-xl font-semibold">Kenali rute kotamu</h3><p className="mt-2 text-sm text-slate-600">Referensi Medan, Binjai, dan Deli Serdang.</p></div><Icon name="arrow" /></Link><Link className={`${card} flex items-center gap-5`} href="/pencapaian" onClick={(e) => navigateView('/pencapaian', e)}><span className="rounded-xl bg-[#fbf1ce] p-4 text-[#846623]"><Icon name="award" large /></span><div className="flex-1"><h3 className="text-xl font-semibold">Belajar jadi pencapaian</h3><p className="mt-2 text-sm text-slate-600">Selesaikan materi, kumpulkan poin dan lencana.</p></div><Icon name="arrow" /></Link></div>
        </section>
        <section className="mx-auto mb-16 flex max-w-[1240px] flex-wrap items-center justify-between gap-6 rounded-3xl bg-[#173f30] p-9 text-white"><div><p className="text-xs font-semibold tracking-widest text-[#cbdcb2]">JADI BAGIAN DARI GERAKAN</p><h2 className="mt-3 text-3xl font-semibold">Perjalananmu bisa jadi perubahan.</h2><p className="mt-3 text-sm text-slate-300">Mulai dari satu perjalanan, bangun kebiasaan untuk masa depan.</p></div><Link href="/tantangan" className={`${button} bg-[#f4c95d] text-[#263c28]`} onClick={(e) => navigateView('/tantangan', e)}>Ikuti Tantangan<Icon name="arrow" /></Link></section>
      </> : <section className="mx-auto min-h-[72vh] max-w-[1320px] px-6 py-12 lg:px-10 lg:py-14">
        {header}
        {(view === 'belajar' || view === 'edukasi') && <><div className="mb-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#e8f0df] p-5"><div className="flex items-center gap-3"><Icon name="book" /><p className="text-sm"><strong>{lessonEvents.length} dari {modules.length} materi selesai</strong><span className="mt-1 block text-slate-600">{session.user ? 'Progres tersimpan di akunmu.' : 'Materi terbuka untuk semua. Masuk untuk menyimpan progres dan memperoleh poin.'}</span></p></div><Link href="/pencapaian" className={secondary} onClick={(e) => navigateView('/pencapaian', e)}>Lihat Pencapaian<Icon name="arrow" /></Link></div>{modules.length ? learningCards(view === 'edukasi' ? modules.filter(m => m.category === 'MOBILITAS HIJAU' || m.category === 'DASAR MOBILITAS' || m.category === 'LAYANAN MEDAN') : modules) : <p className={card}>Materi sedang disiapkan. Silakan kembali lagi.</p>}</>}
        {view === 'rute' && <>
          <div className="mb-6 rounded-xl border border-[#e9d7a2] bg-[#fff8e3] p-4 text-sm leading-6 text-[#735b20]"><strong>Transparansi data:</strong> Belum mencakup seluruh angkutan umum Sumatera Utara. Sumber sekunder mencatat peralihan Trans Metro Deli ke Bus Listrik Medan pada 2024. Situs operator belum dapat diverifikasi saat pengumpulan. Rencana BRT dan arsip bukan jaminan layanan aktif. Peta di bawah bukan navigasi.</div>
          <div className="mb-6 flex flex-wrap gap-3"><input aria-label="Cari lokasi, halte, atau koridor" value={query} onChange={e => setQuery(e.target.value)} placeholder="Cari lokasi, halte, atau koridor..." className={`${field} mt-0 flex-1 basis-64`} /><select aria-label="Status data transportasi" value={status} onChange={e => setStatus(e.target.value)} className={`${field} mt-0 w-auto`}>{['Referensi sekunder', 'Rencana BRT', 'Arsip layanan', 'Semua'].map(s => <option key={s}>{s}</option>)}</select></div>
          <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Jenis data rute">{['Koridor', 'Direktori Halte'].map(t => <button role="tab" aria-selected={routeTab === t} onClick={() => setRouteTab(t)} className={routeTab === t ? primary : secondary} key={t}>{t} · {t === 'Koridor' ? filteredRoutes.length : filteredStops.length}</button>)}</div>
          {routeTab === 'Koridor' ? <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]"><div className="max-h-[700px] space-y-3 overflow-y-auto pr-1">{filteredRoutes.map(r => <button key={r.id} onClick={() => setRouteId(r.id)} aria-pressed={routeId === r.id} className={`${card} w-full text-left focus-visible:ring-2 focus-visible:ring-emerald-600 ${routeId === r.id ? 'border-[#176b4d] ring-1 ring-[#176b4d]' : ''}`}><span className="flex items-center justify-between gap-3 text-xs font-semibold text-[#176b4d]"><span className="flex items-center gap-2"><Icon name="bus" />{r.code}</span><span>{r.status}</span></span><h2 className="mt-3 text-lg font-semibold">{r.title}</h2><p className="mt-2 text-sm text-slate-600">{r.service}</p><p className="mt-2 text-xs text-slate-600">{r.minutes ? `${r.minutes} menit / putaran (referensi)` : 'Durasi belum diverifikasi'}</p></button>)}{!filteredRoutes.length && <p className={card}>Tidak ada rute yang cocok. Coba kata kunci atau status lain.</p>}</div>
            <div className="min-w-0 overflow-hidden rounded-2xl border border-[#dbe4d4] bg-white">{selectedRoute ? <><div className="relative h-[340px] bg-[#e5ecdc]"><svg viewBox="0 0 700 340" className="h-full w-full" role="img" aria-label={`Skema ilustratif ${selectedRoute.title}, bukan koordinat geografis`}><defs><pattern id="blocks" width="110" height="85" patternUnits="userSpaceOnUse" patternTransform="rotate(-16)"><rect x="8" y="8" width="92" height="67" rx="9" fill="#d5dfcd" /><path d="M0 0h110v85" fill="none" stroke="#fffdf3" strokeWidth="14" /></pattern></defs><rect width="700" height="340" fill="url(#blocks)" /><path d="M460-10q-100 110-30 180t-15 230" fill="none" stroke="#b5d9d0" strokeWidth="24" /><path d="M-10 300 710 50M80-10l250 400" stroke="#fffdf6" strokeWidth="21" /><path d={['M80 260 200 220 330 195 475 145 580 106', 'M470 300 410 250 330 195 475 145 580 106', 'M210 40 250 105 330 195 475 145 580 106'][Math.max(0, routes.indexOf(selectedRoute)) % 3]} fill="none" stroke={selectedRoute.status === 'Rencana BRT' ? '#a47b20' : '#176b4d'} strokeWidth="7" strokeDasharray={selectedRoute.status === 'Rencana BRT' ? '12 9' : undefined} strokeLinejoin="round" />{[[330, 195], [475, 145], [580, 106]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="9" fill="white" stroke="#176b4d" strokeWidth="4" />)}<text x="275" y="155" fill="#315c42" fontSize="18" fontWeight="700">MEDAN</text></svg><span className="absolute bottom-4 left-4 rounded-lg bg-white px-3 py-2 text-xs text-slate-600">Skema ilustratif · Posisi halte tidak geografis</span></div><div className="p-6"><span className="rounded-full bg-[#edf2e5] px-3 py-1 text-xs font-semibold">{selectedRoute.code} · {selectedRoute.status}</span><h2 className="mt-4 text-2xl font-semibold">{selectedRoute.title}</h2><p className="mt-3 text-sm leading-6 text-slate-600">{selectedRoute.start} → {selectedRoute.end}</p><p className="mt-3 text-sm leading-6 text-slate-600">{selectedRoute.note}</p><button className={`${primary} mt-5`} onClick={() => setModal('route')}>Lihat Detail Rute<Icon name="arrow" /></button></div></> : <p className="p-6 text-sm">Belum ada rute. Data yang telah diverifikasi dapat ditambahkan melalui CMS.</p>}</div>
          </div> : <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{filteredStops.map(s => <article key={s.id} className={card}><div className="flex items-start gap-3"><span className="rounded-xl bg-[#edf3e5] p-3 text-[#176b4d]"><Icon name="pin" /></span><div><p className="text-xs font-semibold text-[#176b4d]">{s.code || 'TITIK REFERENSI'}</p><h2 className="mt-1 font-semibold">{s.title}</h2></div></div><p className="mt-4 text-xs font-semibold text-[#795f1e]">{s.status}</p><p className="mt-2 text-sm leading-6 text-slate-600">{s.note}</p><a className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#176b4d] underline" href={s.sourceURL} target="_blank" rel="noreferrer">Lihat sumber<Icon name="arrow" /></a></article>)}{!filteredStops.length && <p className={card}>Belum ada halte yang cocok dengan pencarianmu.</p>}</div>}
          <p className="mt-6 text-sm leading-6 text-slate-600">Tersimpan: {routes.length} entri koridor dan {stops.length} entri titik (termasuk rencana, bukan jumlah halte aktif). Perbedaan status dapat menghasilkan nama lokasi yang sama. Sumber dan waktu akses tersedia pada detail.</p>
        </>}
        {view === 'tantangan' && <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><div role="tablist" aria-label="Periode tantangan" className="flex flex-wrap gap-2">{['Semua', 'Harian', 'Mingguan', 'Bulanan'].map(p => <button role="tab" aria-selected={period === p} key={p} className={period === p ? primary : secondary} onClick={() => setPeriod(p)}>{p}</button>)}</div><Link href="/pencapaian" className={`${button} text-[#176b4d]`} onClick={(e) => navigateView('/pencapaian', e)}><Icon name="award" />{points} Poin Hijau<Icon name="arrow" /></Link></div>
          <p className="mb-6 rounded-xl bg-[#eaf0e2] p-4 text-sm leading-6 text-slate-600">Setiap tantangan memiliki cara penyelesaian yang berbeda: verifikasi QR untuk perjalanan, kuis untuk pengetahuan rute, atau dokumentasi dan refleksi untuk aksi kebiasaan. Poin perjalanan yang membutuhkan bukti diberikan setelah admin menyetujui pengajuan.</p>
          <div className="grid gap-5 md:grid-cols-2">{challenges.filter(c => period === 'Semua' || c.period === period).map((c, i) => {
            const state = challengeState(String(c.id)), today = state.journeys.some(e => e.day === todayJakarta())
            const challengeSlug = String(c.slug || '')
            const methodLabel = challengeSlug === 'naik-bus-kota-sekali-hari-ini' ? 'QR halte + foto' : challengeSlug === 'cek-rute-arah-halte' ? 'Kuis interaktif' : challengeSlug === 'bagikan-info-halte' ? 'Refleksi + foto' : 'Foto dokumentasi'
            return <article className={card} key={c.id}><div className="mb-5 flex items-center justify-between"><span className="rounded-xl bg-[#eaf2df] p-4 text-[#176b4d]"><Icon name={i % 2 ? 'bus' : 'leaf'} large /></span><span className="rounded-full bg-[#fbf0cb] px-3 py-2 text-xs font-semibold text-[#725719]">+{state.enroll?.points ?? c.points} poin</span></div><div className="flex flex-wrap items-center gap-2"><p className="text-xs font-semibold tracking-widest text-[#176b4d]">{c.period}</p><span className="rounded-full bg-[#f0f4ec] px-3 py-1 text-xs font-medium text-[#315c42]">{methodLabel}</span></div><h2 className="mt-3 text-2xl font-semibold">{c.title}</h2><p className="mt-3 text-sm leading-7 text-slate-600">{c.summary}</p><p className="mb-3 mt-5 flex justify-between text-sm"><span>Progres tantangan</span><strong>{state.journeys.length}/{state.target}</strong></p><Progress value={state.journeys.length / state.target * 100} label={`Progres ${c.title}`} /><p className="mt-4 text-xs text-slate-600">Lencana: {state.enroll?.badge ?? c.badge}</p><button
                disabled={busy || state.completed || today}
                className={`${state.completed ? secondary : primary} mt-5 w-full`}
                onClick={async () => {
                  if (requireLogin()) return

                  if (!state.enroll) {
                    if (blockAdminAction()) return
                    if (await mutate({ action: 'enroll', id: c.id })) {
                      setToast('Tantangan berhasil diikuti! Sekarang kamu bisa mengirim bukti perjalanan.')
                    }
                    return
                  }

                  const slug = String(c.slug || '')
                  if (slug === 'cek-rute-arah-halte') {
                    setChallengeQuizAnswer(null)
                    setChallengeQuizChecked(false)
                    if (blockAdminAction()) return
                    setQuizChallenge({ id: String(c.id), title: c.title })
                  } else {
                    const method = slug === 'naik-bus-kota-sekali-hari-ini' ? 'qr' : slug === 'bagikan-info-halte' ? 'reflection' : 'photo'
                    if (blockAdminAction()) return
                    setProofChallenge({ id: String(c.id), title: c.title, method })
                  }
                }}
              >
                {state.completed
                  ? 'Selesai · Hadiah Diperoleh'
                  : today
                    ? 'Hari Ini Sudah Dicatat'
                    : state.enroll
                      ? 'Kirim Bukti Perjalanan'
                      : 'Ikuti Tantangan'}
                <Icon name={state.completed ? 'check' : 'arrow'} />
              </button></article>
          })}</div>{!challenges.length && <p className={card}>Tantangan sedang disiapkan.</p>}
        </>}
        {view === 'profil' && (!sessionReady ? <p className={card}>Memuat akunmu…</p> : !session.user ? <div className={`${card} py-14 text-center`}><span className="mb-4 inline-flex rounded-full bg-[#e9f0df] p-5 text-[#176b4d]"><Icon name="user" large /></span><h2 className="text-2xl font-semibold">Profil MoveMedan</h2><p className="mx-auto my-5 max-w-md text-sm leading-7 text-slate-600">Masuk untuk melihat informasi akun, memperbarui nama, dan mengelola kata sandimu.</p><button className={primary} onClick={() => setModal('login')}>Masuk ke Akun<Icon name="arrow" /></button></div> : <div className="grid gap-6 lg:grid-cols-[.9fr_1.1fr]">
          <div className="space-y-6"><section className="rounded-2xl bg-[#e8f0df] p-7"><div className="flex items-center gap-4"><span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#d4e2c3] text-2xl font-bold text-[#176b4d]">{(session.user.name || 'M').trim().charAt(0).toUpperCase()}</span><div className="min-w-0"><h2 className="break-words text-2xl font-semibold">{session.user.name}</h2><p className="mt-1 text-sm text-slate-600">{level}</p></div></div><div className="mt-7 grid grid-cols-2 gap-3"><div className="rounded-xl bg-white/80 p-4"><p className="text-2xl font-semibold">{points}</p><p className="mt-1 text-xs text-slate-600">Poin Hijau</p></div><div className="rounded-xl bg-white/80 p-4"><p className="text-2xl font-semibold">{badges.length}</p><p className="mt-1 text-xs text-slate-600">Lencana diperoleh</p></div></div><div className="mt-5 space-y-2 text-sm"><p className="text-slate-600">Email</p><p className="break-all font-medium">{profileDetails?.email || 'Memuat email…'}</p><p className="pt-2 text-slate-600">Bergabung</p><p className="font-medium">{profileDetails?.createdAt ? new Date(profileDetails.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'}</p></div></section><div className={card}><h2 className="text-lg font-semibold">Aktivitas MoveMedan</h2><div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-xl bg-[#f3f7ef] p-4"><p className="text-xl font-semibold">{lessonEvents.length}</p><p className="text-xs text-slate-600">Materi selesai</p></div><div className="rounded-xl bg-[#f3f7ef] p-4"><p className="text-xl font-semibold">{completedChallenges.length}</p><p className="text-xs text-slate-600">Tantangan selesai</p></div></div><div className="mt-5 flex flex-wrap gap-3"><Link href="/pencapaian" className={secondary} onClick={(e) => navigateView('/pencapaian', e)}>Lihat Pencapaian<Icon name="arrow" /></Link><Link href="/tantangan" className={secondary} onClick={(e) => navigateView('/tantangan', e)}>Tantangan<Icon name="arrow" /></Link></div></div></div>
          <div className="space-y-6"><section className={card}><h2 className="text-xl font-semibold">Informasi Profil</h2><p className="mt-2 text-sm leading-6 text-slate-600">Perbarui nama yang ditampilkan di akun MoveMedan. Email akun tidak dapat diubah dari halaman ini.</p><form onSubmit={saveProfileName} className="mt-5 space-y-4"><label className="block text-sm font-medium">Nama lengkap<input className={field} value={profileName} onChange={e => setProfileName(e.target.value)} minLength={2} maxLength={80} required /></label><label className="block text-sm font-medium">Email<input className={`${field} bg-slate-50 text-slate-500`} value={profileDetails?.email || ''} readOnly /></label><button className={primary} disabled={profileSaving || profileLoading}>{profileSaving ? 'Menyimpan…' : 'Simpan Perubahan'}</button></form></section><section className={card}><h2 className="text-xl font-semibold">Keamanan Akun</h2><p className="mt-2 text-sm leading-6 text-slate-600">Gunakan kata sandi minimal 8 karakter. Kamu akan diminta masuk kembali setelah kata sandi berhasil diubah.</p><form onSubmit={changePassword} className="mt-5 space-y-4"><label className="block text-sm font-medium">Kata sandi saat ini<input className={field} type="password" autoComplete="current-password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required /></label><label className="block text-sm font-medium">Kata sandi baru<input className={field} type="password" autoComplete="new-password" value={newPassword} onChange={e => setNewPassword(e.target.value)} minLength={8} maxLength={128} required /></label><label className="block text-sm font-medium">Konfirmasi kata sandi baru<input className={field} type="password" autoComplete="new-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} minLength={8} maxLength={128} required /></label><button className={secondary} disabled={profileSaving}>{profileSaving ? 'Memproses…' : 'Perbarui Kata Sandi'}</button></form></section></div>
          {profileLoading && <p className="text-sm text-slate-500 lg:col-span-2">Memuat detail profil…</p>}{profileError && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800 lg:col-span-2">{profileError}</p>}{profileMessage && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800 lg:col-span-2">{profileMessage}</p>}
        </div>)}
        {view === 'pencapaian' && (!sessionReady ? <p className={card}>Memuat akunmu…</p> : !session.user ? <div className={`${card} py-14 text-center`}><span className="mb-4 inline-flex rounded-full bg-[#e9f0df] p-5 text-[#176b4d]"><Icon name="user" large /></span><h2 className="text-2xl font-semibold">Pencapaianmu dimulai dari sini</h2><p className="mx-auto my-5 max-w-md text-sm leading-7 text-slate-600">Masuk atau daftar untuk menyimpan progres pembelajaran, mengikuti tantangan, dan mengumpulkan penghargaan di berbagai perangkat.</p><button className={primary} onClick={() => setModal('login')}>Masuk ke Akun<Icon name="arrow" /></button></div> : <>
          <div className="mb-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[[`${points}`, 'Poin Hijau', 'award'], [`${learningPercent}%`, 'Materi selesai', 'book'], [`${completedChallenges.length}`, 'Tantangan selesai', 'leaf'], [`${streak} hari`, 'Streak belajar', 'check']].map(([value, label, icon]) => <div className={card} key={label}><span className="text-[#176b4d]"><Icon name={icon as IconName} large /></span><p className="mt-4 text-3xl font-semibold">{value}</p><p className="mt-2 text-sm text-slate-600">{label}</p></div>)}</div>
          <section className={`${card} mb-6`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-xs font-bold tracking-widest text-[#176b4d]">EVALUASI PEMBELAJARAN</p><h2 className="mt-2 text-xl font-semibold">Ringkasan perkembanganmu</h2><p className="mt-2 text-sm leading-6 text-slate-600">Evaluasi ini menggunakan materi yang telah diselesaikan dan aktivitas belajar yang tercatat di akunmu.</p></div>
              <span className="rounded-full bg-[#edf3e7] px-3 py-2 text-xs font-semibold text-[#456241]">{completedModuleCount} dari {modules.length} materi</span>
            </div>
            <div className="mt-5"><div className="mb-2 flex justify-between text-sm"><span className="font-semibold">Penyelesaian materi</span><span>{learningPercent}%</span></div><Progress value={learningPercent} label="Persentase penyelesaian materi" /></div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl bg-[#f5f8f5] p-4"><h3 className="font-semibold">Materi yang sudah dikuasai</h3><p className="mt-2 text-sm leading-6 text-slate-600">{completedModuleCount ? `${completedModuleCount} materi sudah tercatat selesai. Kamu dapat mengulang materi kapan saja untuk menyegarkan pemahaman.` : 'Belum ada materi yang tercatat selesai. Mulai dari materi dasar untuk membangun pemahaman.'}</p></div>
              <div className="rounded-xl bg-[#f5f8f5] p-4"><h3 className="font-semibold">Rekomendasi belajar berikutnya</h3>{recommendedModules.length ? <ul className="mt-2 space-y-2">{recommendedModules.slice(0, 3).map(m => <li key={m.id} className="flex items-start justify-between gap-3 text-sm"><span>{m.title}</span><button className="font-semibold text-[#176b4d] underline" onClick={() => openLesson(m)}>Pelajari</button></li>)}</ul> : <p className="mt-2 text-sm leading-6 text-slate-600">Semua materi sudah diselesaikan. Coba ulangi simulasi atau tantangan untuk mempertahankan pemahaman.</p>}</div>
            </div>
            <p className="mt-4 text-xs leading-5 text-slate-500">Catatan: sistem saat ini belum menyimpan skor per jawaban atau analisis kesalahan kuis. Karena itu, rekomendasi mengacu pada materi yang belum selesai, bukan diagnosis kemampuan akademik.</p>
          </section>
          <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]"><div className="rounded-2xl bg-[#e8f0df] p-7"><div className="flex items-center gap-4"><span className="rounded-full bg-[#d4e2c3] p-4"><Icon name="user" large /></span><div><h2 className="text-2xl font-semibold">{session.user.name}</h2><p className="mt-1 text-sm text-slate-600">{level}</p></div></div><h3 className="mb-3 mt-7 font-semibold">{points >= 500 ? 'Level tertinggi tercapai!' : `Menuju ${points < 150 ? 'Penjelajah Hijau' : 'Pahlawan Hijau'}`}</h3><Progress value={points / nextLevel * 100} label="Progres level pengguna" /><p className="mt-3 text-sm text-slate-600">{points} / {nextLevel} poin · Hadiah edukatif, tidak dapat diuangkan</p><div className="mt-4 rounded-xl border border-[#d8e3cf] bg-white/70 p-4"><p className="text-xs font-bold tracking-widest text-[#176b4d]">JALUR LEVEL</p><div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs"><div className={`rounded-lg p-2 ${points < 150 ? 'bg-[#dcebd5] font-bold' : 'bg-[#f1f4ed]'}`}>Pemula<br/>0 poin</div><div className={`rounded-lg p-2 ${points >= 150 && points < 500 ? 'bg-[#dcebd5] font-bold' : 'bg-[#f1f4ed]'}`}>Penjelajah<br/>150 poin</div><div className={`rounded-lg p-2 ${points >= 500 ? 'bg-[#dcebd5] font-bold' : 'bg-[#f1f4ed]'}`}>Pahlawan<br/>500 poin</div></div></div><h3 className="mb-4 mt-8 text-lg font-semibold">Koleksi lencanamu</h3><div className="grid grid-cols-2 gap-3">{[...new Set([...modules.map(m => m.badge), ...challenges.map(c => c.badge)])].map(b => <div className={`rounded-xl border p-4 ${badges.includes(b) ? 'border-[#d8c679] bg-[#fff3c8]' : 'border-[#d8e2cf] bg-[#f6f9f2] text-slate-600'}`} key={b}><Icon name="award" /><p className="mt-3 text-sm font-semibold">{b}</p><p className="mt-1 text-xs">{badges.includes(b) ? 'Berhasil diperoleh' : 'Belum terbuka'}</p></div>)}</div></div>
            <aside className={card}><h2 className="text-xl font-semibold">Riwayat pencapaian</h2><p className="mt-2 text-sm text-slate-600">Materi dan tantangan yang telah diselesaikan.</p>{earned.length ? earned.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(e => <div className="flex items-start gap-3 border-b border-[#e5ebdf] py-5" key={e.id}><span className="rounded-full bg-[#edf3e4] p-2 text-[#176b4d]"><Icon name="check" /></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{e.label}</p><p className="mt-1 text-xs text-slate-600">{new Date(e.type === 'enroll' ? challengeState(relationId(e.challenge)).journeys[0]?.createdAt ?? e.createdAt : e.createdAt).toLocaleDateString('id-ID')} · +{e.points} poin</p></div></div>) : <p className="py-8 text-sm leading-6 text-slate-600">Belum ada pencapaian. Selesaikan kuis pertamamu untuk mendapatkan 25 poin.</p>}<Link href="/belajar" className={`${primary} mt-6 w-full`} onClick={(e) => navigateView('/belajar', e)}>Lanjutkan Belajar<Icon name="arrow" /></Link></aside></div>
        </>)}
        {view === 'kalkulator' && <CarbonCalculator calculation={calculation} setCalculation={setCalculation} />}
        {view === 'panduan' && <><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">{['Cari rute dan halte', 'Tunggu di halte resmi', 'Cek arah, lalu naik', 'Lakukan pembayaran', 'Turun di halte tujuan'].map((s, i) => <article className={card} key={s}><span className="text-3xl font-semibold text-[#176b4d]">0{i + 1}</span><h2 className="mt-5 text-lg font-semibold">{s}</h2><p className="mt-3 text-sm leading-7 text-slate-600">{['Verifikasi rute dan halte melalui operator. Rencanakan akses berjalan kaki yang aman.', 'Antre tertib dan berdiri di tempat aman, jauh dari tepi jalan.', 'Pastikan arah tujuan, lalu dahulukan penumpang yang turun.', 'Siapkan metode pembayaran yang diterima. Ikuti petunjuk petugas.', 'Pantau tujuan dan periksa barang bawaan sebelum turun.'][i]}</p></article>)}</div><div className="mt-10 grid gap-7 md:grid-cols-[1.5fr_1fr]"><div><h2 className="mb-4 text-2xl font-semibold">Sering ditanyakan</h2>{['Berapa tarif bus saat ini?', 'Apa yang perlu disiapkan?', 'Bagaimana jika salah rute?'].map((q, i) => <div key={q} className="border-b border-[#dce5d4]"><button aria-expanded={faq === i} onClick={() => setFaq(faq === i ? null : i)} className="flex min-h-16 w-full items-center justify-between gap-3 text-left text-sm font-semibold">{q}<span>{faq === i ? '−' : '+'}</span></button>{faq === i && <p className="pb-5 text-sm leading-7 text-slate-600">{['Tarif dan ketentuan dapat berubah. Periksa kanal operator Bus Listrik Medan atau tanyakan petugas sebelum berangkat.', 'Ponsel terisi, alat pembayaran yang diterima operator, air minum, serta waktu tambahan untuk menunggu bus.', 'Tetap tenang. Tanyakan kepada petugas, lalu turun hanya di halte resmi yang aman.'][i]}</p>}</div>)}</div><aside className="rounded-2xl bg-[#e8f0df] p-7"><Icon name="book" large /><h2 className="mt-4 text-xl font-semibold">Siap untuk kuis pertamamu?</h2><p className="mt-3 text-sm leading-7 text-slate-600">Materi panduan yang lengkap dan Poin Hijau menantimu di Pusat Belajar.</p><Link href="/belajar" className={`${primary} mt-5`} onClick={(e) => navigateView('/belajar', e)}>Buka Pusat Belajar<Icon name="arrow" /></Link></aside></div></>}
        {error && !modal && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
      </section>}
    </main>
    <footer className="border-t border-[#dfe7d8] bg-[#eef3e8]"><div className="mx-auto grid max-w-[1320px] gap-8 px-6 py-11 md:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:px-10"><div><Link href="/" className="flex min-h-11 items-center gap-2 text-xl font-extrabold" onClick={(e) => navigateView('/', e)}><Icon name="bus" />MoveMedan.</Link><p className="mt-3 text-sm leading-7 text-slate-600">Move Smarter, Make Medan Greener.<br />Bergerak bersama, untuk kota kita.</p></div><div><h2 className="mb-3 text-sm font-semibold">Jelajahi</h2>{[['/belajar', 'Pusat Belajar'], ['/rute', 'Rute & Halte'], ['/panduan', 'Panduan Perjalanan'], ['/edukasi', 'Edukasi Lingkungan']].map(([url, label]) => <Link className="flex min-h-11 items-center text-sm text-slate-600" href={url} key={url} onClick={(e) => navigateView(url, e)}>{label}</Link>)}</div><div><h2 className="mb-3 text-sm font-semibold">Langkah Hijau</h2>{[['/tantangan', 'Tantangan Mobilitas'], ['/pencapaian', 'Pencapaian Saya'], ['/kalkulator', 'Kalkulator Karbon']].map(([url, label]) => <Link className="flex min-h-11 items-center text-sm text-slate-600" href={url} key={url} onClick={(e) => navigateView(url, e)}>{label}</Link>)}</div><div><h2 className="mb-3 text-sm font-semibold">Tentang MoveMedan</h2><p className="text-sm leading-7 text-slate-600">Platform edukasi untuk masyarakat Kota Medan, Sumatera Utara.</p><button onClick={() => showInfo('MoveMedan adalah proyek edukasi independen. Kontak contoh: halo@movemedan.example. Belum ada akun media sosial resmi yang terhubung.')} className={`${button} mt-2 px-0 text-[#176b4d]`}>Kontak & informasi<Icon name="arrow" /></button></div></div><p className="border-t border-[#dfe7d8] px-6 py-5 text-center text-xs leading-6 text-slate-600">MoveMedan · Proyek edukasi independen. Tidak berafiliasi dengan operator. Data transportasi belum lengkap dan bukan informasi operasional langsung.</p></footer>
    {quizChallenge && (
      <Modal title={quizChallenge.title} close={() => setQuizChallenge(null)}>
        <p className="text-sm leading-7 text-slate-600">Pilih arah koridor yang tepat untuk perjalanan dari Terminal Amplas menuju Lapangan Merdeka.</p>
        <div className="mt-5 space-y-3">
          {[ 'K1 arah Terminal Pinang Baris', 'K1 arah Pasar Belawan', 'K2 arah J City' ].map((option, index) => (
            <button key={option} type="button" onClick={() => { setChallengeQuizAnswer(index); setChallengeQuizChecked(false) }} className={`w-full rounded-xl border p-4 text-left text-sm ${challengeQuizAnswer === index ? 'border-[#176b4d] bg-[#eaf2df] font-semibold' : 'border-[#d9e3d4] bg-white'}`}>{option}</button>
          ))}
        </div>
        {challengeQuizChecked && <p className="mt-4 rounded-xl bg-[#eaf2df] p-4 text-sm text-[#176b4d]">Jawaban benar. Tantangan berhasil diselesaikan dan progresmu diperbarui.</p>}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button className={secondary} onClick={() => setQuizChallenge(null)}>Tutup</button>
          <button className={primary} disabled={challengeQuizAnswer === null || busy || challengeQuizChecked} onClick={async () => {
            if (challengeQuizAnswer !== 0) { setChallengeQuizChecked(false); setToast('Belum tepat. Periksa kembali arah koridor K1.'); return }
            if (blockAdminAction()) return
            const ok = await mutate({ action: 'journey', id: quizChallenge.id })
            if (ok) { setChallengeQuizChecked(true); setToast('Jawaban benar! Tantangan berhasil diselesaikan.') }
          }}>Periksa Jawaban</button>
        </div>
      </Modal>
    )}
    {proofChallenge && (
      <ChallengeProofForm
        challengeId={proofChallenge.id}
        challengeTitle={proofChallenge.title}
        method={proofChallenge.method}
        onClose={() => setProofChallenge(null)}
        onSubmitted={() => {
          setProofChallenge(null)
          void refreshSession()
          setToast('Bukti perjalanan berhasil dikirim! Tunggu admin memeriksa pengajuanmu.')
        }}
      />
    )}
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
                headers: { 'Content-Type': 'application/json', 'x-movemedan': '1' },
                body: JSON.stringify(isSignup ? { action: 'signup', name: nameVal, email: emailVal, password: passwordVal } : { action: 'login', email: emailVal, password: passwordVal, loginAs }),
              })
              const result = await response.json().catch(() => ({}))
              if (!response.ok) {
                if (response.status === 403 && emailVal) setPendingVerifyEmail(emailVal)
                setError(result.error || 'Permintaan autentikasi gagal.')
                return
              }
              if (isSignup && result.needsVerification) {
                setModal(null)
                setToast(result.message || 'Akun berhasil dibuat! Cek kotak masuk email kamu untuk tautan verifikasi sebelum masuk.')
                return
              }

              // Arahkan admin ke dashboard setelah login berhasil.
              if (!isSignup && result.redirectTo === '/admin') {
                window.location.assign('/admin')
                return
              }

              await refreshSession()
              setModal(lesson ? 'lesson' : null)
              setToast(isSignup ? 'Akun berhasil dibuat. Selamat datang di MoveMedan!' : 'Selamat datang kembali! Progresmu siap dilanjutkan.')
            } catch {
              setError('Koneksi terputus saat memproses autentikasi.')
            } finally {
              setBusy(false)
            }
          }}
        >
          {modal === 'login' && (
            <div>
              <span className="block text-sm font-semibold">Masuk sebagai</span>
              <div role="radiogroup" aria-label="Pilih peran masuk" className="mt-2 grid grid-cols-2 gap-2 rounded-xl border border-[#d5dfcf] bg-white p-1.5">
                <button
                  type="button"
                  role="radio"
                  aria-checked={loginAs === 'user'}
                  onClick={() => { setLoginAs('user'); setError('') }}
                  className={`min-h-10 rounded-lg px-3 text-sm font-semibold transition ${loginAs === 'user' ? 'bg-[#176b4d] text-white shadow-sm' : 'text-slate-600 hover:bg-[#edf4e9]'}`}
                >
                  Pengguna
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={loginAs === 'admin'}
                  onClick={() => { setLoginAs('admin'); setError('') }}
                  className={`min-h-10 rounded-lg px-3 text-sm font-semibold transition ${loginAs === 'admin' ? 'bg-[#173f30] text-white shadow-sm' : 'text-slate-600 hover:bg-[#edf4e9]'}`}
                >
                  Admin
                </button>
              </div>
              {loginAs === 'admin' && (
                <p className="mt-2 text-xs text-slate-600">
                  Khusus akun pengelola MoveMedan yang terdaftar di sistem.
                </p>
              )}
            </div>
          )}
          {modal === 'signup' && (
            <label className="block text-sm font-semibold">
              Nama lengkap
              <input name="name" maxLength={80} autoComplete="name" required className={field} placeholder="Nama lengkapmu" />
            </label>
          )}
          <label className="block text-sm font-semibold">
            Alamat email
            <input name="email" type="email" maxLength={160} autoComplete="email" required className={field} placeholder="nama@email.com" />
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
                className={field + ' mt-0 pr-24'}
                placeholder="Minimal 8 karakter"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-1/2 min-h-11 -translate-y-1/2 px-2 text-xs font-semibold text-[#176b4d]"
              >
                {showPassword ? 'Sembunyikan' : 'Tampilkan'}
              </button>
            </div>
          </label>
          {error && (
            <div role="alert" className="space-y-2 rounded-xl bg-red-50 p-4 text-sm text-red-800">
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
                        headers: { 'Content-Type': 'application/json', 'x-movemedan': '1' },
                        body: JSON.stringify({ action: 'resend-verification', email: pendingVerifyEmail }),
                      })
                      const data = await res.json().catch(() => ({}))
                      if (!res.ok) {
                        setError(data.error || 'Gagal mengirim ulang email verifikasi.')
                      } else {
                        setPendingVerifyEmail('')
                        setError('')
                        setToast(data.message || 'Jika email terdaftar dan belum terverifikasi, tautan verifikasi baru telah dikirim.')
                      }
                    } catch {
                      setError('Koneksi terputus saat mengirim ulang email verifikasi.')
                    } finally {
                      setResendingVerify(false)
                    }
                  }}
                  className="inline-flex items-center rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-900 hover:bg-red-100 disabled:opacity-60"
                >
                  {resendingVerify ? 'Mengirim ulang?' : 'Kirim Ulang Email Verifikasi'}
                </button>
              )}
            </div>
          )}
          <button disabled={busy} className={primary + ' w-full'}>
            {busy ? 'Memproses?' : modal === 'signup' ? 'Buat Akun' : 'Masuk'}
            <Icon name="arrow" />
          </button>
          <button
            type="button"
            className={button + ' w-full text-[#176b4d]'}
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
    {modal === 'lesson' && lesson && (() => {
      const activities: Record<string, { title: string; prompt: string; options: string[]; correct: number; feedback: string[]; takeaway: string }> = {
        'mengenal-transportasi-umum-di-medan': {
          title: 'Rancang perjalanan ke kampus',
          prompt: 'Kamu tinggal cukup jauh dari kampus. Apa yang sebaiknya kamu periksa sebelum menentukan moda perjalanan?',
          options: ['Hanya warna dan jenis kendaraan', 'Akses ke halte, waktu tunggu, dan total waktu perjalanan', 'Jumlah kendaraan yang lewat tanpa melihat tujuan'],
          correct: 1,
          feedback: ['Penampilan kendaraan tidak menunjukkan apakah perjalanan cocok untuk tujuanmu.', 'Tepat! Perjalanan perlu dilihat secara utuh, termasuk akses awal, waktu tunggu, perpindahan, dan perjalanan akhir.', 'Jumlah kendaraan saja tidak menjelaskan apakah rutenya sesuai dengan tujuanmu.'],
          takeaway: 'Rencanakan perjalanan dari titik asal sampai tujuan, bukan hanya memilih kendaraan.'
        },
        'pengenalan-trans-metro-deli': {
          title: 'Pilih titik perpindahan',
          prompt: 'Kamu sedang mempelajari koneksi koridor K3 dan K5. Titik perpindahan yang disebut dalam materi adalah…',
          options: ['Lapangan Merdeka', 'Terminal Ikan Paus', 'Plaza Medan Fair'],
          correct: 0,
          feedback: ['Benar! Materi menyebut Lapangan Merdeka sebagai titik perpindahan K3 dan K5.', 'Titik ini tidak disebut sebagai simpul perpindahan K3 dan K5 dalam materi.', 'Titik ini tidak disebut sebagai simpul perpindahan K3 dan K5 dalam materi.'],
          takeaway: 'Saat berpindah koridor, pastikan titik transit dan arah perjalanan berikutnya.'
        },
        'mengenal-rute-dan-lokasi-halte': {
          title: 'Baca arah koridor',
          prompt: 'Kamu melihat bus berkode K1. Apa yang perlu kamu pastikan sebelum naik?',
          options: ['Kode K1 saja sudah cukup', 'Warna bus dan nomor pelat', 'Arah terminal tujuan dan posisi halte'],
          correct: 2,
          feedback: ['Kode yang sama dapat memiliki arah perjalanan berbeda.', 'Warna dan nomor pelat bukan penentu arah perjalanan.', 'Tepat! Cocokkan arah tujuan dan posisi halte sebelum naik.'],
          takeaway: 'Kode koridor dan arah tujuan harus diperiksa bersama-sama.'
        },
        'cara-menggunakan-trans-metro-deli': {
          title: 'Naik bus dengan aman',
          prompt: 'Bus sudah tiba di halte. Kapan waktu yang tepat untuk naik?',
          options: ['Saat bus masih bergerak', 'Setelah bus berhenti dan penumpang selesai turun', 'Sebelum pintu terbuka'],
          correct: 1,
          feedback: ['Jangan mendekati atau menaiki bus yang masih bergerak.', 'Benar! Tunggu bus berhenti, beri kesempatan penumpang turun, lalu naik dengan tertib.', 'Tunggu sampai bus berhenti dan pintu terbuka.'],
          takeaway: 'Keselamatan dan ketertiban menjadi bagian dari perjalanan yang baik.'
        },
        'panduan-perjalanan-pertama': {
          title: 'Susun perjalanan pertamamu',
          prompt: 'Kamu berangkat dari Terminal Amplas menuju Lapangan Merdeka. Berdasarkan materi, K1 yang harus dipilih adalah arah…',
          options: ['Terminal Pinang Baris', 'Pasar Belawan', 'J City'],
          correct: 0,
          feedback: ['Tepat! Materi menyebut K1 arah Terminal Pinang Baris untuk perjalanan dari Amplas ke Lapangan Merdeka.', 'Arah ini tidak sesuai dengan panduan perjalanan pada materi.', 'J City merupakan titik pada referensi koridor K2.'],
          takeaway: 'Periksa arah bus dan urutan halte sebelum memulai perjalanan.'
        },
        'etika-menggunakan-transportasi-umum': {
          title: 'Ambil keputusan di dalam bus',
          prompt: 'Kamu duduk di kursi prioritas. Seorang lansia naik dan membutuhkan tempat duduk. Apa yang kamu lakukan?',
          options: ['Tetap duduk dan berpura-pura tidak melihat', 'Menawarkan kursi kepada penumpang tersebut', 'Meminta penumpang lain saja yang berdiri'],
          correct: 1,
          feedback: ['Kursi prioritas disediakan bagi penumpang yang membutuhkan.', 'Tepat! Tawarkan kursi dengan ramah kepada penumpang yang membutuhkan.', 'Kita perlu mengambil tanggung jawab saat menggunakan kursi prioritas.'],
          takeaway: 'Transportasi umum adalah ruang bersama yang perlu dijaga dengan empati.'
        },
        'manfaat-transportasi-umum-bagi-lingkungan': {
          title: 'Pilih perjalanan lebih hijau',
          prompt: 'Kamu akan bepergian bersama banyak orang ke tujuan yang sama. Pilihan mana yang berpotensi mengurangi emisi per orang?',
          options: ['Semua orang menggunakan kendaraan pribadi masing-masing', 'Menggunakan transportasi umum bersama', 'Menambah perjalanan kendaraan tanpa penumpang'],
          correct: 1,
          feedback: ['Banyak kendaraan pribadi dapat meningkatkan kebutuhan ruang jalan dan emisi.', 'Benar! Emisi perjalanan dapat dibagi ke lebih banyak penumpang sehingga emisi per orang berpotensi lebih rendah.', 'Perjalanan tanpa penumpang tetap menggunakan energi dan menghasilkan emisi.'],
          takeaway: 'Berbagi perjalanan dapat membantu mengurangi emisi per penumpang.'
        },
      }
      const activity = activities[lesson.slug] ?? activities['mengenal-transportasi-umum-di-medan']
      const stepCount = lesson.steps?.length ?? 0
      const activityStep = stepCount
      const quizStep = stepCount + 1
      const done = lessonEvents.some(e => relationId(e.module) === String(lesson.id))
      const progress = Math.min(100, ((step + 1) / (stepCount + 2)) * 100)
      return <Modal title={lesson.title} close={() => { setModal(null); setLesson(null) }}>
        <p className="mb-4 text-xs font-semibold tracking-widest text-[#176b4d]">{lesson.category} · +{lesson.points} POIN</p>
        <Progress value={progress} label="Kemajuan materi interaktif" />
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500"><span>Belajar · Praktik · Kuis</span><span>{Math.min(step + 1, stepCount + 2)} / {stepCount + 2}</span></div>
        {step < stepCount ? <div className="mt-6">
          <span className="inline-flex rounded-xl bg-[#e8f0df] p-4 text-[#176b4d]"><Icon name="book" large /></span>
          <p className="mt-5 text-xs font-semibold text-slate-600">MATERI {step + 1} DARI {stepCount}</p>
          <h3 className="mt-3 text-xl font-semibold">{lesson.steps?.[step]?.title}</h3>
          <p className="mt-4 text-base leading-8 text-slate-600">{lesson.steps?.[step]?.body}</p>
          <div className="mt-7 flex justify-between gap-3"><button className={secondary} disabled={step === 0} onClick={() => setStep(step - 1)}>Sebelumnya</button><button className={primary} onClick={() => setStep(step + 1)}>{step + 1 === stepCount ? 'Coba Aktivitas' : 'Selanjutnya'}<Icon name="arrow" /></button></div>
        </div> : step === activityStep ? <div className="mt-6">
          <div className="inline-flex rounded-xl bg-[#e8f0df] p-4 text-[#176b4d]"><Icon name="leaf" large /></div>
          <p className="mt-5 text-xs font-bold tracking-widest text-[#176b4d]">MINI SIMULASI · AMBIL KEPUTUSAN</p>
          <h3 className="mt-2 text-xl font-semibold">{activity.title}</h3>
          <div className="my-5 rounded-2xl border border-[#dce6d5] bg-white p-4">
            <p className="mb-3 text-xs font-bold tracking-widest text-[#176b4d]">VISUALISASI PERJALANAN</p>
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1 rounded-xl bg-[#eaf2df] p-3 text-center"><span className="text-lg">⌂</span><p className="mt-1 text-xs font-semibold">Titik asal</p></div>
              <div className="h-1 flex-1 rounded-full bg-[#8ab79b]" />
              <div className="min-w-0 flex-1 rounded-xl bg-[#e7f0ec] p-3 text-center"><span className="text-lg">▣</span><p className="mt-1 text-xs font-semibold">Halte / transit</p></div>
              <div className="h-1 flex-1 rounded-full bg-[#8ab79b]" />
              <div className="min-w-0 flex-1 rounded-xl bg-[#f5efd9] p-3 text-center"><span className="text-lg">⌖</span><p className="mt-1 text-xs font-semibold">Tujuan</p></div>
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-500">Perjalanan terdiri dari akses awal, perjalanan utama, dan akses akhir. Periksa setiap tahap sebelum berangkat.</p>
          </div>
          {lesson.slug === 'manfaat-transportasi-umum-bagi-lingkungan' && <div className="mb-5 rounded-2xl bg-[#edf4e8] p-4">
            <p className="mb-3 text-xs font-bold tracking-widest text-[#176b4d]">PERBANDINGAN KONSEP MODA</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white p-3"><p className="text-sm font-semibold">Kendaraan pribadi</p><div className="my-3 flex gap-1"><span className="h-3 flex-1 rounded bg-[#c98a55]" /><span className="h-3 flex-1 rounded bg-[#c98a55]" /><span className="h-3 flex-1 rounded bg-[#c98a55]" /></div><p className="text-xs leading-5 text-slate-500">Perjalanan dapat membawa sedikit penumpang.</p></div>
              <div className="rounded-xl bg-white p-3"><p className="text-sm font-semibold">Transportasi umum</p><div className="my-3 flex gap-1"><span className="h-3 flex-1 rounded bg-[#368568]" /><span className="h-3 flex-1 rounded bg-[#368568]" /><span className="h-3 flex-1 rounded bg-[#368568]" /><span className="h-3 flex-1 rounded bg-[#368568]" /></div><p className="text-xs leading-5 text-slate-500">Emisi perjalanan dibagi ke banyak penumpang.</p></div>
            </div>
            <p className="mt-3 text-[11px] text-slate-500">Ilustrasi konsep, bukan pengukuran atau angka emisi aktual.</p>
          </div>}
          <p className="mt-4 text-base leading-7 text-slate-600">{activity.prompt}</p>
          <fieldset className="mt-5 space-y-3"><legend className="sr-only">Pilih keputusanmu</legend>{activity.options.map((option, i) => <label key={option} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm ${activityAnswer === i ? 'border-[#176b4d] bg-[#edf4e5]' : 'border-[#dae3d3] bg-white'}`}><input type="radio" name="lesson-activity" checked={activityAnswer === i} onChange={() => { setActivityAnswer(i); setActivityChecked(false) }} className="h-4 w-4 accent-[#176b4d]" />{option}</label>)}</fieldset>
          {activityChecked && activityAnswer !== null && <div role="status" className={`mt-5 rounded-xl p-4 text-sm leading-7 ${activityAnswer === activity.correct ? 'bg-[#e5f3e8] text-[#205c3b]' : 'bg-amber-50 text-amber-900'}`}><strong>{activityAnswer === activity.correct ? 'Pilihan tepat!' : 'Coba pahami alasannya.'}</strong><p className="mt-1">{activity.feedback[activityAnswer]}</p><p className="mt-2 font-semibold">Inti pembelajaran: {activity.takeaway}</p></div>}
          <div className="mt-7 flex flex-wrap justify-between gap-3"><button className={secondary} onClick={() => setStep(Math.max(0, step - 1))}>Kembali ke Materi</button>{!activityChecked ? <button className={primary} disabled={activityAnswer === null} onClick={() => setActivityChecked(true)}>Periksa Pilihan</button> : <button className={primary} onClick={() => { setStep(quizStep); setAnswer(null) }}>Lanjut ke Kuis<Icon name="arrow" /></button>}</div>
        </div> : <div className="mt-6">
          <p className="text-xs font-bold tracking-widest text-[#176b4d]">TAHAP TERAKHIR</p><h3 className="mt-2 text-xl font-semibold">Cek pemahamanmu</h3><p className="mt-4 text-base leading-7">{lesson.question}</p>
          <fieldset className="mt-5 space-y-3"><legend className="sr-only">Pilih satu jawaban</legend>{(lesson.options ?? []).map((o: { id?: string | number; label: string }, i: number) => <label key={o.id ?? i} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm ${answer === i ? 'border-[#176b4d] bg-[#edf4e5]' : 'border-[#dae3d3] bg-white'}`}><input type="radio" name="quiz" value={i} checked={answer === i} onChange={() => setAnswer(i)} className="h-4 w-4 accent-[#176b4d]" />{o.label}</label>)}</fieldset>
          {error && <p role="alert" className="mt-4 text-sm text-red-800">{error}</p>}
          <div className="mt-6 flex flex-wrap justify-between gap-3"><button className={secondary} onClick={() => setStep(activityStep)}>Kembali ke Aktivitas</button><button disabled={busy || answer === null || done || isAdmin} className={primary} onClick={async () => { if (requireLogin()) return; if (await mutate({ action: 'lesson', id: lesson.id, answer })) { setModal(null); setLesson(null); setToast(`Materi selesai! +${lesson.points} poin. Lencana ${lesson.badge} diperoleh.`) } }}>{done ? 'Poin Sudah Diterima' : busy ? 'Menyimpan…' : 'Kirim Jawaban & Raih Poin'}<Icon name="award" /></button></div>
        </div>}
      </Modal>
    })()}
    {modal === 'route' && selectedRoute && <Modal title={selectedRoute.title} close={() => setModal(null)}><p className="text-sm font-semibold text-[#176b4d]">{selectedRoute.code} · {selectedRoute.status}</p><p className="mt-4 text-sm leading-7 text-slate-600">{selectedRoute.note}</p><h3 className="mt-6 font-semibold">Informasi perjalanan</h3><p className="my-4 text-sm leading-7 text-slate-600">Titik awal: {selectedRoute.start}. Tujuan: {selectedRoute.end}. Daftar halte terperinci belum tersedia pada katalog rute ini.</p><p className="text-xs leading-6 text-slate-600">Sumber: {selectedRoute.source}<br />Diakses: {new Date(selectedRoute.checkedAt).toLocaleDateString('id-ID')}<br />Tidak ada pelacakan kedatangan bus langsung.</p><a href={selectedRoute.sourceURL} target="_blank" rel="noreferrer" className={`${primary} mt-5`}>Periksa Sumber<Icon name="arrow" /></a></Modal>}
    {modal === 'info' && <Modal title="Tentang MoveMedan" close={() => setModal(null)}><p className="text-base leading-8 text-slate-600">{info}</p></Modal>}
  </div>
}

function CarbonCalculator({
  calculation,
  setCalculation,
}: {
  calculation: { distance: number; frequency: number; mode: string }
  setCalculation: (v: { distance: number; frequency: number; mode: string }) => void
}) {
  const [occupancy, setOccupancy] = useState(1)

  // Faktor emisi kendaraan (kg CO2 per vehicle-km).
  // Referensi faktor kendaraan: World Bank, Indonesia Mass Transit Project.
  const factors: Record<string, number> = {
    'Sepeda Motor': 0.042,
    'Mobil Pribadi': 0.262,
    'Bus Diesel': 1.350,
    'BRT Listrik Medan': 1.026,
  }

  // Asumsi okupansi bus dari WRI EMISI: 70% x 73 kapasitas penumpang.
  const busOccupancy = 73 * 0.7
  const isBus = calculation.mode === 'Bus Diesel' || calculation.mode === 'BRT Listrik Medan'
  const currentOccupancy = isBus ? busOccupancy : occupancy
  const weeklyVehicleKm = calculation.distance * calculation.frequency
  const emission = (weeklyVehicleKm * factors[calculation.mode]) / currentOccupancy
  const brtEmission = (weeklyVehicleKm * factors['BRT Listrik Medan']) / busOccupancy
  const saving = Math.max(0, emission - brtEmission)

  const passengerEmission = (mode: string) => {
    const occupancyForMode = mode === 'Bus Diesel' || mode === 'BRT Listrik Medan'
      ? busOccupancy
      : occupancy
    return (weeklyVehicleKm * factors[mode]) / occupancyForMode
  }

  const comparison = Object.keys(factors).map(mode => ({
    mode,
    value: passengerEmission(mode),
  }))
  const maxComparison = Math.max(...comparison.map(item => item.value), 0.01)

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-2">
        <form
          className={`${card} space-y-6`}
          onSubmit={e => {
            e.preventDefault()
            const data = new FormData(e.currentTarget)
            const selectedMode = String(data.get('mode'))
            setCalculation({
              distance: Number(data.get('distance')),
              frequency: Number(data.get('frequency')),
              mode: selectedMode,
            })
            if (selectedMode !== 'Bus Diesel' && selectedMode !== 'BRT Listrik Medan') {
              setOccupancy(Number(data.get('occupancy')))
            }
          }}
        >
          <h2 className="text-xl font-semibold">Ceritakan perjalananmu</h2>

          <label className="block text-sm font-semibold">
            Jarak satu perjalanan (km)
            <input
              type="number"
              name="distance"
              min="0.1"
              max="1000"
              step="0.1"
              defaultValue={calculation.distance}
              required
              className={field}
            />
          </label>

          <label className="block text-sm font-semibold">
            Moda transportasi
            <select name="mode" defaultValue={calculation.mode} className={field}>
              {Object.keys(factors).map(mode => (
                <option key={mode} value={mode}>{mode}</option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-semibold">
            Jumlah perjalanan per minggu
            <input
              name="frequency"
              type="number"
              min="1"
              max="100"
              defaultValue={calculation.frequency}
              required
              className={field}
            />
            <span className="mt-2 block text-xs font-normal leading-6 text-slate-600">
              Pulang-pergi dihitung sebagai dua perjalanan. Contoh: 5 hari pulang-pergi = 10 perjalanan.
            </span>
          </label>

          <label className="block text-sm font-semibold">
            Jumlah orang dalam kendaraan
            <input
              name="occupancy"
              type="number"
              min="1"
              max="8"
              step="1"
              defaultValue={occupancy}
              required
              className={field}
            />
            <span className="mt-2 block text-xs font-normal leading-6 text-slate-600">
              Isi jumlah orang termasuk pengemudi untuk sepeda motor dan mobil.
              Untuk bus, kalkulator menggunakan asumsi okupansi dari referensi.
            </span>
          </label>

          {isBus && (
            <div className="rounded-xl bg-[#eaf2df] p-4 text-sm leading-6 text-slate-600">
              Asumsi okupansi bus: {busOccupancy.toFixed(1)} orang per kendaraan
              (70% dari kapasitas 73 penumpang).
            </div>
          )}

          <button type="submit" className={`${primary} w-full`}>
            Hitung Emisi
            <Icon name="arrow" />
          </button>
        </form>

        <div className="rounded-2xl bg-[#e8f0df] p-7" aria-live="polite">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-semibold tracking-widest text-[#176b4d]">
              ESTIMASI EMISI MINGGUAN PER ORANG
            </p>
            <Icon name="leaf" large />
          </div>

          <p className="mt-5 text-5xl font-semibold">
            {emission.toFixed(2)} <span className="text-lg">kg CO₂</span>
          </p>
          <p className="mt-3 text-sm text-slate-600">
            {calculation.mode} · {weeklyVehicleKm.toFixed(1)} km kendaraan per minggu
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Okupansi yang digunakan: {currentOccupancy.toFixed(1)} orang/kendaraan
          </p>

          <div className="mt-7 space-y-5">
            <h3 className="text-sm font-semibold text-[#176b4d]">
              Perbandingan estimasi emisi per orang
            </h3>
            {comparison.map(item => (
              <div key={item.mode}>
                <div className="mb-2 flex justify-between gap-4 text-sm">
                  <span>{item.mode}</span>
                  <strong>{item.value.toFixed(2)} kg</strong>
                </div>
                <div className="h-4 overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-[#176b4d]"
                    style={{ width: `${(item.value / maxComparison) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-7 rounded-xl bg-white p-5">
            <p className="text-xs font-semibold tracking-widest text-slate-500">
              POTENSI PENGHEMATAN EMISI
            </p>
            <h3 className="mt-3 text-2xl font-semibold text-[#176b4d]">
              {saving.toFixed(2)} kg CO₂ / minggu
            </h3>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              Perkiraan selisih emisi jika perjalanan dengan jarak yang sama
              dialihkan ke BRT listrik, menggunakan asumsi okupansi bus pada
              metodologi ini.
            </p>
          </div>
        </div>
      </div>

      <section className="mt-6 rounded-2xl border border-[#dce6d5] bg-white p-6">
        <div className="flex items-start gap-3">
          <span className="rounded-xl bg-[#eaf2df] p-3 text-[#176b4d]">
            <Icon name="book" large />
          </span>
          <div>
            <h3 className="text-base font-semibold">Catatan Metodologi Perhitungan</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Estimasi dihitung menggunakan pendekatan emisi per penumpang.
              Total jarak kendaraan selama satu minggu dikalikan dengan faktor
              emisi moda transportasi, kemudian dibagi jumlah orang di dalam
              kendaraan (okupansi).
            </p>
          </div>
        </div>

        <div className="my-5 rounded-xl bg-[#f5f8f5] p-5">
          <p className="text-xs font-semibold tracking-widest text-[#176b4d]">
            RUMUS PERHITUNGAN
          </p>
          <p className="mt-3 text-center text-lg font-semibold">
            E = (D × F × EF) / O
          </p>
          <div className="mt-4 space-y-2 text-sm text-slate-600">
            <p><strong>E</strong> = Emisi CO₂ per orang (kg CO₂)</p>
            <p><strong>D</strong> = Jarak satu perjalanan (km)</p>
            <p><strong>F</strong> = Frekuensi perjalanan per minggu</p>
            <p><strong>EF</strong> = Faktor emisi kendaraan (kg CO₂/vehicle-km)</p>
            <p><strong>O</strong> = Okupansi atau jumlah orang dalam kendaraan</p>
          </div>
        </div>

        <p className="text-sm leading-7 text-slate-600">
          Faktor emisi sepeda motor, mobil pribadi, dan bus diesel mengacu pada
          dokumen <strong>Indonesia Mass Transit Project</strong> yang diterbitkan
          World Bank. Faktor BRT listrik menggunakan estimasi khusus Medan yang
          diturunkan dari data konsumsi energi BRT listrik dan faktor emisi
          jaringan listrik dalam dokumen tersebut.
        </p>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          Asumsi okupansi bus mengacu pada metodologi <strong>Indonesia Zero
          Emissions Application (EMISI)</strong> dari WRI Indonesia, yaitu 70%
          dari kapasitas 73 penumpang atau sekitar 51,1 orang per kendaraan.
          Untuk sepeda motor dan mobil pribadi, jumlah orang di kendaraan
          dimasukkan oleh pengguna.
        </p>

        <div className="mt-5 border-t border-[#e5ebe1] pt-5">
          <p className="mb-3 text-xs font-semibold tracking-widest text-slate-500">
            SUMBER REFERENSI
          </p>
          <a
            href="https://documents1.worldbank.org/curated/en/612481653404109130/pdf/Indonesia-Mass-Transit-Project.pdf"
            target="_blank"
            rel="noreferrer"
            className="mb-3 block text-sm font-semibold text-[#176b4d] underline"
          >
            1. World Bank. Indonesia Mass Transit Project (P169548).
          </a>
          <a
            href="https://wri-indonesia.org/sites/default/files/TN_Indonesia%20Zero%20Emissions%20Application%20%28EMISI%29.pdf"
            target="_blank"
            rel="noreferrer"
            className="block text-sm font-semibold text-[#176b4d] underline"
          >
            2. WRI Indonesia. Indonesia Zero Emissions Application (EMISI):
            Methodologies for Calculating Urban Transport Emissions and Tree Sequestration.
          </a>
        </div>

        <p className="mt-5 text-xs leading-6 text-slate-500">
          Catatan: hasil merupakan estimasi edukatif, bukan pengukuran emisi
          aktual perjalanan pengguna. Nilai dapat berubah mengikuti kondisi
          kendaraan, konsumsi energi, kondisi lalu lintas, dan tingkat
          keterisian kendaraan. Perhitungan ini belum mencakup emisi produksi
          kendaraan maupun pembangunan infrastruktur.
        </p>
      </section>

      <Link href="/tantangan" className={`${primary} mt-6`}>
        Coba Tantangan Mobilitas
        <Icon name="leaf" />
      </Link>
    </>
  )
}
