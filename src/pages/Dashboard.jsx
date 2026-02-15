import { Link } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts'

const READINESS_SCORE = 72
const READINESS_MAX = 100
const CIRCLE_R = 45
const CIRCLE_C = 2 * Math.PI * CIRCLE_R
const CIRCLE_DASH = (READINESS_SCORE / READINESS_MAX) * CIRCLE_C

const SKILL_DATA = [
  { subject: 'DSA', value: 75, fullMark: 100 },
  { subject: 'System Design', value: 60, fullMark: 100 },
  { subject: 'Communication', value: 80, fullMark: 100 },
  { subject: 'Resume', value: 85, fullMark: 100 },
  { subject: 'Aptitude', value: 70, fullMark: 100 },
]

const WEEKLY_DAYS = [
  { label: 'Mon', active: true },
  { label: 'Tue', active: true },
  { label: 'Wed', active: false },
  { label: 'Thu', active: true },
  { label: 'Fri', active: true },
  { label: 'Sat', active: false },
  { label: 'Sun', active: false },
]

const UPCOMING_ASSESSMENTS = [
  { title: 'DSA Mock Test', when: 'Tomorrow, 10:00 AM' },
  { title: 'System Design Review', when: 'Wed, 2:00 PM' },
  { title: 'HR Interview Prep', when: 'Friday, 11:00 AM' },
]

function OverallReadiness() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Overall Readiness</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center pb-8">
        <div className="relative w-44 h-44">
          <svg
            className="w-full h-full -rotate-90"
            viewBox={`0 0 ${(CIRCLE_R + 8) * 2} ${(CIRCLE_R + 8) * 2}`}
          >
            <circle
              cx={CIRCLE_R + 8}
              cy={CIRCLE_R + 8}
              r={CIRCLE_R}
              fill="none"
              stroke="rgb(226 232 240)"
              strokeWidth="8"
            />
            <circle
              cx={CIRCLE_R + 8}
              cy={CIRCLE_R + 8}
              r={CIRCLE_R}
              fill="none"
              stroke="hsl(245, 58%, 51%)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${CIRCLE_DASH} ${CIRCLE_C}`}
              strokeDashoffset="0"
              style={{
                transition: 'stroke-dasharray 600ms ease-in-out',
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-slate-900">
              {READINESS_SCORE}
            </span>
            <span className="text-slate-500 text-sm mt-0.5">Readiness Score</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function SkillBreakdown() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Skill Breakdown</CardTitle>
        <CardDescription>Scores by category (0–100)</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={SKILL_DATA}>
              <PolarGrid stroke="rgb(226 232 240)" />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fill: '#475569', fontSize: 12 }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tick={{ fill: '#94a3b8', fontSize: 10 }}
              />
              <Radar
                name="Score"
                dataKey="value"
                stroke="hsl(245, 58%, 51%)"
                fill="hsl(245, 58%, 51%)"
                fillOpacity={0.35}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

function ContinuePractice() {
  const completed = 3
  const total = 10
  const pct = (completed / total) * 100

  return (
    <Card>
      <CardHeader>
        <CardTitle>Continue Practice</CardTitle>
        <CardDescription>Last topic</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="font-medium text-slate-900 mb-3">Dynamic Programming</p>
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-slate-500">
            <span>Progress</span>
            <span>{completed}/{total} completed</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Link
          to="/dashboard/practice"
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium text-white bg-primary hover:bg-primary-hover transition-colors"
        >
          Continue
        </Link>
      </CardFooter>
    </Card>
  )
}

function WeeklyGoals() {
  const solved = 12
  const target = 20
  const pct = (solved / target) * 100

  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly Goals</CardTitle>
        <CardDescription>This week</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-slate-700">Problems Solved</span>
            <span className="font-medium text-slate-900">{solved}/{target}</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        <div>
          <p className="text-sm text-slate-500 mb-3">Activity by day</p>
          <div className="flex justify-between gap-1">
            {WEEKLY_DAYS.map((day) => (
              <div
                key={day.label}
                className="flex flex-col items-center gap-1.5"
              >
                <div
                  className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-medium ${
                    day.active
                      ? 'bg-primary border-primary text-white'
                      : 'bg-slate-100 border-slate-200 text-slate-400'
                  }`}
                >
                  {day.label.slice(0, 1)}
                </div>
                <span className="text-xs text-slate-500">{day.label}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function UpcomingAssessments() {
  return (
    <Card className="md:col-span-2">
      <CardHeader>
        <CardTitle>Upcoming Assessments</CardTitle>
        <CardDescription>Scheduled sessions</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="divide-y divide-slate-100">
          {UPCOMING_ASSESSMENTS.map((item) => (
            <li
              key={item.title}
              className="flex flex-wrap items-center justify-between gap-2 py-4 first:pt-0 last:pb-0"
            >
              <span className="font-medium text-slate-900">{item.title}</span>
              <span className="text-sm text-slate-500">{item.when}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Dashboard</h2>
        <p className="text-slate-600 mt-1">
          Your placement readiness at a glance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <OverallReadiness />
        <SkillBreakdown />
        <ContinuePractice />
        <WeeklyGoals />
        <UpcomingAssessments />
      </div>
    </div>
  )
}
