'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { AppShell } from '@/components/AppShell'
import type { DashboardData, Task } from '@/lib/data'

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(`${value}T12:00:00`))
}

function StatCard({ label, value, detail }: { label: string; value: number | string; detail: string }) {
  return <article className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"><p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">{label}</p><p className="mt-4 text-3xl font-semibold tracking-tight">{value}</p><p className="mt-1 text-xs text-slate-400">{detail}</p></article>
}

function TaskRow({ task }: { task: Task }) {
  return <li className="flex items-start gap-3 border-b border-slate-100 py-4 last:border-0"><span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 text-xs ${task.done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 text-transparent'}`}>✓</span><div className="min-w-0 flex-1"><p className={`truncate text-sm font-semibold ${task.done ? 'text-slate-400 line-through' : 'text-[#193247]'}`}>{task.title}</p><p className="mt-1 text-xs text-slate-400">{task.course} · {formatDate(task.dueDate)}</p></div><span className={`rounded-full px-2 py-1 text-[10px] font-bold ${task.priority === 'High' ? 'bg-rose-50 text-rose-600' : task.priority === 'Medium' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>{task.priority}</span></li>
}

export default function Home() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/dashboard', { cache: 'no-store' }).then(async (response) => {
      const result = await response.json() as DashboardData & { error?: string }
      if (!response.ok) throw new Error(result.error ?? 'Unable to load your dashboard.')
      setData(result)
    }).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Unable to load your dashboard.'))
  }, [])

  const activeTasks = useMemo(() => data?.tasks.filter((task) => !task.done && `${task.title} ${task.course}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => a.dueDate.localeCompare(b.dueDate)) ?? [], [data, query])
  const nextDeadline = activeTasks[0]

  return <AppShell active="overview"><div className="mx-auto max-w-6xl"><div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700">Your workspace</p><h1 className="mt-3 text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">Make room for what matters.</h1><p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">A calm, data-backed view of your deadlines and shared work.</p></div><Link href="/tasks" className="w-fit rounded-xl bg-[#193247] px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#2c4a61]">Manage tasks →</Link></div>

    {error && <div role="alert" className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"><p className="font-bold">We could not load your dashboard.</p><p className="mt-1">{error}</p><button type="button" onClick={() => window.location.reload()} className="mt-3 font-bold underline">Try again</button></div>}
    {!data && !error && <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading your workspace…</div>}
    {data && <><div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Active tasks" value={data.stats.activeTasks} detail="to work through this week" /><StatCard label="Completed" value={data.stats.completedTasks} detail={`${data.stats.completionPercent}% of your task list`} /><StatCard label="High priority" value={data.stats.highPriorityTasks} detail="items need focus soon" /><StatCard label="Projects" value={data.projects.length} detail="active collaborations" /></div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.2fr_.8fr]"><section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Your workload</p><h2 className="mt-2 text-xl font-semibold">Upcoming tasks</h2></div><label className="sr-only" htmlFor="dashboard-search">Search tasks</label><input id="dashboard-search" value={query} onChange={(event) => setQuery(event.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100" placeholder="Search tasks" /></div>{activeTasks.length ? <ul className="mt-4">{activeTasks.slice(0, 5).map((task) => <TaskRow key={task.id} task={task} />)}</ul> : <div className="mt-5 rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500"><p className="font-semibold">No upcoming tasks found.</p><p className="mt-1">Try clearing your search or add a task.</p></div>}</section>

        <section className="rounded-2xl bg-[#193247] p-6 text-white shadow-xl shadow-[#193247]/10"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#9bcbd0]">Next deadline</p>{nextDeadline ? <><p className="mt-5 text-4xl font-semibold tracking-[-0.06em]">{formatDate(nextDeadline.dueDate)}</p><p className="mt-3 text-sm font-semibold">{nextDeadline.title}</p><p className="mt-1 text-xs text-slate-300">{nextDeadline.course}</p></> : <p className="mt-5 text-lg font-semibold">You are all caught up.</p>}<div className="mt-8 h-2 rounded-full bg-white/10"><div className="h-full rounded-full bg-[#7ac6b6]" style={{ width: `${data.stats.completionPercent}%` }} /></div><div className="mt-2 flex justify-between text-[10px] text-slate-300"><span>Weekly completion</span><span>{data.stats.completionPercent}%</span></div></section></div>

      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Collaboration</p><h2 className="mt-2 text-xl font-semibold">Group projects</h2></div><Link href="/projects" className="text-xs font-bold text-teal-700 hover:underline">Manage projects →</Link></div>{data.projects.length ? <div className="mt-5 grid gap-3 md:grid-cols-2">{data.projects.map((project) => <article key={project.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"><div className="flex items-start justify-between gap-3"><div><p className="text-sm font-bold">{project.name}</p><p className="mt-1 text-xs text-slate-400">{project.course} · {project.members} collaborators</p></div><span className="text-sm font-bold">{project.progress}%</span></div><div className="mt-5 h-2 rounded-full bg-slate-200"><div className="h-full rounded-full bg-teal-500" style={{ width: `${project.progress}%` }} /></div><p className="mt-3 text-xs text-slate-500">{project.status}</p></article>)}</div> : <p className="mt-5 rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">No projects yet. Create your first shared space.</p>}</section></>}
  </div></AppShell>
}
