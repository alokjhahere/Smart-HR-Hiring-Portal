import React, { useState, useEffect } from 'react'
import { supabase } from '../services/supabase'
import { useAuth } from '../context/AuthContext'
import { Calendar, User, FileText, CheckCircle, Video } from 'lucide-react'

export const InterviewerDashboard = () => {
  const { user } = useAuth()
  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchInterviews = async () => {
      if (!user) return
      try {
        const { data, error } = await supabase
          .from('interviews')
          .select('*')
          .eq('interviewer_id', user.id)
          .order('scheduled_at', { ascending: true })

        if (error) throw error
        setInterviews(data || [])
      } catch (err) {
        console.error('Error fetching interviews:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchInterviews()
  }, [user])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Assigned Interviews</h2>
        <p className="text-sm text-slate-400">Conduct technical reviews, attend video links, and submit evaluations.</p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-12 text-slate-450">
          <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-sm">Fetching scheduled reviews...</p>
        </div>
      ) : interviews.length === 0 ? (
        <div className="text-center py-16 glass border border-slate-800 rounded-2xl">
          <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-350">No interviews scheduled</h3>
          <p className="text-sm text-slate-500 mt-1">You do not have any pending candidate evaluation rounds assigned.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {interviews.map((int) => (
            <div
              key={int.id}
              className="glass-card rounded-xl p-5 border border-slate-850 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400 shrink-0">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Candidate Evaluation Round</h3>
                  <p className="text-xs text-slate-400 mt-1">Scheduled Date: {new Date(int.scheduled_at).toLocaleString()}</p>
                  {int.video_link && (
                    <a
                      href={int.video_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-purple-400 font-semibold mt-2 hover:underline"
                    >
                      <Video className="w-3.5 h-3.5" />
                      Join Meeting Link
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase border ${
                  int.status === 'completed'
                    ? 'bg-green-500/10 border-green-500/30 text-green-400'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                }`}>
                  {int.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
