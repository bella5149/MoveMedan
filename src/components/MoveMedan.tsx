'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { AchievementsView } from './move/AchievementsView'
import { fetchAuthSession, fetchUserActivity, logoutSession } from './move/api'
import { AuthPages } from './move/AuthPages'
import { CarbonCalculator } from './move/CarbonCalculator'
import { ChallengeView } from './move/ChallengeView'
import { EvaluationView } from './move/EvaluationView'
import { Footer } from './move/Footer'
import { HomeView } from './move/HomeView'
import { LearningView } from './move/LearningView'
import { Navbar } from './move/Navbar'
import { RouteExplorer } from './move/RouteExplorer'
import type { ActivityEventItem, MoveUser, MoveView, TransitRouteItem } from './move/types'

export interface MoveMedanProps {
  view?: string
  catalog?: {
    modules?: unknown[]
    challenges?: unknown[]
    routes?: unknown[]
    stops?: unknown[]
  }
}

const VALID_VIEWS: MoveView[] = [
  'home',
  'learning',
  'lesson-detail',
  'routes',
  'route-detail',
  'calculator',
  'challenges',
  'achievements',
  'evaluation',
  'login',
  'register',
]

function normalizeView(raw?: string): MoveView {
  if (!raw) return 'home'
  return VALID_VIEWS.includes(raw as MoveView) ? (raw as MoveView) : 'home'
}

function asRecord(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' ? (val as Record<string, unknown>) : {}
}

export function MoveMedan({ view, catalog }: MoveMedanProps) {
  const [activeView, setActiveView] = useState<MoveView>(() => normalizeView(view))
  const [user, setUser] = useState<MoveUser | null>(null)
  const [events, setEvents] = useState<ActivityEventItem[]>([])

  useEffect(() => {
    if (view) {
      setActiveView(normalizeView(view))
    }
  }, [view])

  const refreshActivity = useCallback(async () => {
    const list = await fetchUserActivity()
    setEvents(list)
  }, [])

  const syncSession = useCallback(
    async (nextUser?: MoveUser | null) => {
      const resolvedUser = nextUser !== undefined ? nextUser : await fetchAuthSession()
      setUser(resolvedUser)
      if (resolvedUser) {
        await refreshActivity()
      } else {
        setEvents([])
      }
    },
    [refreshActivity],
  )

  useEffect(() => {
    let active = true
    ;(async () => {
      const currentUser = await fetchAuthSession()
      if (!active) return
      setUser(currentUser)
      if (currentUser) {
        const list = await fetchUserActivity()
        if (!active) return
        setEvents(list)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  const mappedRoutes = useMemo<TransitRouteItem[]>(() => {
    if (!catalog?.routes || !Array.isArray(catalog.routes) || catalog.routes.length === 0) {
      return []
    }
    return catalog.routes.map((item, idx) => {
      const r = asRecord(item)
      const code = String(r.code || `K${idx + 1}`) as TransitRouteItem['code']
      const isRegional = code === 'K11' || code === 'K12'
      const rawOut = Array.isArray(r.outboundStops) ? r.outboundStops : []
      const rawRet = Array.isArray(r.returnStops) ? r.returnStops : []

      return {
        id: String(r.id ?? code),
        code,
        group: isRegional ? 'regional' : 'city',
        color: String(r.color || (isRegional ? '#475569' : '#176b4d')),
        title: String(r.title || r.name || `${r.origin || ''} ↔ ${r.destination || ''}`),
        origin: String(r.origin || ''),
        destination: String(r.destination || ''),
        outboundCount: Number(r.outboundCount ?? rawOut.length),
        returnCount: Number(r.returnCount ?? rawRet.length),
        durationLabel: String(r.durationLabel || r.duration || '45–75 menit'),
        outboundStops: rawOut.map((sItem, i: number) => {
          const s = asRecord(sItem)
          return {
            order: Number(s.order ?? i + 1),
            name: String(s.name || s.title || ''),
          }
        }),
        returnStops: rawRet.map((sItem, i: number) => {
          const s = asRecord(sItem)
          return {
            order: Number(s.order ?? i + 1),
            name: String(s.name || s.title || ''),
          }
        }),
        sourceNote: r.sourceNote ? String(r.sourceNote) : undefined,
      }
    })
  }, [catalog])

  function handleNavigate(nextView: MoveView) {
    setActiveView(nextView)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  async function handleLogout() {
    await logoutSession()
    setUser(null)
    setEvents([])
    setActiveView('home')
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7f4] text-[#0f172a]">
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        user={user}
        onLogout={handleLogout}
      />

      <main className="flex-1 pb-6">
        {activeView === 'home' ? (
          <HomeView onNavigate={handleNavigate} />
        ) : activeView === 'learning' || activeView === 'lesson-detail' ? (
          <LearningView
            user={user}
            events={events}
            onNavigate={handleNavigate}
            onRefreshActivity={() => syncSession()}
          />
        ) : activeView === 'routes' || activeView === 'route-detail' ? (
          <RouteExplorer routes={mappedRoutes} />
        ) : activeView === 'calculator' ? (
          <CarbonCalculator
            user={user}
            onNavigate={handleNavigate}
            onRefreshActivity={() => syncSession()}
          />
        ) : activeView === 'challenges' ? (
          <ChallengeView
            user={user}
            events={events}
            onNavigate={handleNavigate}
            onRefreshActivity={() => syncSession()}
          />
        ) : activeView === 'achievements' ? (
          <AchievementsView user={user} events={events} onNavigate={handleNavigate} />
        ) : activeView === 'evaluation' ? (
          <EvaluationView />
        ) : activeView === 'register' ? (
          <AuthPages
            mode="register"
            onNavigate={handleNavigate}
            onSuccessAuth={(loggedInUser) => syncSession(loggedInUser)}
          />
        ) : (
          <AuthPages
            mode="login"
            onNavigate={handleNavigate}
            onSuccessAuth={(loggedInUser) => syncSession(loggedInUser)}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  )
}

export default MoveMedan
