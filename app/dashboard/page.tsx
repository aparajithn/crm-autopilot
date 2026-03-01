'use client'

import { useEffect, useState } from 'react'
import { createSupabaseClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import type { Connection, SyncLog } from '@/types'

export default function DashboardPage() {
  const [connections, setConnections] = useState<Connection[]>([])
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createSupabaseClient()

  useEffect(() => {
    checkAuth()
    loadData()
  }, [])

  async function checkAuth() {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      router.push('/login')
    }
  }

  async function loadData() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Load connections
      const { data: conns } = await supabase
        .from('connections')
        .select('*')
        .eq('user_id', user.id)
      setConnections(conns || [])

      // Load sync logs
      const { data: logs } = await supabase
        .from('sync_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('synced_at', { ascending: false })
        .limit(10)
      setSyncLogs(logs || [])
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/')
  }

  const gmailConnected = connections.some((c) => c.type === 'gmail')
  const calendarConnected = connections.some((c) => c.type === 'calendar')
  const crmConnected = connections.some((c) => c.type === 'crm')

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">CRM Autopilot</h1>
          <button
            onClick={handleSignOut}
            className="text-gray-600 hover:text-gray-900"
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Connection Status */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold mb-6">Connection Status</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <div className={`p-4 rounded-lg ${gmailConnected ? 'bg-green-50 border-2 border-green-500' : 'bg-gray-50 border-2 border-gray-300'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold">Gmail</span>
                <span>{gmailConnected ? '✅' : '❌'}</span>
              </div>
              {!gmailConnected && (
                <Link
                  href="/dashboard/connections?type=gmail"
                  className="text-sm text-indigo-600 hover:underline"
                >
                  Connect →
                </Link>
              )}
            </div>

            <div className={`p-4 rounded-lg ${calendarConnected ? 'bg-green-50 border-2 border-green-500' : 'bg-gray-50 border-2 border-gray-300'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold">Google Calendar</span>
                <span>{calendarConnected ? '✅' : '❌'}</span>
              </div>
              {!calendarConnected && (
                <Link
                  href="/dashboard/connections?type=calendar"
                  className="text-sm text-indigo-600 hover:underline"
                >
                  Connect →
                </Link>
              )}
            </div>

            <div className={`p-4 rounded-lg ${crmConnected ? 'bg-green-50 border-2 border-green-500' : 'bg-gray-50 border-2 border-gray-300'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold">CRM (Pipedrive)</span>
                <span>{crmConnected ? '✅' : '❌'}</span>
              </div>
              {!crmConnected && (
                <Link
                  href="/dashboard/connections?type=crm"
                  className="text-sm text-indigo-600 hover:underline"
                >
                  Connect →
                </Link>
              )}
            </div>
          </div>

          {!gmailConnected || !calendarConnected || !crmConnected ? (
            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                ⚠️ Complete all connections to enable auto-sync
              </p>
            </div>
          ) : (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-800">
                ✓ All systems connected! Auto-sync is active.
              </p>
            </div>
          )}
        </div>

        {/* Recent Syncs */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-6">Recent Activity</h2>
          {syncLogs.length === 0 ? (
            <p className="text-gray-500">No sync activity yet. Connect your accounts to get started.</p>
          ) : (
            <div className="space-y-4">
              {syncLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{log.summary}</p>
                    <p className="text-sm text-gray-600">
                      Source: {log.source} • {log.action}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(log.synced_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
