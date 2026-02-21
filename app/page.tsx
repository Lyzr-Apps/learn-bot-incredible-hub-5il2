'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import {
  FiSearch, FiExternalLink, FiBook, FiMessageSquare, FiPlay,
  FiHome, FiClock, FiChevronLeft, FiChevronRight, FiRefreshCw,
  FiX, FiAlertCircle, FiCheckCircle, FiLoader, FiStar,
  FiDollarSign, FiMonitor, FiGrid, FiLayers, FiZap, FiTrendingUp
} from 'react-icons/fi'
import {
  HiOutlineAcademicCap, HiOutlineLightBulb, HiOutlineSparkles
} from 'react-icons/hi'
import { BsRobot, BsChatDots } from 'react-icons/bs'

// ---- Constants ----
const AGENT_ID = '6999461537b6d94b64a41aed'

const HISTORY_KEY = 'edumatch_history'

// ---- Types ----
interface CourseItem {
  name?: string
  platform?: string
  description?: string
  why_recommended?: string
  pricing?: string
  url?: string
  format?: string
}

interface CommToolItem {
  name?: string
  category?: string
  description?: string
  why_recommended?: string
  pricing?: string
  url?: string
  best_for?: string
}

interface LearningContentItem {
  name?: string
  content_type?: string
  description?: string
  why_recommended?: string
  pricing?: string
  url?: string
  format?: string
}

interface RecommendationData {
  overall_summary?: string
  courses_and_platforms?: CourseItem[]
  communication_tools?: CommToolItem[]
  learning_content?: LearningContentItem[]
  recommendation_strategy?: string
}

interface FormData {
  learningGoal: string
  experienceLevel: string
  budget: string
  preferredFormat: string
  categories: string[]
  specialRequirements: string
}

interface HistorySession {
  id: string
  date: string
  learningGoal: string
  totalRecommendations: number
  data: RecommendationData
}

// ---- Sample Data ----
const SAMPLE_DATA: RecommendationData = {
  overall_summary: 'Based on your interest in learning web development as a beginner with a moderate budget, we have curated a comprehensive set of recommendations spanning courses, communication tools, and supplementary learning content. These selections prioritize hands-on, interactive learning with strong community support.',
  courses_and_platforms: [
    { name: 'The Odin Project', platform: 'theodinproject.com', description: 'A free, open-source full-stack curriculum that takes you from zero to employable. Covers HTML, CSS, JavaScript, Ruby on Rails, and Node.js with real-world projects.', why_recommended: 'Perfect for beginners who want a structured, project-based path without spending money. The curriculum is community-maintained and constantly updated.', pricing: 'Free', url: 'https://www.theodinproject.com', format: 'Interactive / Text' },
    { name: 'Udemy Web Developer Bootcamp', platform: 'Udemy', description: 'A comprehensive 60+ hour course covering HTML, CSS, JavaScript, Node.js, MongoDB, and more with hands-on projects and exercises.', why_recommended: 'Excellent value for money with lifetime access. Frequently goes on sale for under $15. Great for visual learners who prefer video content.', pricing: '$14.99 (sale)', url: 'https://www.udemy.com', format: 'Video' },
    { name: 'freeCodeCamp', platform: 'freecodecamp.org', description: 'An interactive learning platform with thousands of coding challenges and certification paths covering responsive design, algorithms, and full-stack development.', why_recommended: 'Completely free with verifiable certifications. The interactive challenges provide immediate feedback, which is ideal for beginners.', pricing: 'Free', url: 'https://www.freecodecamp.org', format: 'Interactive' },
  ],
  communication_tools: [
    { name: 'Discord Developer Communities', category: 'Community Chat', description: 'Join developer-focused Discord servers like Reactiflux, The Coding Den, and freeCodeCamp to get real-time help, share projects, and network with other developers.', why_recommended: 'Free, real-time communication with thousands of developers. Great for getting unstuck quickly and building connections.', pricing: 'Free', url: 'https://discord.com', best_for: 'Real-time Q&A and community support' },
    { name: 'Stack Overflow', category: 'Q&A Platform', description: 'The largest developer Q&A community where you can search for solutions to common problems and ask your own questions.', why_recommended: 'Nearly every beginner question has already been answered. The voting system ensures high-quality answers rise to the top.', pricing: 'Free', url: 'https://stackoverflow.com', best_for: 'Finding solutions to specific coding problems' },
    { name: 'Notion', category: 'Note-Taking', description: 'A versatile workspace for organizing notes, creating study plans, tracking progress, and building a personal knowledge base.', why_recommended: 'Helps you organize your learning journey with templates, databases, and markdown support. The free tier is generous for personal use.', pricing: 'Free (Personal)', url: 'https://www.notion.so', best_for: 'Organizing study notes and tracking progress' },
  ],
  learning_content: [
    { name: 'MDN Web Docs', content_type: 'Documentation', description: 'Mozilla\'s comprehensive web development documentation covering HTML, CSS, JavaScript, and Web APIs with tutorials and references.', why_recommended: 'The gold standard for web development documentation. Every professional developer references MDN regularly.', pricing: 'Free', url: 'https://developer.mozilla.org', format: 'Text / Reference' },
    { name: 'Traversy Media (YouTube)', content_type: 'Video Tutorials', description: 'A popular YouTube channel with hundreds of web development tutorials covering modern frameworks, tools, and project builds.', why_recommended: 'High-quality, free video content that covers trending technologies. Brad Traversy explains complex concepts in simple terms.', pricing: 'Free', url: 'https://www.youtube.com/@TraversyMedia', format: 'Video' },
    { name: 'JavaScript.info', content_type: 'Online Textbook', description: 'A modern, in-depth JavaScript tutorial covering fundamentals to advanced topics with interactive examples and exercises.', why_recommended: 'The most thorough free JavaScript resource available. Great for building deep understanding beyond surface-level tutorials.', pricing: 'Free', url: 'https://javascript.info', format: 'Text / Interactive' },
  ],
  recommendation_strategy: 'We recommend starting with The Odin Project or freeCodeCamp for structured learning, supplemented by MDN Web Docs as a reference. Join Discord developer communities for support, and use Notion to track your progress. As you advance, consider the Udemy bootcamp for deeper video-based learning.'
}

