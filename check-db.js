const query = `
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_type = 'BASE TABLE';
`

const requestBody = JSON.stringify({ query })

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
    console.log('Tables:', JSON.stringify(data, null, 2))
  })
  .catch(err => {
    console.error('Query failed:', err)
  })
