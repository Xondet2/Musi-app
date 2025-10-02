"use client"

import { useState, useRef, useEffect } from "react"
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import UploadSection from "@/components/upload-section"
import ItunesSearch from "@/components/itunes-search"
import Playlist from "@/components/playlist"

export interface Song {
  id: string
  title: string
  artist: string
  url: string
  artwork?: string
  duration?: number
  source: "local" | "itunes"
}

export default function MusicPlayer() {
  const [songs, setSongs] = useState<Song[]>([])
  const [currentSong, setCurrentSong] = useState<Song | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [isMuted, setIsMuted] = useState(false)

  const audioRef = useRef<HTMLAudioElement>(null)

  // Load songs from Blob storage on mount
  useEffect(() => {
    loadSongs()
  }, [])

  const loadSongs = async () => {
    try {
      const response = await fetch("/api/songs")
      const data = await response.json()
      if (data.songs) {
        setSongs(data.songs)
      }
    } catch (error) {
      console.error("Error loading songs:", error)
    }
  }

  const handleSongUpload = (newSong: Song) => {
    setSongs((prev) => [...prev, newSong])
  }

  const handleItunesSongAdd = (song: Song) => {
    setSongs((prev) => [...prev, song])
  }

  const playSong = (song: Song) => {
    setCurrentSong(song)
    setIsPlaying(true)
  }

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        audioRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const playNext = () => {
    if (!currentSong || songs.length === 0) return
    const currentIndex = songs.findIndex((s) => s.id === currentSong.id)
    const nextIndex = (currentIndex + 1) % songs.length
    playSong(songs[nextIndex])
  }

  const playPrevious = () => {
    if (!currentSong || songs.length === 0) return
    const currentIndex = songs.findIndex((s) => s.id === currentSong.id)
    const prevIndex = currentIndex === 0 ? songs.length - 1 : currentIndex - 1
    playSong(songs[prevIndex])
  }

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime)
    }
  }

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration)
    }
  }

  const handleSeek = (value: number[]) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value[0]
      setCurrentTime(value[0])
    }
  }

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0]
    setVolume(newVolume)
    if (audioRef.current) {
      audioRef.current.volume = newVolume
    }
    if (newVolume === 0) {
      setIsMuted(true)
    } else {
      setIsMuted(false)
    }
  }

  const toggleMute = () => {
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.volume = volume
        setIsMuted(false)
      } else {
        audioRef.current.volume = 0
        setIsMuted(true)
      }
    }
  }

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00"
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, "0")}`
  }

  useEffect(() => {
    if (currentSong && audioRef.current) {
      audioRef.current.src = currentSong.url
      audioRef.current.play()
      setIsPlaying(true)
    }
  }, [currentSong])

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="border-b border-border bg-card px-6 py-4">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Music Player
        </h1>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
        {/* Left Panel - Upload & Search */}
        <div className="lg:w-96 border-b lg:border-b-0 lg:border-r border-border overflow-y-auto">
          <div className="p-6 space-y-6">
            <UploadSection onSongUpload={handleSongUpload} />
            <ItunesSearch onSongAdd={handleItunesSongAdd} />
          </div>
        </div>

        {/* Center - Now Playing & Playlist */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Now Playing */}
            {currentSong && (
              <div className="bg-card rounded-lg p-8 text-center">
                <div className="max-w-md mx-auto space-y-4">
                  {currentSong.artwork && (
                    <img
                      src={currentSong.artwork || "/placeholder.svg"}
                      alt={currentSong.title}
                      className="w-64 h-64 mx-auto rounded-lg shadow-2xl object-cover"
                    />
                  )}
                  <div>
                    <h2 className="text-2xl font-bold text-balance">{currentSong.title}</h2>
                    <p className="text-muted-foreground text-lg">{currentSong.artist}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Playlist */}
            <Playlist songs={songs} currentSong={currentSong} onSongSelect={playSong} />
          </div>
        </div>
      </div>

      {/* Player Controls */}
      <div className="border-t border-border bg-card px-6 py-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {/* Progress Bar */}
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground w-12 text-right">{formatTime(currentTime)}</span>
            <Slider
              value={[currentTime]}
              max={duration || 100}
              step={0.1}
              onValueChange={handleSeek}
              className="flex-1"
            />
            <span className="text-sm text-muted-foreground w-12">{formatTime(duration)}</span>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 w-48">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleMute}
                className="text-muted-foreground hover:text-foreground"
              >
                {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
              </Button>
              <Slider
                value={[isMuted ? 0 : volume]}
                max={1}
                step={0.01}
                onValueChange={handleVolumeChange}
                className="w-24"
              />
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={playPrevious}
                disabled={songs.length === 0}
                className="hover:bg-muted"
              >
                <SkipBack className="h-5 w-5" />
              </Button>
              <Button
                size="icon"
                onClick={togglePlayPause}
                disabled={!currentSong}
                className="h-12 w-12 rounded-full bg-primary hover:bg-accent"
              >
                {isPlaying ? (
                  <Pause className="h-6 w-6" fill="currentColor" />
                ) : (
                  <Play className="h-6 w-6" fill="currentColor" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={playNext}
                disabled={songs.length === 0}
                className="hover:bg-muted"
              >
                <SkipForward className="h-5 w-5" />
              </Button>
            </div>

            <div className="w-48" />
          </div>
        </div>
      </div>

      {/* Audio Element */}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={playNext}
      />
    </div>
  )
}