const SAMPLE_FORM: FormData = {
  learningGoal: 'Learn full-stack web development with modern frameworks',
  experienceLevel: 'beginner',
  budget: 'medium',
  preferredFormat: 'mixed',
  categories: ['courses', 'tools', 'content'],
  specialRequirements: 'Prefer hands-on projects over theory. Looking for community support.'
}

// ---- Markdown Renderer ----
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ---- Pricing Badge Color Helper ----
function getPricingStyle(pricing?: string): string {
  if (!pricing) return 'bg-muted text-muted-foreground'
  const lower = pricing.toLowerCase()
  if (lower === 'free') return 'bg-emerald-100 text-emerald-800 border-emerald-200'
  if (lower.includes('$') && parseInt(lower.replace(/[^0-9]/g, '')) <= 50) return 'bg-sky-100 text-sky-800 border-sky-200'
  if (lower.includes('$')) return 'bg-amber-100 text-amber-800 border-amber-200'
  return 'bg-muted text-muted-foreground'
}

// ---- Course Card ----
function CourseCard({ item }: { item: CourseItem }) {
  return (
    <Card className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base font-semibold leading-tight">{item?.name ?? 'Untitled'}</CardTitle>
            <CardDescription className="mt-1 text-xs">{item?.platform ?? ''}</CardDescription>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {item?.format && (
              <Badge variant="secondary" className="text-[10px] px-2 py-0.5 shrink-0">{item.format}</Badge>
            )}
            {item?.pricing && (
              <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold shrink-0 ${getPricingStyle(item.pricing)}`}>
                <FiDollarSign className="w-3 h-3 mr-0.5" />
                {item.pricing}
              </span>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground leading-relaxed">{item?.description ?? ''}</p>
        {item?.why_recommended && (
          <div className="rounded-lg bg-emerald-50/80 border border-emerald-100 p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <HiOutlineLightBulb className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-xs font-medium text-emerald-700">Why this fits you</span>
            </div>
            <p className="text-xs text-emerald-800 leading-relaxed">{item.why_recommended}</p>
          </div>
        )}
      </CardContent>
      {item?.url && (
        <CardFooter className="pt-0">
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline transition-colors">
            <FiExternalLink className="w-3.5 h-3.5" />
            Visit Platform
          </a>
        </CardFooter>
      )}
    </Card>
  )
}

// ---- Communication Tool Card ----
function CommToolCard({ item }: { item: CommToolItem }) {
  return (
    <Card className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base font-semibold leading-tight">{item?.name ?? 'Untitled'}</CardTitle>
            {item?.category && (
              <Badge variant="outline" className="mt-1.5 text-[10px] px-2 py-0.5">{item.category}</Badge>
            )}
          </div>
          {item?.pricing && (
            <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold shrink-0 ${getPricingStyle(item.pricing)}`}>
              <FiDollarSign className="w-3 h-3 mr-0.5" />
              {item.pricing}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground leading-relaxed">{item?.description ?? ''}</p>
        {item?.best_for && (
          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <FiStar className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-500" />
            <span><span className="font-medium">Best for:</span> {item.best_for}</span>
          </div>
        )}
        {item?.why_recommended && (
          <div className="rounded-lg bg-emerald-50/80 border border-emerald-100 p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <HiOutlineLightBulb className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-xs font-medium text-emerald-700">Why this fits you</span>
            </div>
            <p className="text-xs text-emerald-800 leading-relaxed">{item.why_recommended}</p>
          </div>
        )}
      </CardContent>
      {item?.url && (
        <CardFooter className="pt-0">
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline transition-colors">
            <FiExternalLink className="w-3.5 h-3.5" />
            Visit Tool
          </a>
        </CardFooter>
      )}
    </Card>
  )
}

// ---- Learning Content Card ----
function ContentCard({ item }: { item: LearningContentItem }) {
  return (
    <Card className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base font-semibold leading-tight">{item?.name ?? 'Untitled'}</CardTitle>
            {item?.content_type && (
              <Badge variant="outline" className="mt-1.5 text-[10px] px-2 py-0.5">{item.content_type}</Badge>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {item?.format && (
              <Badge variant="secondary" className="text-[10px] px-2 py-0.5 shrink-0">{item.format}</Badge>
            )}
            {item?.pricing && (
              <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold shrink-0 ${getPricingStyle(item.pricing)}`}>
                <FiDollarSign className="w-3 h-3 mr-0.5" />
                {item.pricing}
              </span>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground leading-relaxed">{item?.description ?? ''}</p>
        {item?.why_recommended && (
          <div className="rounded-lg bg-emerald-50/80 border border-emerald-100 p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <HiOutlineLightBulb className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-xs font-medium text-emerald-700">Why this fits you</span>
            </div>
            <p className="text-xs text-emerald-800 leading-relaxed">{item.why_recommended}</p>
          </div>
        )}
      </CardContent>
      {item?.url && (
        <CardFooter className="pt-0">
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline transition-colors">
            <FiExternalLink className="w-3.5 h-3.5" />
            View Resource
          </a>
        </CardFooter>
      )}
    </Card>
  )
}

// ---- Loading Skeleton ----
function ResultsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <FiLoader className="w-5 h-5 animate-spin text-primary" />
        <span className="text-sm font-medium text-primary">Researching the best options for you...</span>
      </div>
      <Skeleton className="h-24 w-full rounded-xl" />
      <div className="space-y-3">
        <Skeleton className="h-6 w-48 rounded-lg" />
        <div className="grid grid-cols-1 gap-4">
          <Skeleton className="h-44 w-full rounded-xl" />
          <Skeleton className="h-44 w-full rounded-xl" />
        </div>
      </div>
      <div className="space-y-3">
        <Skeleton className="h-6 w-40 rounded-lg" />
        <div className="grid grid-cols-1 gap-4">
          <Skeleton className="h-44 w-full rounded-xl" />
          <Skeleton className="h-44 w-full rounded-xl" />
        </div>
      </div>
    </div>
  )
}

// ---- Empty State ----
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center px-8">
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-50 flex items-center justify-center mb-6 shadow-sm">
        <HiOutlineAcademicCap className="w-10 h-10 text-primary" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">Discover Your Perfect Learning Path</h3>
      <p className="text-sm text-muted-foreground max-w-sm leading-relaxed mb-6">
        Tell us what you want to learn, your experience level, and preferences. We will research and recommend the best courses, tools, and content for you.
      </p>
      <div className="flex items-center gap-6 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <FiBook className="w-4 h-4 text-primary" />
          <span>Courses</span>
        </div>
        <div className="flex items-center gap-1.5">
          <FiMessageSquare className="w-4 h-4 text-primary" />
          <span>Tools</span>
        </div>
        <div className="flex items-center gap-1.5">
          <FiPlay className="w-4 h-4 text-primary" />
          <span>Content</span>
        </div>
      </div>
    </div>
  )
}

// ---- Error Boundary ----
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ---- Main Page Component ----
export default function Page() {
  // Navigation
  const [currentView, setCurrentView] = useState<'home' | 'history'>('home')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Form state
  const [formData, setFormData] = useState<FormData>({
    learningGoal: '',
    experienceLevel: '',
    budget: '',
    preferredFormat: 'mixed',
    categories: ['courses', 'tools', 'content'],
    specialRequirements: ''
  })

  // Results state
  const [results, setResults] = useState<RecommendationData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Sample data toggle
  const [showSample, setShowSample] = useState(false)

  // History
  const [history, setHistory] = useState<HistorySession[]>([])
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null)

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setHistory(parsed)
        }
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  // Save history to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
    } catch {
      // ignore storage errors
    }
  }, [history])

  // Apply sample data when toggle is on
  useEffect(() => {
    if (showSample) {
      setFormData(SAMPLE_FORM)
      setResults(SAMPLE_DATA)
      setError(null)
    } else {
      setFormData({
        learningGoal: '',
        experienceLevel: '',
        budget: '',
        preferredFormat: 'mixed',
        categories: ['courses', 'tools', 'content'],
        specialRequirements: ''
      })
      setResults(null)
    }
  }, [showSample])

  // Handle category checkbox toggle
  const toggleCategory = useCallback((cat: string) => {
    setFormData(prev => {
      const cats = prev.categories.includes(cat)
        ? prev.categories.filter(c => c !== cat)
        : [...prev.categories, cat]
      return { ...prev, categories: cats }
    })
  }, [])

  // Handle form submit
  const handleSubmit = useCallback(async () => {
    if (!formData.learningGoal.trim()) {
      setError('Please enter a learning goal.')
      return
    }

    setLoading(true)
    setError(null)
    setResults(null)
    setActiveAgentId(AGENT_ID)

    const budgetMap: Record<string, string> = {
      free: 'Free only',
      low: 'Low ($1-50)',
      medium: 'Medium ($50-200)',
      premium: 'Premium ($200+)'
    }

    const levelMap: Record<string, string> = {
      beginner: 'Beginner',
      intermediate: 'Intermediate',
      advanced: 'Advanced'
    }

    const formatMap: Record<string, string> = {
      video: 'Video',
      text: 'Text-based',
      interactive: 'Interactive / Hands-on',
      mixed: 'Mixed (Video + Text + Interactive)'
    }

    const categoryMap: Record<string, string> = {
      courses: 'Courses & Platforms',
      tools: 'Communication Tools',
      content: 'Learning Content',
      integrated: 'Integrated Solutions'
    }

    const message = `Please provide personalized recommendations based on these preferences:
- Learning Goal: ${formData.learningGoal}
- Experience Level: ${levelMap[formData.experienceLevel] ?? formData.experienceLevel || 'Not specified'}
- Budget: ${budgetMap[formData.budget] ?? formData.budget || 'Not specified'}
- Preferred Format: ${formatMap[formData.preferredFormat] ?? formData.preferredFormat || 'Mixed'}
- Categories of Interest: ${formData.categories.map(c => categoryMap[c] ?? c).join(', ') || 'All'}
- Special Requirements: ${formData.specialRequirements || 'None'}

Please research and provide comprehensive recommendations across courses/platforms, communication tools, and learning content.`

    try {
      const result = await callAIAgent(message, AGENT_ID)
      setActiveAgentId(null)

      if (result.success) {
        const data = result?.response?.result as RecommendationData | undefined
        if (data) {
          setResults(data)

          // Save to history
          const courses = Array.isArray(data?.courses_and_platforms) ? data.courses_and_platforms : []
          const tools = Array.isArray(data?.communication_tools) ? data.communication_tools : []
          const content = Array.isArray(data?.learning_content) ? data.learning_content : []
          const total = courses.length + tools.length + content.length

          const session: HistorySession = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            learningGoal: formData.learningGoal,
            totalRecommendations: total,
            data
          }
          setHistory(prev => [session, ...prev])
        } else {
          setError('Received an empty response. Please try again.')
        }
      } else {
        setError(result?.error ?? 'An error occurred while fetching recommendations. Please try again.')
      }
    } catch (err) {
      setActiveAgentId(null)
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [formData])

  // Refine: scroll to form
  const handleRefine = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // Get selected history session
  const selectedHistory = selectedHistoryId ? history.find(h => h.id === selectedHistoryId) : null

  // Count results
  const courses = Array.isArray(results?.courses_and_platforms) ? results.courses_and_platforms : []
  const commTools = Array.isArray(results?.communication_tools) ? results.communication_tools : []
  const learningContent = Array.isArray(results?.learning_content) ? results.learning_content : []
  const totalResults = courses.length + commTools.length + learningContent.length

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, hsl(160 40% 94%) 0%, hsl(180 35% 93%) 30%, hsl(160 35% 95%) 60%, hsl(140 40% 94%) 100%)' }}>
        {/* ---- Sidebar ---- */}
        <aside className={`fixed top-0 left-0 h-full z-40 flex flex-col border-r border-border bg-white/60 backdrop-blur-xl transition-all duration-300 ${sidebarCollapsed ? 'w-16' : 'w-56'}`}>
          {/* Logo area */}
          <div className="flex items-center gap-3 px-4 h-16 border-b border-border shrink-0">
            {!sidebarCollapsed && (
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
                  <HiOutlineAcademicCap className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="font-semibold text-sm truncate">EduMatch</span>
              </div>
            )}
            {sidebarCollapsed && (
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center mx-auto">
                <HiOutlineAcademicCap className="w-5 h-5 text-primary-foreground" />
              </div>
            )}
          </div>

          {/* Nav links */}
          <nav className="flex-1 py-4 px-2 space-y-1">
            <button onClick={() => { setCurrentView('home'); setSelectedHistoryId(null) }} className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${currentView === 'home' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>
              <FiHome className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>Home</span>}
            </button>
            <button onClick={() => { setCurrentView('history'); setSelectedHistoryId(null) }} className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${currentView === 'history' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>
              <FiClock className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>History</span>}
            </button>
          </nav>

          {/* Agent Info */}
          {!sidebarCollapsed && (
            <div className="px-3 pb-4">
              <div className="rounded-lg bg-muted/50 p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <BsRobot className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Agents</span>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${activeAgentId === AGENT_ID ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
                    <span className="text-[11px] text-foreground truncate">Recommendation Coordinator</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${activeAgentId ? 'bg-amber-400 animate-pulse' : 'bg-muted-foreground/40'}`} />
                    <span className="text-[11px] text-muted-foreground truncate">Course & Platform Agent</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${activeAgentId ? 'bg-amber-400 animate-pulse' : 'bg-muted-foreground/40'}`} />
                    <span className="text-[11px] text-muted-foreground truncate">Communication Tools Agent</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${activeAgentId ? 'bg-amber-400 animate-pulse' : 'bg-muted-foreground/40'}`} />
                    <span className="text-[11px] text-muted-foreground truncate">Learning Content Agent</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Collapse toggle */}
          <button onClick={() => setSidebarCollapsed(prev => !prev)} className="flex items-center justify-center h-10 border-t border-border text-muted-foreground hover:text-foreground transition-colors">
            {sidebarCollapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
          </button>
        </aside>

        {/* ---- Main Content ---- */}
        <main className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? 'ml-16' : 'ml-56'}`}>
          {/* Top bar */}
          <header className="sticky top-0 z-30 h-16 border-b border-border bg-white/40 backdrop-blur-xl flex items-center justify-between px-6">
            <div>
              <h1 className="text-lg font-semibold tracking-tight">
                {currentView === 'home' ? 'Recommendations' : 'History'}
              </h1>
              <p className="text-xs text-muted-foreground">
                {currentView === 'home' ? 'Discover personalized learning resources' : 'View past recommendation sessions'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
              <Switch id="sample-toggle" checked={showSample} onCheckedChange={setShowSample} />
            </div>
          </header>

          {/* Content area */}
          <div className="p-6">
            {currentView === 'home' && (
              <div className="flex flex-col lg:flex-row gap-6 max-w-7xl mx-auto">
                {/* ---- Left Column: Preference Form (40%) ---- */}
                <div className="w-full lg:w-[40%] lg:shrink-0">
                  <Card className="backdrop-blur-md bg-white/75 border border-white/20 shadow-lg sticky top-24">
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                          <HiOutlineSparkles className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-base">Your Preferences</CardTitle>
                          <CardDescription className="text-xs">Tell us what you are looking for</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-auto max-h-[calc(100vh-240px)]">
                        <div className="space-y-5 pr-3">
                          {/* Learning Goal */}
                          <div className="space-y-1.5">
                            <Label htmlFor="learning-goal" className="text-xs font-medium">Learning Goal <span className="text-destructive">*</span></Label>
                            <Input
                              id="learning-goal"
                              placeholder="e.g., Learn React and modern web development"
                              value={formData.learningGoal}
                              onChange={(e) => setFormData(prev => ({ ...prev, learningGoal: e.target.value }))}
                            />
                          </div>

                          {/* Experience Level */}
                          <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Experience Level</Label>
                            <Select value={formData.experienceLevel} onValueChange={(val) => setFormData(prev => ({ ...prev, experienceLevel: val }))}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select your level" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="beginner">Beginner</SelectItem>
                                <SelectItem value="intermediate">Intermediate</SelectItem>
                                <SelectItem value="advanced">Advanced</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          {/* Budget */}
                          <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Budget Range</Label>
                            <Select value={formData.budget} onValueChange={(val) => setFormData(prev => ({ ...prev, budget: val }))}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select budget" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="free">Free</SelectItem>
                                <SelectItem value="low">Low ($1-50)</SelectItem>
                                <SelectItem value="medium">Medium ($50-200)</SelectItem>
                                <SelectItem value="premium">Premium ($200+)</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          {/* Preferred Format */}
                          <div className="space-y-2">
                            <Label className="text-xs font-medium">Preferred Format</Label>
                            <RadioGroup value={formData.preferredFormat} onValueChange={(val) => setFormData(prev => ({ ...prev, preferredFormat: val }))} className="grid grid-cols-2 gap-2">
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="video" id="format-video" />
                                <Label htmlFor="format-video" className="text-xs cursor-pointer font-normal">Video</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="text" id="format-text" />
                                <Label htmlFor="format-text" className="text-xs cursor-pointer font-normal">Text</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="interactive" id="format-interactive" />
                                <Label htmlFor="format-interactive" className="text-xs cursor-pointer font-normal">Interactive</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="mixed" id="format-mixed" />
                                <Label htmlFor="format-mixed" className="text-xs cursor-pointer font-normal">Mixed</Label>
                              </div>
                            </RadioGroup>
                          </div>

                          {/* Categories */}
                          <div className="space-y-2">
                            <Label className="text-xs font-medium">Categories of Interest</Label>
                            <div className="grid grid-cols-1 gap-2">
                              {[
                                { key: 'courses', label: 'Courses & Platforms', icon: FiBook },
                                { key: 'tools', label: 'Communication Tools', icon: FiMessageSquare },
                                { key: 'content', label: 'Learning Content', icon: FiPlay },
                                { key: 'integrated', label: 'Integrated Solutions', icon: FiLayers }
                              ].map(cat => (
                                <div key={cat.key} className="flex items-center space-x-2">
                                  <Checkbox
                                    id={`cat-${cat.key}`}
                                    checked={formData.categories.includes(cat.key)}
                                    onCheckedChange={() => toggleCategory(cat.key)}
                                  />
                                  <Label htmlFor={`cat-${cat.key}`} className="text-xs cursor-pointer font-normal flex items-center gap-1.5">
                                    <cat.icon className="w-3.5 h-3.5 text-muted-foreground" />
                                    {cat.label}
                                  </Label>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Special Requirements */}
                          <div className="space-y-1.5">
                            <Label htmlFor="special-req" className="text-xs font-medium">Special Requirements <span className="text-muted-foreground">(optional)</span></Label>
                            <Textarea
                              id="special-req"
                              placeholder="Any specific needs, accessibility requirements, language preferences..."
                              rows={3}
                              value={formData.specialRequirements}
                              onChange={(e) => setFormData(prev => ({ ...prev, specialRequirements: e.target.value }))}
                            />
                          </div>

                          {/* Submit Button */}
                          <Button
                            onClick={handleSubmit}
                            disabled={loading || !formData.learningGoal.trim()}
                            className="w-full h-11 font-medium"
                            size="lg"
                          >
                            {loading ? (
                              <>
                                <FiLoader className="w-4 h-4 animate-spin mr-2" />
                                Researching...
                              </>
                            ) : (
                              <>
                                <FiSearch className="w-4 h-4 mr-2" />
                                Get Recommendations
                              </>
                            )}
                          </Button>
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </div>

                {/* ---- Right Column: Results (60%) ---- */}
                <div className="w-full lg:w-[60%]">
                  {/* Error state */}
                  {error && (
                    <div className="mb-4 rounded-xl bg-destructive/5 border border-destructive/20 p-4 flex items-start gap-3">
                      <FiAlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-destructive">Something went wrong</p>
                        <p className="text-xs text-destructive/80 mt-0.5">{error}</p>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => setError(null)}>
                        <FiX className="w-4 h-4" />
                      </Button>
                    </div>
                  )}

                  {/* Loading state */}
                  {loading && <ResultsSkeleton />}

                  {/* Empty state */}
                  {!loading && !results && !error && <EmptyState />}

                  {/* Results */}
                  {!loading && results && (
                    <div className="space-y-6">
                      {/* Overall Summary */}
                      {results?.overall_summary && (
                        <Card className="backdrop-blur-md bg-white/75 border border-white/20 shadow-lg">
                          <CardContent className="pt-6">
                            <div className="flex items-start gap-3">
                              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                                <FiCheckCircle className="w-5 h-5 text-primary" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="text-sm font-semibold mb-2">Summary</h3>
                                <div className="text-sm text-muted-foreground leading-relaxed">
                                  {renderMarkdown(results.overall_summary)}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Results count bar */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <FiGrid className="w-4 h-4" />
                          <span>{totalResults} recommendation{totalResults !== 1 ? 's' : ''} found</span>
                        </div>
                        <Button variant="outline" size="sm" onClick={handleRefine} className="text-xs h-8">
                          <FiRefreshCw className="w-3.5 h-3.5 mr-1.5" />
                          Refine
                        </Button>
                      </div>

                      {/* Tabbed sections */}
                      <Tabs defaultValue="courses" className="w-full">
                        <TabsList className="w-full grid grid-cols-3 h-10">
                          <TabsTrigger value="courses" className="text-xs gap-1.5">
                            <FiBook className="w-3.5 h-3.5" />
                            Courses ({courses.length})
                          </TabsTrigger>
                          <TabsTrigger value="tools" className="text-xs gap-1.5">
                            <FiMessageSquare className="w-3.5 h-3.5" />
                            Tools ({commTools.length})
                          </TabsTrigger>
                          <TabsTrigger value="content" className="text-xs gap-1.5">
                            <FiPlay className="w-3.5 h-3.5" />
                            Content ({learningContent.length})
                          </TabsTrigger>
                        </TabsList>

                        {/* Courses tab */}
                        <TabsContent value="courses" className="mt-4">
                          {courses.length === 0 ? (
                            <div className="text-center py-8 text-sm text-muted-foreground">No course recommendations in this response.</div>
                          ) : (
                            <div className="grid grid-cols-1 gap-4">
                              {courses.map((item, idx) => (
                                <CourseCard key={`course-${idx}`} item={item} />
                              ))}
                            </div>
                          )}
                        </TabsContent>

                        {/* Tools tab */}
                        <TabsContent value="tools" className="mt-4">
                          {commTools.length === 0 ? (
                            <div className="text-center py-8 text-sm text-muted-foreground">No communication tool recommendations in this response.</div>
                          ) : (
                            <div className="grid grid-cols-1 gap-4">
                              {commTools.map((item, idx) => (
                                <CommToolCard key={`tool-${idx}`} item={item} />
                              ))}
                            </div>
                          )}
                        </TabsContent>

                        {/* Content tab */}
                        <TabsContent value="content" className="mt-4">
                          {learningContent.length === 0 ? (
                            <div className="text-center py-8 text-sm text-muted-foreground">No learning content recommendations in this response.</div>
                          ) : (
                            <div className="grid grid-cols-1 gap-4">
                              {learningContent.map((item, idx) => (
                                <ContentCard key={`content-${idx}`} item={item} />
                              ))}
                            </div>
                          )}
                        </TabsContent>
                      </Tabs>

                      {/* Recommendation Strategy */}
                      {results?.recommendation_strategy && (
                        <Card className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md">
                          <CardContent className="pt-6">
                            <div className="flex items-start gap-3">
                              <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center shrink-0 mt-0.5">
                                <FiTrendingUp className="w-5 h-5 text-amber-600" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="text-sm font-semibold mb-2">Recommended Strategy</h3>
                                <div className="text-sm text-muted-foreground leading-relaxed">
                                  {renderMarkdown(results.recommendation_strategy)}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ---- History View ---- */}
            {currentView === 'history' && (
              <div className="max-w-5xl mx-auto">
                {!selectedHistory ? (
                  <>
                    {history.length === 0 ? (
                      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                        <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
                          <FiClock className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-base font-semibold mb-1">No History Yet</h3>
                        <p className="text-sm text-muted-foreground max-w-sm">
                          Your recommendation sessions will appear here. Go to Home to get started.
                        </p>
                        <Button variant="outline" size="sm" onClick={() => setCurrentView('home')} className="mt-4">
                          <FiHome className="w-4 h-4 mr-1.5" />
                          Go to Home
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between mb-4">
                          <h2 className="text-base font-semibold">Past Sessions</h2>
                          <span className="text-xs text-muted-foreground">{history.length} session{history.length !== 1 ? 's' : ''}</span>
                        </div>
                        {history.map((session) => {
                          const sessionDate = new Date(session.date)
                          const dateStr = !isNaN(sessionDate.getTime()) ? sessionDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Unknown date'
                          return (
                            <Card key={session.id} className="backdrop-blur-md bg-white/75 border border-white/20 shadow-sm hover:shadow-md transition-all cursor-pointer" onClick={() => setSelectedHistoryId(session.id)}>
                              <CardContent className="py-4 flex items-center justify-between">
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                    <HiOutlineAcademicCap className="w-5 h-5 text-primary" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium truncate">{session.learningGoal}</p>
                                    <p className="text-xs text-muted-foreground">{dateStr}</p>
                                  </div>
                                </div>
                                <Badge variant="secondary" className="shrink-0 text-xs">{session.totalRecommendations} results</Badge>
                              </CardContent>
                            </Card>
                          )
                        })}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="space-y-6">
                    <div className="flex items-center gap-3">
                      <Button variant="ghost" size="sm" onClick={() => setSelectedHistoryId(null)}>
                        <FiChevronLeft className="w-4 h-4 mr-1" />
                        Back
                      </Button>
                      <Separator orientation="vertical" className="h-5" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{selectedHistory.learningGoal}</p>
                        <p className="text-xs text-muted-foreground">
                          {(() => {
                            const d = new Date(selectedHistory.date)
                            return !isNaN(d.getTime()) ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Unknown date'
                          })()}
                        </p>
                      </div>
                    </div>

                    {/* Render saved results */}
                    {selectedHistory?.data?.overall_summary && (
                      <Card className="backdrop-blur-md bg-white/75 border border-white/20 shadow-lg">
                        <CardContent className="pt-6">
                          <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                              <FiCheckCircle className="w-5 h-5 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="text-sm font-semibold mb-2">Summary</h3>
                              <div className="text-sm text-muted-foreground leading-relaxed">
                                {renderMarkdown(selectedHistory.data.overall_summary)}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {(() => {
                      const hCourses = Array.isArray(selectedHistory?.data?.courses_and_platforms) ? selectedHistory.data.courses_and_platforms : []
                      const hTools = Array.isArray(selectedHistory?.data?.communication_tools) ? selectedHistory.data.communication_tools : []
                      const hContent = Array.isArray(selectedHistory?.data?.learning_content) ? selectedHistory.data.learning_content : []
                      return (
                        <Tabs defaultValue="courses" className="w-full">
                          <TabsList className="w-full grid grid-cols-3 h-10">
                            <TabsTrigger value="courses" className="text-xs gap-1.5">
                              <FiBook className="w-3.5 h-3.5" />
                              Courses ({hCourses.length})
                            </TabsTrigger>
                            <TabsTrigger value="tools" className="text-xs gap-1.5">
                              <FiMessageSquare className="w-3.5 h-3.5" />
                              Tools ({hTools.length})
                            </TabsTrigger>
                            <TabsTrigger value="content" className="text-xs gap-1.5">
                              <FiPlay className="w-3.5 h-3.5" />
                              Content ({hContent.length})
                            </TabsTrigger>
                          </TabsList>
                          <TabsContent value="courses" className="mt-4">
                            {hCourses.length === 0 ? (
                              <div className="text-center py-8 text-sm text-muted-foreground">No course recommendations.</div>
                            ) : (
                              <div className="grid grid-cols-1 gap-4">
                                {hCourses.map((item, idx) => <CourseCard key={`hc-${idx}`} item={item} />)}
                              </div>
                            )}
                          </TabsContent>
                          <TabsContent value="tools" className="mt-4">
                            {hTools.length === 0 ? (
                              <div className="text-center py-8 text-sm text-muted-foreground">No tool recommendations.</div>
                            ) : (
                              <div className="grid grid-cols-1 gap-4">
                                {hTools.map((item, idx) => <CommToolCard key={`ht-${idx}`} item={item} />)}
                              </div>
                            )}
                          </TabsContent>
                          <TabsContent value="content" className="mt-4">
                            {hContent.length === 0 ? (
                              <div className="text-center py-8 text-sm text-muted-foreground">No content recommendations.</div>
                            ) : (
                              <div className="grid grid-cols-1 gap-4">
                                {hContent.map((item, idx) => <ContentCard key={`hlc-${idx}`} item={item} />)}
                              </div>
                            )}
                          </TabsContent>
                        </Tabs>
                      )
                    })()}

                    {selectedHistory?.data?.recommendation_strategy && (
                      <Card className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md">
                        <CardContent className="pt-6">
                          <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center shrink-0 mt-0.5">
                              <FiTrendingUp className="w-5 h-5 text-amber-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="text-sm font-semibold mb-2">Recommended Strategy</h3>
                              <div className="text-sm text-muted-foreground leading-relaxed">
                                {renderMarkdown(selectedHistory.data.recommendation_strategy)}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
