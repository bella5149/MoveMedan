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
  id: string | number
  name?: string
  email?: string
  points?: number
}

export interface LessonStep {
  number: string
  title: string
  body: string
}

export interface LearningModuleItem {
  id: string
  code: string
  slug: string
  title: string
  summary: string
  minutes: number
  points: number
  accent: 'mint' | 'cream' | 'sage' | 'sand'
  icon: 'bus' | 'pin' | 'book' | 'badge' | 'leaf'
  steps: LessonStep[]
  question: string
  answerHint: string
  options?: string[]
  correctIndex?: number
}

export interface StopPoint {
  order: number
  name: string
  code?: string
}

export interface TransitRouteItem {
  id: string
  code: 'K1' | 'K2' | 'K3' | 'K4' | 'K5' | 'K11' | 'K12'
  group: 'city' | 'regional'
  color: string
  title: string
  origin: string
  destination: string
  outboundCount: number
  returnCount: number
  durationLabel: string
  outboundStops: StopPoint[]
  returnStops: StopPoint[]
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

export interface AchievementBadgeItem {
  id: string
  title: string
  description: string
  unlocked: boolean
}

export interface ChallengeHistoryItem {
  id: string
  title: string
  dateLabel: string
  pointsEarned: number
}

export interface ActivityEventItem {
  id: string
  type: 'lesson' | 'enroll' | 'journey'
  targetSlug?: string
  title?: string
  points?: number
  createdAt?: string
}
