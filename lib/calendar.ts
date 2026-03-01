import { google } from 'googleapis'
import { CalendarEvent } from '@/types'

export function createCalendarClient(accessToken: string) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  )

  oauth2Client.setCredentials({
    access_token: accessToken,
  })

  return google.calendar({ version: 'v3', auth: oauth2Client })
}

export async function getRecentEvents(
  accessToken: string,
  minutesAgo: number = 15
): Promise<CalendarEvent[]> {
  const calendar = createCalendarClient(accessToken)

  const timeMin = new Date(Date.now() - minutesAgo * 60 * 1000).toISOString()
  const timeMax = new Date().toISOString()

  try {
    const response = await calendar.events.list({
      calendarId: 'primary',
      timeMin,
      timeMax,
      singleEvents: true,
      orderBy: 'startTime',
    })

    const events = response.data.items || []
    const calendarEvents: CalendarEvent[] = []

    for (const event of events) {
      if (!event.id || !event.summary) continue

      const attendees = event.attendees || []
      const participants = attendees
        .map((a) => a.email)
        .filter((e): e is string => Boolean(e))

      calendarEvents.push({
        id: event.id,
        summary: event.summary,
        participants,
        startTime: event.start?.dateTime || event.start?.date || '',
        endTime: event.end?.dateTime || event.end?.date || '',
        description: event.description || '',
      })
    }

    return calendarEvents
  } catch (error) {
    console.error('Error fetching calendar events:', error)
    throw error
  }
}

export async function exchangeCodeForTokens(code: string) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  )

  const { tokens } = await oauth2Client.getToken(code)
  return tokens
}
