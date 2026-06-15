import React, { useState, useEffect } from 'react'
import { supabase } from '../services/supabase'
import { useAuth } from '../context/AuthContext'
import { Briefcase, Users, Calendar, Plus, FileText, ChevronRight, LayoutDashboard } from 'lucide-react'
import { Link } from 'react-router-dom'

export const HRDashboard = () => {
  const [stats, setStats] = useState({ jobs: 0, applicants: 0, interviews: 0 })
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch jobs count and details
        const { data: jobsList, error: jobsErr } = await supabase
          .from('jobs')
          .select('*')
          .order('created_at', { ascending: false })

        if (jobsErr) throw jobsErr
        setJobs(jobsList || [])

        // Fetch applications
        const { data: appsList, error: appsErr } = await supabase
          .from('applications')
          .select('*')

        if (appsErr) throw appsErr
        
        // Fetch interviews
        const { data: interviewsList, error: intsErr } = await supabase
          .from('interviews')
          .select('*')

        if (intsErr) throw intsErr

        setStats({
          jobs: jobsList?.length || 0,
          applicants: appsList?.length || 0,
          interviews: interviewsList?.length || 0
        })

      } catch (err) {
        console.error('Error fetching dashboard statistics:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <LayoutDashboard className="w-6 h-6 text-purple-500" />
            Recruiter Workspace
          </h2>
          <p className="text-sm text-slate-400">Review open jobs, applicant pipelines, and scorecards.</p>
        </div>
        <Link
          to="/admin/jobs/new"
          className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-semibold px-4 py-2.5 rounded-xl transition-all shadow-md text-sm active:scale-95 self-start"
        >
          <Plus className="w-4 h-4" />
          Create Job Post
        </Link>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-card rounded-xl p-5 border border-slate-850 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-black text-white">{stats.jobs}</p>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Job Posts</p>
          </div>
        </div>

        <div className="glass-card rounded-xl p-5 border border-slate-850 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-blue-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-black text-white">{stats.applicants}</p>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Applicants</p>
          </div>
        </div>

        <div className="glass-card rounded-xl p-5 border border-slate-850 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-500/10 border border-green-500/25 flex items-center justify-center text-green-400">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-black text-white">{stats.interviews}</p>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Scheduled Rounds</p>
          </div>
        </div>
      </div>

      {/* Job list table/section */}
      <div className="glass-card rounded-xl border border-slate-850 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-900 bg-slate-900/30">
          <h3 className="font-bold text-white text-base">Active Positions</h3>
        </div>
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-10 text-slate-500">
            <div className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-xs">Loading listings...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <p className="text-sm">No job positions listed yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-900">
            {jobs.map((job) => (
              <div key={job.id} className="p-6 flex items-center justify-between hover:bg-slate-900/10 transition-colors">
                <div>
                  <h4 className="font-bold text-white text-base">{job.title}</h4>
                  <div className="flex gap-4 text-xs text-slate-550 mt-1 font-semibold">
                    <span>{job.department}</span>
                    <span>•</span>
                    <span>{job.location}</span>
                    <span>•</span>
                    <span className="text-green-400">{job.status}</span>
                  </div>
                </div>
                <Link
                  to={`/admin/jobs/${job.id}`}
                  className="p-2 text-slate-450 hover:text-white rounded-lg hover:bg-slate-850 transition-all"
                >
                  <ChevronRight className="w-5 h-5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
