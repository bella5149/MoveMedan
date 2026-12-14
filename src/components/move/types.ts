export type MoveView =
  | 'home'
  | 'learning'
  | 'lesson-detail'
  | 'routes'
  | 'route-detail'
  | 'calculator'
  | 'challenges'
  | 'achievements'
  | 'evaluation'
  | 'login'
  | 'register'

export interface MoveUser {
  id: string
  name?: string
  email: string
  points?: number
}

export interface ActivityEventItem {
  id: string
  type: 'lesson' | 'enroll' | 'calculation' | string
  targetSlug?: string
  title?: string
  points?: number
  createdAt?: string
  meta?: Record<string, unknown>
}

export interface LessonStep {
  number: string
  title: string
  description: string
}

export interface LearningLessonItem {
  slug: string
  number: string
  duration: string
  durationBanner: string
  points: number
  title: string
  shortDesc: string
  heroSubtitle: string
  accent: 'mint' | 'cream'
  icon: 'bus' | 'pin' | 'book' | 'ribbon' | 'leaf'
  steps: LessonStep[]
  quizQuestion: string
  quizOptions: string[]
  correctIndex: number
  answerNote: string
}

export interface RouteStopItem {
  order: number
  name: string
}

export type CorridorCode = 'K1' | 'K2' | 'K3' | 'K4' | 'K5' | 'K11' | 'K12'

export interface TransitRouteItem {
  id: string
  code: CorridorCode
  group: 'city' | 'regional'
  color: string
  title: string
  origin: string
  destination: string
  outboundCount: number
  returnCount: number
  durationLabel: string
  outboundStops: RouteStopItem[]
  returnStops: RouteStopItem[]
  sourceNote?: string
}

export type ChallengePeriod = 'Harian' | 'Mingguan' | 'Bulanan'

export interface ChallengeItem {
  id: string
  number: string
  title: string
  description: string
  period: ChallengePeriod
  targetLabel: string
  currentProgress: number
  targetValue: number
  unitLabel: string
  points: number
  accent: 'mint' | 'cream'
  icon: 'bike' | 'bus' | 'clock' | 'leaf'
}
