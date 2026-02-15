'use client'

import { useState } from 'react'
import { Bookmark } from './BookmarkManager'

interface BookmarkCardProps {
  bookmark: Bookmark
  onDelete: (id: string) => Promise<void>
  isLoading: boolean
}

export default function BookmarkCard({
  bookmark,
  onDelete,
  isLoading,
}: BookmarkCardProps) {
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    try {
      setDeleting(true)
      await onDelete(bookmark.id)
    } finally {
      setDeleting(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const getDomain = (url: string) => {
    try {
      return new URL(url).hostname
    } catch {
      return url
    }
  }

  return (
    <div className="bg-white rounded-lg shadow hover:shadow-md transition-shadow p-4">
      <div className="flex flex-col h-full">
        <a
          href={bookmark.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block mb-2"
        >
          <h3 className="text-lg font-semibold text-blue-600 hover:text-blue-800 truncate">
            {bookmark.title}
          </h3>
        </a>

        <p className="text-xs text-gray-500 mb-3 truncate">
          {getDomain(bookmark.url)}
        </p>

        <p className="text-xs text-gray-400 mb-4 flex-grow">
          {formatDate(bookmark.created_at)}
        </p>

        <div className="flex gap-2">
          <a
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 bg-blue-100 hover:bg-blue-200 text-blue-700 font-medium py-2 px-3 rounded text-center text-sm transition duration-200"
          >
            Open
          </a>

          <button
            onClick={handleDelete}
            disabled={deleting || isLoading}
            className="flex-1 bg-red-100 hover:bg-red-200 disabled:bg-gray-100 text-red-700 disabled:text-gray-400 font-medium py-2 px-3 rounded text-sm transition duration-200"
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}
