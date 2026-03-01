export interface PipedriveConfig {
  apiToken: string
  companyDomain: string
}

export class PipedriveClient {
  private apiToken: string
  private baseUrl: string

  constructor(config: PipedriveConfig) {
    this.apiToken = config.apiToken
    this.baseUrl = `https://${config.companyDomain}.pipedrive.com/api/v1`
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseUrl}${endpoint}${
      endpoint.includes('?') ? '&' : '?'
    }api_token=${this.apiToken}`

    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })

    if (!response.ok) {
      throw new Error(`Pipedrive API error: ${response.statusText}`)
    }

    return response.json()
  }

  async findPersonByEmail(email: string) {
    const result = await this.request(`/persons/search?term=${encodeURIComponent(email)}&fields=email`)
    return result.data?.items?.[0]?.item || null
  }

  async findDealsByPerson(personId: number) {
    const result = await this.request(`/persons/${personId}/deals`)
    return result.data || []
  }

  async createActivity(data: {
    subject: string
    type: string
    note?: string
    deal_id?: number
    person_id?: number
    done: boolean
  }) {
    const result = await this.request('/activities', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return result.data
  }

  async updateDeal(dealId: number, data: { stage_id?: number; status?: string }) {
    const result = await this.request(`/deals/${dealId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
    return result.data
  }

  async addNote(data: { content: string; deal_id?: number; person_id?: number }) {
    const result = await this.request('/notes', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return result.data
  }

  async createActivityTask(data: {
    subject: string
    due_date: string
    person_id?: number
    deal_id?: number
  }) {
    const result = await this.request('/activities', {
      method: 'POST',
      body: JSON.stringify({
        ...data,
        type: 'task',
        done: false,
      }),
    })
    return result.data
  }

  async getStages() {
    const result = await this.request('/stages')
    return result.data || []
  }

  async findStageByName(stageName: string) {
    const stages = await this.getStages()
    return stages.find(
      (s: any) => s.name.toLowerCase() === stageName.toLowerCase()
    )
  }
}

export async function syncEmailToPipedrive(
  client: PipedriveClient,
  email: string,
  extractedData: {
    dealStageChange?: string
    nextSteps?: string[]
    meetingNotes?: string
  }
) {
  // Find person by email
  const person = await client.findPersonByEmail(email)
  if (!person) {
    console.log(`No Pipedrive contact found for ${email}`)
    return null
  }

  // Find active deals for this person
  const deals = await client.findDealsByPerson(person.id)
  const activeDeal = deals.find((d: any) => d.status === 'open')

  const results = []

  // Update deal stage if mentioned
  if (extractedData.dealStageChange && activeDeal) {
    const stage = await client.findStageByName(extractedData.dealStageChange)
    if (stage) {
      await client.updateDeal(activeDeal.id, { stage_id: stage.id })
      results.push({
        action: 'updated_deal_stage',
        summary: `Updated deal stage to "${extractedData.dealStageChange}"`,
        crm_record_id: activeDeal.id.toString(),
        crm_record_type: 'deal',
      })
    }
  }

  // Add meeting notes
  if (extractedData.meetingNotes) {
    await client.addNote({
      content: extractedData.meetingNotes,
      person_id: person.id,
      deal_id: activeDeal?.id,
    })
    results.push({
      action: 'added_note',
      summary: 'Added meeting notes',
      crm_record_id: activeDeal?.id?.toString() || person.id.toString(),
      crm_record_type: activeDeal ? 'deal' : 'person',
    })
  }

  // Create tasks for next steps
  if (extractedData.nextSteps && extractedData.nextSteps.length > 0) {
    for (const step of extractedData.nextSteps) {
      await client.createActivityTask({
        subject: step,
        due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split('T')[0],
        person_id: person.id,
        deal_id: activeDeal?.id,
      })
    }
    results.push({
      action: 'created_tasks',
      summary: `Created ${extractedData.nextSteps.length} task(s)`,
      crm_record_id: activeDeal?.id?.toString() || person.id.toString(),
      crm_record_type: activeDeal ? 'deal' : 'person',
    })
  }

  // Log email activity
  await client.createActivity({
    subject: 'Email communication',
    type: 'email',
    note: extractedData.meetingNotes || 'Email logged by CRM Autopilot',
    person_id: person.id,
    deal_id: activeDeal?.id,
    done: true,
  })

  return results
}
