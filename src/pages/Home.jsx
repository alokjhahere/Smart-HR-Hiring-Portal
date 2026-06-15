import React, { useState, useEffect } from 'react'
import { supabase } from '../services/supabase'
import { Briefcase, MapPin, Search, Tag, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'

export const Home = () => {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDept, setSelectedDept] = useState('All')
  
  const { isAuthenticated, role } = useAuth()

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const { data, error } = await supabase
          .from('jobs')
          .select('*')
          .eq('status', 'active')
          .order('created_at', { ascending: false })

        if (error) throw error
        setJobs(data || [])
      } catch (err) {
        console.error('Error fetching jobs:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchJobs()
  }, [])

  // Filter jobs
  const departments = ['All', ...new Set(jobs.map(j => j.department))]
  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          job.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesDept = selectedDept === 'All' || job.department === selectedDept
    return matchesSearch && matchesDept
  })

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Hero section */}
      <div className="relative rounded-2xl overflow-hidden py-12 px-6 sm:px-12 bg-gradient-to-r from-purple-900/40 via-indigo-950/40 to-slate-900 border border-slate-800 text-center sm:text-left">
        <div className="max-w-2xl">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Find Your Dream Job At <span className="bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">SmartHR</span>
          </h1>
          <p className="mt-4 text-base text-slate-350 leading-relaxed">
            Apply to active job listings, take online screening assessments, and complete your interview rounds seamlessly within a single, unified portal.
          </p>
          <div className="mt-6 flex flex-wrap gap-4 justify-center sm:justify-start">
            {!isAuthenticated ? (
              <Link
                to="/signup"
                className="bg-purple-600 hover:bg-purple-500 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-lg hover:shadow-purple-500/20 active:scale-95 text-sm"
              >
                Join as Candidate
              </Link>
            ) : (
              <span className="text-xs uppercase tracking-wider bg-purple-500/10 border border-purple-500/30 text-purple-400 font-semibold px-3 py-1.5 rounded-full">
                Logged in as {role}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Jobs Search & Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <Search className="w-5 h-5" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search jobs by title or skills..."
            className="pl-10 w-full px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-850 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all text-sm"
          />
        </div>

        {/* Department Filters */}
        <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
          {departments.map(dept => (
            <button
              key={dept}
              onClick={() => setSelectedDept(dept)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                selectedDept === dept
                  ? 'bg-purple-600/20 border-purple-500/40 text-purple-300'
                  : 'bg-slate-900 border-slate-850 text-slate-400 hover:text-slate-200'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
      </div>

      {/* Jobs Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-sm">Fetching job positions...</p>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-slate-800 rounded-2xl">
          <Briefcase className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-350">No jobs found</h3>
          <p className="text-sm text-slate-500 mt-1">Try modifying your keyword search or selected filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJobs.map(job => (
            <div
              key={job.id}
              className="glass-card hover:border-slate-700/80 transition-all duration-300 rounded-xl p-6 flex flex-col justify-between group hover:-translate-y-1 relative"
            >
              <div>
                {/* Meta details */}
                <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold mb-3">
                  <span className="flex items-center gap-1 bg-slate-900 border border-slate-850 px-2 py-0.5 rounded-full text-slate-400">
                    <Tag className="w-3 h-3 text-purple-400" />
                    {job.department}
                  </span>
                  <span>{new Date(job.created_at).toLocaleDateString()}</span>
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold text-white group-hover:text-purple-400 transition-colors">
                  {job.title}
                </h3>

                {/* Location */}
                <p className="text-xs text-slate-450 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  {job.location}
                </p>

                {/* Description */}
                <p className="text-sm text-slate-400 mt-4 line-clamp-3 leading-relaxed">
                  {job.description}
                </p>
              </div>

              {/* Action Button */}
              <div className="mt-6 pt-4 border-t border-slate-900 flex items-center justify-end">
                <Link
                  to={`/jobs/${job.id}`}
                  className="flex items-center gap-1.5 text-xs font-bold text-purple-400 hover:text-purple-300 transition-colors"
                >
                  View details
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
