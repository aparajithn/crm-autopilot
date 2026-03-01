import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase'
import { getRecentEmails } from '@/lib/gmail'
import { getRecentEvents } from '@/lib/calendar'
import { extractDealUpdates, extractCalendarNotes } from '@/lib/ai'
import { PipedriveClient, syncEmailToPipedrive } from '@/lib/crm/pipedrive'

export async function POST(request: NextRequest) {
  try {
    const supabase = createSupabaseServerClient()

    // Get all users with complete connections
    const { data: connections } = await supabase
      .from('connections')
      .select('*')

    if (!connections) {
      return NextResponse.json({ error: 'No connections found' }, { status: 404 })
    }

    // Group connections by user
    const userConnections: Record<string, any[]> = {}
    for (const conn of connections) {
      if (!userConnections[conn.user_id]) {
        userConnections[conn.user_id] = []
      }
      userConnections[conn.user_id].push(conn)
    }

    const results = []

    // Process each user
    for (const [userId, userConns] of Object.entries(userConnections)) {
      const gmailConn = userConns.find((c) => c.type === 'gmail')
      const calendarConn = userConns.find((c) => c.type === 'calendar')
      const crmConn = userConns.find((c) => c.type === 'crm')

      // Skip if not all connections are set up
      if (!gmailConn || !calendarConn || !crmConn) {
        continue
      }

      try {
        // Process emails
        const emails = await getRecentEmails(gmailConn.access_token, 15)
        
        for (const email of emails) {
          if (!email.body) continue

          // Extract deal updates using AI
          const extracted = await extractDealUpdates(
            email.body,
            email.subject,
            email.participants
          )

          // Skip if nothing meaningful extracted
          if (
            !extracted.dealStageChange &&
            !extracted.nextSteps?.length &&
            !extracted.meetingNotes
          ) {
            continue
          }

          // Sync to CRM
          if (crmConn.crm_type === 'pipedrive') {
            const pipedriveClient = new PipedriveClient({
              apiToken: crmConn.access_token,
              companyDomain: crmConn.metadata?.company_domain || '',
            })

            // Try to sync for each participant
            for (const participant of email.participants) {
              try {
                const syncResults = await syncEmailToPipedrive(
                  pipedriveClient,
                  participant,
                  extracted
                )

                if (syncResults) {
                  for (const result of syncResults) {
                    await supabase.from('sync_logs').insert({
                      user_id: userId,
                      source: 'email',
                      action: result.action,
                      summary: result.summary,
                      crm_record_id: result.crm_record_id,
                      crm_record_type: result.crm_record_type,
                      metadata: { email_subject: email.subject },
                    })
                  }
                  results.push({ userId, email: email.subject, synced: true })
                }
              } catch (error) {
                console.error(`Error syncing email for ${participant}:`, error)
              }
            }
          }
        }

        // Process calendar events
        const events = await getRecentEvents(calendarConn.access_token, 15)
        
        for (const event of events) {
          // Extract notes using AI
          const extracted = await extractCalendarNotes(
            event.summary,
            event.description || '',
            event.participants
          )

          // Skip if not sales-related
          if (!extracted.meetingNotes) {
            continue
          }

          // Sync to CRM
          if (crmConn.crm_type === 'pipedrive') {
            const pipedriveClient = new PipedriveClient({
              apiToken: crmConn.access_token,
              companyDomain: crmConn.metadata?.company_domain || '',
            })

            for (const participant of event.participants) {
              try {
                const syncResults = await syncEmailToPipedrive(
                  pipedriveClient,
                  participant,
                  extracted
                )

                if (syncResults) {
                  for (const result of syncResults) {
                    await supabase.from('sync_logs').insert({
                      user_id: userId,
                      source: 'calendar',
                      action: result.action,
                      summary: result.summary,
                      crm_record_id: result.crm_record_id,
                      crm_record_type: result.crm_record_type,
                      metadata: { event_summary: event.summary },
                    })
                  }
                  results.push({ userId, event: event.summary, synced: true })
                }
              } catch (error) {
                console.error(`Error syncing calendar event for ${participant}:`, error)
              }
            }
          }
        }
      } catch (error) {
        console.error(`Error processing user ${userId}:`, error)
        results.push({ userId, error: (error as Error).message })
      }
    }

    return NextResponse.json({ success: true, results })
  } catch (error) {
    console.error('Sync process error:', error)
    return NextResponse.json({ error: 'Sync failed' }, { status: 500 })
  }
}
