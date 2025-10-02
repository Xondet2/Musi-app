"use client"

import { Music2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import type { Song } from "@/components/music-player"

interface PlaylistProps {
  songs: Song[]
  currentSong: Song | null
  onSongSelect: (song: Song) => void
}

export default function Playlist({ songs, currentSong, onSongSelect }: PlaylistProps) {
  if (songs.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Playlist</CardTitle>
          <CardDescription>Your music library is empty</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Music2 className="h-12 w-12 mb-4" />
            <p>Upload MP3 files or search iTunes to get started</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Playlist</CardTitle>
        <CardDescription>{songs.length} songs</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          <div className="space-y-1">
            {songs.map((song) => (
              <button
                key={song.id}
                onClick={() => onSongSelect(song)}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-lg transition-colors text-left",
                  currentSong?.id === song.id ? "bg-primary/20 border border-primary" : "hover:bg-muted",
                )}
              >
                {song.artwork ? (
                  <img
                    src={song.artwork || "/placeholder.svg"}
                    alt={song.title}
                    className="w-12 h-12 rounded object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded bg-muted flex items-center justify-center">
                    <Music2 className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{song.title}</p>
                  <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
                </div>
                <div className="text-xs text-muted-foreground">
                  {song.source === "itunes" ? "30s preview" : "Local"}
                </div>
              </button>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
