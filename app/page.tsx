import Link from 'next/link'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Stop wasting hours updating your CRM.
            <br />
            <span className="text-indigo-600">Let AI do it.</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
            CRM Autopilot watches your emails and meetings, extracts deal updates and next steps, 
            and pushes them to Salesforce, HubSpot, or Pipedrive automatically. 
            Your reps sell. Your CRM stays up to date.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/signup"
              className="bg-indigo-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-indigo-700 transition"
            >
              Start Free Trial
            </Link>
            <Link
              href="/login"
              className="bg-white text-indigo-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-50 transition border-2 border-indigo-600"
            >
              Sign In
            </Link>
          </div>
          <p className="text-sm text-gray-500 mt-4">14 days free • No credit card required</p>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-3 gap-12">
          <div className="bg-white p-8 rounded-xl shadow-lg">
            <div className="text-4xl mb-4">🤖</div>
            <h3 className="text-2xl font-bold mb-4">Auto-sync after every call</h3>
            <p className="text-gray-600">
              AI reads your meeting notes and follow-up emails, updates deal stages and tasks in your CRM.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg">
            <div className="text-4xl mb-4">🔌</div>
            <h3 className="text-2xl font-bold mb-4">Works with your stack</h3>
            <p className="text-gray-600">
              Gmail, Google Calendar, Salesforce, HubSpot, Pipedrive. 5-minute setup, no IT required.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg">
            <div className="text-4xl mb-4">💰</div>
            <h3 className="text-2xl font-bold mb-4">Affordable for small teams</h3>
            <p className="text-gray-600">
              $49/month for up to 5 reps. Not $1,200+/user/year like Clari or Gong.
            </p>
          </div>
        </div>
      </div>

      {/* Social Proof */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white p-8 rounded-xl shadow-lg">
          <blockquote className="text-xl text-gray-700 italic mb-4">
            "Our reps used to spend 2 hours/week on CRM updates. Now they don't touch it — 
            and our forecast accuracy went from 60% to 85%."
          </blockquote>
          <p className="text-gray-600 font-semibold">
            — Sarah M., Head of Sales, 8-person SaaS team
          </p>
        </div>
      </div>

      {/* Pricing */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-4xl font-bold text-center mb-12">Simple, team-based pricing</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-xl shadow-lg border-2 border-gray-200">
            <h3 className="text-2xl font-bold mb-4">Free</h3>
            <p className="text-4xl font-bold mb-6">$0<span className="text-lg text-gray-600">/month</span></p>
            <ul className="space-y-3 mb-8 text-gray-600">
              <li>✓ 1 user</li>
              <li>✓ 10 syncs/month</li>
              <li>✓ All integrations</li>
            </ul>
            <Link href="/signup" className="block text-center bg-gray-100 text-gray-800 px-6 py-3 rounded-lg font-semibold hover:bg-gray-200 transition">
              Get Started
            </Link>
          </div>

          <div className="bg-indigo-600 text-white p-8 rounded-xl shadow-xl transform scale-105">
            <div className="bg-yellow-400 text-indigo-900 text-xs font-bold px-3 py-1 rounded-full inline-block mb-4">
              MOST POPULAR
            </div>
            <h3 className="text-2xl font-bold mb-4">Pro</h3>
            <p className="text-4xl font-bold mb-6">$49<span className="text-lg opacity-90">/month</span></p>
            <ul className="space-y-3 mb-8 opacity-90">
              <li>✓ Up to 5 users</li>
              <li>✓ Unlimited syncs</li>
              <li>✓ Priority support</li>
            </ul>
            <Link href="/signup" className="block text-center bg-white text-indigo-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition">
              Start Free Trial
            </Link>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg border-2 border-gray-200">
            <h3 className="text-2xl font-bold mb-4">Team</h3>
            <p className="text-4xl font-bold mb-6">$99<span className="text-lg text-gray-600">/month</span></p>
            <ul className="space-y-3 mb-8 text-gray-600">
              <li>✓ Up to 10 users</li>
              <li>✓ Unlimited syncs</li>
              <li>✓ Priority support</li>
              <li>✓ Team analytics</li>
            </ul>
            <Link href="/signup" className="block text-center bg-gray-100 text-gray-800 px-6 py-3 rounded-lg font-semibold hover:bg-gray-200 transition">
              Start Free Trial
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-gray-600">
        <p>&copy; 2026 CRM Autopilot. Built with ❤️ for small sales teams.</p>
      </footer>
    </div>
  )
}
