import { google } from 'googleapis'
import { EmailThread } from '@/types'

export function createGmailClient(accessToken: string) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  )

  oauth2Client.setCredentials({
    access_token: accessToken,
  })

  return google.gmail({ version: 'v1', auth: oauth2Client })
}

export async function getRecentEmails(
  accessToken: string,
  minutesAgo: number = 15
): Promise<EmailThread[]> {
  const gmail = createGmailClient(accessToken)

  const afterTimestamp = Math.floor(Date.now() / 1000) - minutesAgo * 60

  try {
    const response = await gmail.users.messages.list({
      userId: 'me',
      q: `after:${afterTimestamp} -label:spam -label:trash`,
      maxResults: 50,
    })

    const messages = response.data.messages || []
    const threads: EmailThread[] = []

    for (const message of messages) {
      if (!message.id) continue

      const msg = await gmail.users.messages.get({
        userId: 'me',
        id: message.id,
        format: 'full',
      })

      const headers = msg.data.payload?.headers || []
      const subject =
        headers.find((h) => h.name === 'Subject')?.value || 'No Subject'
      const from = headers.find((h) => h.name === 'From')?.value || ''
      const to = headers.find((h) => h.name === 'To')?.value || ''

      const participants = [
        ...new Set([from, to].map((e) => extractEmail(e)).filter(Boolean)),
      ]

      let body = ''
      if (msg.data.payload?.parts) {
        const textPart = msg.data.payload.parts.find(
          (p) => p.mimeType === 'text/plain'
        )
        if (textPart?.body?.data) {
          body = Buffer.from(textPart.body.data, 'base64').toString('utf-8')
        }
      } else if (msg.data.payload?.body?.data) {
        body = Buffer.from(msg.data.payload.body.data, 'base64').toString(
          'utf-8'
        )
      }

      threads.push({
        id: message.id,
        subject,
        participants,
        lastMessageDate: new Date(
          parseInt(msg.data.internalDate || '0')
        ).toISOString(),
        snippet: msg.data.snippet || '',
        body,
      })
    }

    return threads
  } catch (error) {
    console.error('Error fetching Gmail messages:', error)
    throw error
  }
}

function extractEmail(str: string): string {
  const match = str.match(/<(.+?)>/)
  return match ? match[1] : str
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
