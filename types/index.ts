export type CRMType = 'salesforce' | 'hubspot' | 'pipedrive'

export type ConnectionType = 'gmail' | 'calendar' | 'crm'

export interface Connection {
  id: string
  user_id: string
  type: ConnectionType
  crm_type?: CRMType
  access_token?: string
  refresh_token?: string
  expires_at?: string
  connected_at: string
  metadata?: Record<string, any>
}

export interface SyncLog {
  id: string
  user_id: string
  source: 'email' | 'calendar'
  action: string
  summary: string
  crm_record_id?: string
  crm_record_type?: string
  synced_at: string
  metadata?: Record<string, any>
}

export interface Settings {
  id: string
  user_id: string
  auto_sync_enabled: boolean
  sync_frequency_minutes: number
  email_filter: 'all' | 'contacts_only'
}

export interface ExtractedData {
  dealStageChange?: string
  nextSteps?: string[]
  meetingNotes?: string
  contactUpdates?: Record<string, any>
  sentiment?: 'positive' | 'neutral' | 'negative'
}

export interface EmailThread {
  id: string
  subject: string
  participants: string[]
  lastMessageDate: string
  snippet: string
  body?: string
}

export interface CalendarEvent {
  id: string
  summary: string
  participants: string[]
  startTime: string
  endTime: string
  description?: string
}
