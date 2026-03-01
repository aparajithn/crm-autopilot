const fs = require('fs')

const sql = fs.readFileSync('./supabase/migrations/001_initial_schema.sql', 'utf-8')

const requestBody = JSON.stringify({ query: sql })

const headers = {
  'Authorization': `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`,
  'Content-Type': 'application/json'
}

const url = `https://api.supabase.com/v1/projects/${process.env.SUPABASE_PROJECT_REF}/database/query`

fetch(url, {
  method: 'POST',
  headers,
  body: requestBody
})
  .then(res => res.json())
  .then(data => {
    console.log('Migration result:', JSON.stringify(data, null, 2))
    if (data.error) {
      process.exit(1)
    }
  })
  .catch(err => {
    console.error('Migration failed:', err)
    process.exit(1)
  })
