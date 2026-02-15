'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Session } from '@supabase/supabase-js'
import LoginPage from '@/components/LoginPage'
import BookmarkManager from '@/components/BookmarkManager'

export default function Home() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true
    let timeoutId: NodeJS.Timeout

    const initAuth = async () => {
      try {
        // Give Supabase time to process OAuth hash tokens
        await new Promise(resolve => setTimeout(resolve, 500))

        const { data: { session } } = await supabase.auth.getSession()
        if (isMounted) {
          console.log('Session retrieved:', session?.user?.email)
          setSession(session)
          setLoading(false)
        }
      } catch (error) {
        console.error('Error getting session:', error)
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    // Set up auth listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      console.log('Auth state changed:', _event, session?.user?.email)
      if (isMounted) {
        setSession(session)
        setLoading(false)
      }
    })

    // Then check session
    initAuth()

    // Timeout to prevent infinite loading
    timeoutId = setTimeout(() => {
      if (isMounted) {
        setLoading(false)
      }
    }, 5000)

    return () => {
      isMounted = false
      subscription?.unsubscribe()
      clearTimeout(timeoutId)
    }
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    )
  }

  return session ? <BookmarkManager session={session} /> : <LoginPage />
}
