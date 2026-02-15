'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Session } from '@supabase/supabase-js'
import AddBookmarkForm from './AddBookmarkForm'
import BookmarkList from './BookmarkList'

export interface Bookmark {
  id: string
  url: string
  title: string
  created_at: string
}

export default function BookmarkManager({ session }: { session: Session }) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch bookmarks on component mount
  useEffect(() => {
    fetchBookmarks()
    setupRealtimeSubscription()
  }, [session?.user?.id])

  const fetchBookmarks = async () => {
    try {
      setLoading(true)
      setError(null)

      console.log('Fetching bookmarks for user:', session.user.id)

      const { data, error } = await supabase
        .from('bookmarks')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Query error:', error)
        throw error
      }
      
      console.log('Bookmarks fetched:', data)
      setBookmarks(data || [])
    } catch (err) {
      console.error('Error fetching bookmarks:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch bookmarks')
    } finally {
      setLoading(false)
    }
  }

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel(`bookmarks:${session.user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookmarks',
          filter: `user_id=eq.${session.user.id}`,
        },
        (payload: any) => {
          if (payload.eventType === 'INSERT') {
            setBookmarks((prev) => [payload.new, ...prev])
          } else if (payload.eventType === 'DELETE') {
            setBookmarks((prev) => prev.filter((b) => b.id !== payload.old.id))
          }
        }
      )
      .subscribe()

    return () => {
      channel.unsubscribe()
    }
  }

  const handleAddBookmark = async (url: string, title: string) => {
    try {
      console.log('Adding bookmark for user:', session.user.id)
      const { error } = await supabase.from('bookmarks').insert([
        {
          url,
          title,
          user_id: session.user.id,
        },
      ])

      if (error) {
        console.error('Insert error:', error)
        throw error
      }
      console.log('Bookmark added successfully')
      // No need to manually add - realtime subscription will handle it
    } catch (err) {
      console.error('Error adding bookmark:', err)
      setError(err instanceof Error ? err.message : 'Failed to add bookmark')
    }
  }

  const handleDeleteBookmark = async (id: string) => {
    try {
      const { error } = await supabase
        .from('bookmarks')
        .delete()
        .eq('id', id)
        .eq('user_id', session.user.id)

      if (error) throw error
      // No need to manually remove - realtime subscription will handle it
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete bookmark')
    }
  }

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to logout')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Smart Bookmark</h1>
            <p className="text-gray-600 text-sm mt-1">
              Welcome, {session.user.email}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded transition duration-200"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
            <button
              onClick={() => setError(null)}
              className="float-right font-bold cursor-pointer"
            >
              ×
            </button>
          </div>
        )}

        <AddBookmarkForm onAdd={handleAddBookmark} />

        {loading ? (
          <div className="text-center py-12">
            <div className="text-gray-600">Loading bookmarks...</div>
          </div>
        ) : (
          <BookmarkList
            bookmarks={bookmarks}
            onDelete={handleDeleteBookmark}
            isLoading={false}
          />
        )}
      </main>
    </div>
  )
}
