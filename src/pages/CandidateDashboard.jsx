import React, { useState, useEffect } from 'react'
import { supabase } from '../services/supabase'
import { useAuth } from '../context/AuthContext'
import { FileText, Briefcase, Calendar, CheckCircle, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'

export const CandidateDashboard = () => {
  const { user } = useAuth()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchApplications = async () => {
      if (!user) return
      try {
        const { data, error } = await supabase
          .from('applications')
          .select('*')
          .eq('candidate_id', user.id)
          .order('created_at', { ascending: false })

        if (error) throw error
        setApplications(data || [])
      } catch (err) {
        console.error('Error fetching applications:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchApplications()
  }, [user])

  const getStatusColor = (status) => {
    switch (status) {
      case 'applied':
        return 'bg-blue-500/10 border-blue-500/30 text-blue-400'
      case 'screening':
        return 'bg-amber-500/10 border-amber-500/30 text-amber-400'
      case 'interview':
        return 'bg-purple-500/10 border-purple-500/30 text-purple-400'
      case 'offered':
        return 'bg-green-500/10 border-green-500/30 text-green-400'
      case 'rejected':
        return 'bg-red-500/10 border-red-500/30 text-red-400'
      default:
        return 'bg-slate-500/10 border-slate-500/30 text-slate-400'
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">My Job Applications</h2>
        <p className="text-sm text-slate-400">Track and monitor the status of your applications.</p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-12 text-slate-450">
          <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-sm">Fetching applications...</p>
        </div>
      ) : applications.length === 0 ? (
        <div className="text-center py-16 glass border border-slate-800 rounded-2xl">
          <FileText className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-350">No applications yet</h3>
          <p className="text-sm text-slate-500 mt-1 mb-6">You haven't applied to any job positions.</p>
          <Link
            to="/"
            className="bg-purple-600 hover:bg-purple-500 text-white font-semibold px-5 py-2.5 rounded-xl transition-all shadow-md text-sm active:scale-95"
          >
            Find a Job
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="glass-card rounded-xl p-5 border border-slate-850 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400 shrink-0">
                  <Briefcase className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Application #{app.id}</h3>
                  <p className="text-xs text-slate-400 mt-1">Submitted on {new Date(app.created_at).toLocaleDateString()}</p>
                  <p className="text-xs text-slate-500 truncate max-w-[250px] mt-0.5">Resume: {app.resume_url?.split('/').pop() || 'document.pdf'}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase border ${getStatusColor(app.status)}`}>
                  {app.status}
                </span>

                {app.status === 'interview' && (
                  <span className="flex items-center gap-1 text-xs text-purple-400 font-medium bg-purple-500/5 px-2 py-1 rounded-lg border border-purple-500/10">
                    <Calendar className="w-3.5 h-3.5" />
                    Round Scheduled
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
