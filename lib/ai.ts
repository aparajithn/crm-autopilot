import OpenAI from 'openai'
import { ExtractedData } from '@/types'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function extractDealUpdates(
  emailBody: string,
  subject: string,
  participants: string[]
): Promise<ExtractedData> {
  const prompt = `You are an AI assistant that extracts structured CRM data from sales emails and meeting notes.

Email Subject: ${subject}
Participants: ${participants.join(', ')}

Email Body:
${emailBody}

Extract the following information:
1. Deal stage change (e.g., "Proposal Sent", "Negotiation", "Closed Won", "Closed Lost") - only if explicitly mentioned or strongly implied
2. Next steps or action items mentioned (specific tasks with deadlines if mentioned)
3. Meeting notes summary (key discussion points, decisions made)
4. Any contact updates (new phone numbers, job titles, new stakeholders mentioned)
5. Overall sentiment (positive, neutral, or negative)

Return your response as a JSON object with this structure:
{
  "dealStageChange": "stage name or null",
  "nextSteps": ["action item 1", "action item 2"],
  "meetingNotes": "summary of key points",
  "contactUpdates": {},
  "sentiment": "positive|neutral|negative"
}

If any field is not applicable or not mentioned, use null or empty array as appropriate.`

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are a CRM automation assistant that extracts structured data from sales communications. Always respond with valid JSON only.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    })

    const result = completion.choices[0].message.content
    if (!result) {
      throw new Error('No response from OpenAI')
    }

    const extracted: ExtractedData = JSON.parse(result)
    return extracted
  } catch (error) {
    console.error('Error extracting deal updates:', error)
    throw error
  }
}

export async function extractCalendarNotes(
  eventSummary: string,
  eventDescription: string,
  participants: string[]
): Promise<ExtractedData> {
  const prompt = `You are an AI assistant that extracts CRM-relevant information from calendar events.

Event Title: ${eventSummary}
Participants: ${participants.join(', ')}
Description: ${eventDescription || 'No description provided'}

Extract:
1. Was this a sales call/meeting? (ignore internal meetings, 1:1s with colleagues)
2. If yes, extract any deal updates, next steps, or notes that should be logged in a CRM
3. Sentiment of the meeting (positive, neutral, negative)

Return JSON:
{
  "dealStageChange": null,
  "nextSteps": [],
  "meetingNotes": "brief summary if sales-related, or null",
  "sentiment": "positive|neutral|negative"
}`

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are a CRM automation assistant. Extract CRM-relevant data from calendar events. Return JSON only.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    })

    const result = completion.choices[0].message.content
    if (!result) {
      throw new Error('No response from OpenAI')
    }

    return JSON.parse(result)
  } catch (error) {
    console.error('Error extracting calendar notes:', error)
    throw error
  }
}
