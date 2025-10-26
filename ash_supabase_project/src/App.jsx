import React, { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import { loadStripe } from '@stripe/stripe-js'

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY)

export default function App(){
  const [user, setUser] = useState(null)
  const [view, setView] = useState('home')
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [file, setFile] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if(data?.session?.user) setUser(data.session.user)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    fetchListings()
    return () => { listener?.subscription?.unsubscribe() }
  }, [])

  async function fetchListings(){
    setLoading(true)
    const { data } = await supabase.from('listings').select('*').order('created_at', { ascending: false })
    if(data) setListings(data)
    setLoading(false)
  }

  async function signUp(e){
    e.preventDefault()
    const { error } = await supabase.auth.signUp({ email, password })
    if(error) return alert(error.message)
    setEmail(''); setPassword('')
    alert('Check your email for a verification link.')
  }

  async function signIn(e){
    e.preventDefault()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if(error) return alert(error.message)
    setEmail(''); setPassword('')
  }

  async function signInGoogle(){
    await supabase.auth.signInWithOAuth({ provider: 'google' })
  }

  async function signOutUser(){
    await supabase.auth.signOut()
    setUser(null)
  }

  async function postListing(e){
    e.preventDefault()
    if(!user) return alert('Sign in first')
    const title = e.target.title.value
    const description = e.target.description.value
    const pay = e.target.pay.value
    await supabase.from('listings').insert([{ title, description, pay, created_by: user.id }])
    e.target.reset()
    fetchListings()
  }

  async function uploadResume(e){
    e.preventDefault()
    if(!user) return alert('Sign in first')
    if(!file) return alert('Choose a file first')
    const filePath = `${user.id}/${Date.now()}_${file.name}`
    const { error: upErr } = await supabase.storage.from('resumes').upload(filePath, file, { cacheControl: '3600', upsert: false })
    if(upErr) return alert('Upload error: '+upErr.message)
    const { data } = await supabase.storage.from('resumes').getPublicUrl(filePath)
    await supabase.from('profiles').upsert([{ id: user.id, email: user.email, resume_url: data.publicUrl }])
    alert('Uploaded!')
    setFile(null)
  }

  async function startCheckout(){
    if(!user) return alert('Sign in first')
    try {
      const res = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      })
      const data = await res.json()
      const stripe = await stripePromise
      await stripe.redirectToCheckout({ sessionId: data.id })
    } catch (err) {
      alert('Error: '+err.message)
    }
  }

  return (
    <div className="min-h-screen">
      <header className="max-w-5xl mx-auto p-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">ASH | Academic Side Hustles</h1>
        <nav className="flex gap-3 items-center">
          <button onClick={()=> setView('home')}>Home</button>
          <button onClick={()=> setView('listings')}>Find Gigs</button>
          {user && <button onClick={()=> setView('dashboard')}>Dashboard</button>}
          {!user && <div className="flex items-center gap-2">
            <input className="border px-2 py-1" placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
            <input className="border px-2 py-1" placeholder="password" value={password} onChange={e=>setPassword(e.target.value)} />
            <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={signUp}>Sign up</button>
            <button className="bg-gray-200 px-3 py-1 rounded" onClick={signIn}>Sign in</button>
            <button className="bg-red-600 text-white px-3 py-1 rounded" onClick={signInGoogle}>Google</button>
          </div>}
          {user && <div className="flex items-center gap-2">
            <span className="text-sm">{user.email}</span>
            <button className="border rounded px-3 py-1" onClick={signOutUser}>Sign out</button>
          </div>}
        </nav>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        {view === 'home' && <Home />}
        {view === 'listings' && <Listings listings={listings} loading={loading} />}
        {view === 'dashboard' && <Dashboard user={user} setFile={setFile} uploadResume={uploadResume} startCheckout={startCheckout} />}
        <div className="mt-6 p-4 bg-white rounded">
          <h3 className="font-medium">Post a Listing</h3>
          <form onSubmit={postListing} className="space-y-2 mt-2">
            <input name="title" placeholder="Title" className="w-full border px-3 py-2" required />
            <textarea name="description" placeholder="Description" className="w-full border px-3 py-2" required />
            <input name="pay" placeholder="Pay (e.g. $20/hr)" className="w-full border px-3 py-2" />
            <button className="bg-black text-white px-3 py-1 rounded" type="submit">Post</button>
          </form>
        </div>
      </main>

      <footer className="border-t mt-12 py-6 text-center text-sm text-gray-500">© {new Date().getFullYear()} ASH</footer>
    </div>
  )
}

function Home(){ return (
  <section className="bg-white p-8 rounded shadow-sm">
    <h2 className="text-xl font-semibold mb-3">Turn academic skills into income & experience</h2>
    <p className="mb-4 text-gray-600">Short flexible gigs for students — tutoring, research, note-taking and more.</p>
  </section>
)}

function Listings({ listings, loading }){
  if(loading) return <div>Loading...</div>
  return (
    <div>
      <h2 className="text-lg font-medium mb-3">Available Gigs</h2>
      <div className="space-y-4">
        {listings.map(l=> (
          <div key={l.id} className="p-4 bg-white rounded border flex justify-between">
            <div>
              <h3 className="font-semibold">{l.title}</h3>
              <p className="text-sm text-gray-600">{l.description}</p>
              <div className="text-xs text-gray-500 mt-1">{l.pay}</div>
            </div>
            <button className="bg-black text-white px-3 py-1 rounded">Apply</button>
          </div>
        ))}
      </div>
    </div>
  )
}

function Dashboard({ user, setFile, uploadResume, startCheckout }){
  return (
    <div className="bg-white p-6 rounded shadow-sm">
      <h2 className="text-lg font-medium mb-2">My Dashboard</h2>
      <p>Email: {user?.email}</p>
      <div className="mt-4">
        <form onSubmit={uploadResume}>
          <label className="block mb-2 text-sm">Upload resume (PDF)</label>
          <input type="file" accept=".pdf,.doc,.docx" onChange={e=> setFile(e.target.files[0])} />
          <button className="mt-2 bg-green-600 text-white px-3 py-1 rounded" type="submit">Upload</button>
        </form>
      </div>
      <div className="mt-4">
        <button className="mt-3 bg-blue-600 text-white px-4 py-2 rounded" onClick={startCheckout}>Upgrade to Premium</button>
      </div>
    </div>
  )
}
