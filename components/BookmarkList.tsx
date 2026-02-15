'use client'

import { Bookmark } from './BookmarkManager'
import BookmarkCard from './BookmarkCard'

interface BookmarkListProps {
  bookmarks: Bookmark[]
  onDelete: (id: string) => Promise<void>
  isLoading: boolean
}

export default function BookmarkList({
  bookmarks,
  onDelete,
  isLoading,
}: BookmarkListProps) {
  if (bookmarks.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg shadow">
        <p className="text-gray-600">No bookmarks yet. Add your first bookmark above!</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {bookmarks.map((bookmark) => (
        <BookmarkCard
          key={bookmark.id}
          bookmark={bookmark}
          onDelete={onDelete}
          isLoading={isLoading}
        />
      ))}
    </div>
  )
}
