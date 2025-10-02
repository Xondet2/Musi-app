"use client"

import type React from "react"

import { useState } from "react"
import { Search, Loader2, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { Song } from "@/components/music-player"

interface ItunesResult {
  trackId: number
  trackName: string
  artistName: string
  artworkUrl100: string
  previewUrl: string
}

interface ItunesSearchProps {
  onSongAdd: (song: Song) => void
}

export default function ItunesSearch({ onSongAdd }: ItunesSearchProps) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<ItunesResult[]>([])
  const [isSearching, setIsSearching] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    setIsSearching(true)

    try {
      const response = await fetch(`/api/itunes?q=${encodeURIComponent(query)}`)
      const data = await response.json()
      setResults(data.results || [])
    } catch (error) {
      console.error("Search error:", error)
      alert("Failed to search iTunes")
    } finally {
      setIsSearching(false)
    }
  }

  const handleAddSong = (result: ItunesResult) => {
    const song: Song = {
      id: `itunes-${result.trackId}`,
      title: result.trackName,
      artist: result.artistName,
      url: result.previewUrl,
      artwork: result.artworkUrl100,
      source: "itunes",
    }
    onSongAdd(song)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Search iTunes</CardTitle>
        <CardDescription>Find and play 30-second previews</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSearch} className="flex gap-2">
          <Input
            placeholder="Search for songs..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={isSearching}
          />
          <Button type="submit" disabled={isSearching}>
            {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          </Button>
        </form>

        {results.length > 0 && (
          <ScrollArea className="h-96">
            <div className="space-y-2">
              {results.map((result) => (
                <div
                  key={result.trackId}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors"
                >
                  <img
                    src={result.artworkUrl100 || "/placeholder.svg"}
                    alt={result.trackName}
                    className="w-12 h-12 rounded object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{result.trackName}</p>
                    <p className="text-sm text-muted-foreground truncate">{result.artistName}</p>
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => handleAddSong(result)} className="shrink-0">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
