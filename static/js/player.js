let playlist = []
let currentIndex = -1
let isPlaying = false
let draggedElement = null
let isShuffled = false
let currentSongFavorite = false

// Elementos del DOM
const audioElement = document.getElementById("audio-element")
const playButton = document.getElementById("play-button")
const prevButton = document.getElementById("prev-button")
const nextButton = document.getElementById("next-button")
const progressInput = document.getElementById("progress-input")
const progressBarFill = document.getElementById("progress-bar-fill")
const progressCircle = document.getElementById("progress-circle")
const timeCurrent = document.getElementById("time-current")
const timeDuration = document.getElementById("time-duration")
const currentTrackName = document.getElementById("current-track-name")
const currentArtistName = document.getElementById("current-artist-name")
const artworkImg = document.getElementById("artwork-img")
const waveformCanvas = document.getElementById("waveform-canvas")

// Modales y paneles
const playlistBtn = document.getElementById("playlist-btn")
const playlistPanel = document.getElementById("playlist-panel")
const closePlaylist = document.getElementById("close-playlist")
const playlistItems = document.getElementById("playlist-items")
const totalSongs = document.getElementById("total-songs")

const searchBtn = document.getElementById("search-btn")
const searchModal = document.getElementById("search-modal")
const closeSearch = document.getElementById("close-search")
const searchInput = document.getElementById("search-input")
const searchResults = document.getElementById("search-results")

const uploadBtn = document.getElementById("upload-btn")
const uploadModal = document.getElementById("upload-modal")
const closeUpload = document.getElementById("close-upload")
const uploadDropZone = document.getElementById("upload-drop-zone")
const fileInput = document.getElementById("file-input")
const uploadStatus = document.getElementById("upload-status")

const shuffleBtn = document.getElementById("shuffle-btn")
const favoriteBtn = document.getElementById("favorite-btn")
const moreBtn = document.getElementById("more-btn")
const backBtn = document.querySelector(".back-btn")

const favoritesPanel = document.getElementById("favorites-panel")
const closeFavorites = document.getElementById("close-favorites")
const favoritesItems = document.getElementById("favorites-items")
const totalFavorites = document.getElementById("total-favorites")
const artworkPlaceholder = document.getElementById("artwork-placeholder")

async function loadPlaylist() {
  try {
    const response = await fetch("/api/songs")
    const data = await response.json()
    playlist = data.songs || []
    updatePlaylistUI()
    updateTotalSongs()
    updatePlayerUI()
    updateFavoritesUI()
  } catch (error) {
    console.error("[v0] Error loading playlist:", error)
  }
}

function updatePlaylistUI() {
  playlistItems.innerHTML = ""

  if (playlist.length === 0) {
    playlistItems.innerHTML =
      '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No hay canciones en la playlist</p>'
    return
  }

  playlist.forEach((song, index) => {
    const item = document.createElement("div")
    item.className = "playlist-item"
    item.draggable = true
    item.dataset.index = index
    item.dataset.songId = song.id

    const artwork = song.artwork
      ? `<img src="${song.artwork}" alt="${song.title}">`
      : `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/>
               </svg>`

    item.innerHTML = `
            <div class="drag-handle">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="18"/>
                    <line x1="3" y1="18" x2="21" y2="6"/>
                </svg>
            </div>
            <div class="playlist-item-artwork">${artwork}</div>
            <div class="playlist-item-info">
                <div class="playlist-item-title">${song.title}</div>
                <div class="playlist-item-artist">${song.artist}</div>
            </div>
            <button class="delete-btn" data-song-id="${song.id}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
            </button>
            ${song.favorite ? '<button class="favorite-btn active" data-song-id="${song.id}">★</button>' : '<button class="favorite-btn" data-song-id="${song.id}">★</button>'}
        `

    // Click para reproducir
    item.addEventListener("click", (e) => {
      if (!e.target.closest(".delete-btn") && !e.target.closest(".favorite-btn")) {
        playSong(index)
      }
    })

    item.addEventListener("dragstart", handleDragStart)
    item.addEventListener("dragend", handleDragEnd)
    item.addEventListener("dragover", handleDragOver)
    item.addEventListener("drop", handleDrop)

    const deleteBtn = item.querySelector(".delete-btn")
    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation()
      deleteSong(song.id)
    })

    const favoriteButton = item.querySelector(".favorite-btn")
    favoriteButton.addEventListener("click", async (e) => {
      e.stopPropagation()
      const songId = favoriteButton.dataset.songId
      try {
        const response = await fetch(`/api/songs/${songId}/favorite`, {
          method: "POST",
        })
        const data = await response.json()

        if (data.success) {
          playlist[index].favorite = data.favorite
          updatePlaylistUI()
          updateFavoritesUI()
          favoriteBtn.classList.toggle("active", playlist[index].favorite)
        }
      } catch (error) {
        console.error("[v0] Error toggling favorite:", error)
      }
    })

    playlistItems.appendChild(item)
  })
}

function updateFavoritesUI() {
  favoritesItems.innerHTML = ""

  const favorites = playlist.filter((song) => song.favorite)

  totalFavorites.textContent = `${favorites.length} ${favorites.length === 1 ? "favorito" : "favoritos"}`

  if (favorites.length === 0) {
    favoritesItems.innerHTML =
      '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No hay canciones favoritas</p>'
    return
  }

  favorites.forEach((song) => {
    const index = playlist.findIndex((s) => s.id === song.id)
    const item = document.createElement("div")
    item.className = "playlist-item"

    const artwork = song.artwork
      ? `<img src="${song.artwork}" alt="${song.title}">`
      : `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/>
               </svg>`

    item.innerHTML = `
            <div class="playlist-item-artwork">${artwork}</div>
            <div class="playlist-item-info">
                <div class="playlist-item-title">${song.title}</div>
                <div class="playlist-item-artist">${song.artist}</div>
            </div>
            <button class="favorite-btn active" data-song-id="${song.id}">★</button>
        `

    item.addEventListener("click", (e) => {
      if (!e.target.closest(".favorite-btn")) {
        playSong(index)
        favoritesPanel.classList.remove("open")
      }
    })

    const favoriteButton = item.querySelector(".favorite-btn")
    favoriteButton.addEventListener("click", async (e) => {
      e.stopPropagation()
      const songId = favoriteButton.dataset.songId
      try {
        const response = await fetch(`/api/songs/${songId}/favorite`, {
          method: "POST",
        })
        const data = await response.json()

        if (data.success) {
          const songIndex = playlist.findIndex((s) => s.id === songId)
          playlist[songIndex].favorite = data.favorite
          updatePlaylistUI()
          updateFavoritesUI()

          if (currentIndex === songIndex) {
            favoriteBtn.classList.toggle("active", data.favorite)
          }
        }
      } catch (error) {
        console.error("[v0] Error toggling favorite:", error)
      }
    })

    favoritesItems.appendChild(item)
  })
}

function handleDragStart(e) {
  draggedElement = this
  this.classList.add("dragging")
  e.dataTransfer.effectAllowed = "move"
  e.dataTransfer.setData("text/html", this.innerHTML)
}

function handleDragEnd(e) {
  this.classList.remove("dragging")
  document.querySelectorAll(".playlist-item").forEach((item) => {
    item.classList.remove("drag-over")
  })
}

function handleDragOver(e) {
  if (e.preventDefault) {
    e.preventDefault()
  }
  e.dataTransfer.dropEffect = "move"

  if (this !== draggedElement) {
    this.classList.add("drag-over")
  }

  return false
}

async function handleDrop(e) {
  if (e.stopPropagation) {
    e.stopPropagation()
  }

  if (draggedElement !== this) {
    const draggedIndex = Number.parseInt(draggedElement.dataset.index)
    const targetIndex = Number.parseInt(this.dataset.index)
    const songId = draggedElement.dataset.songId

    // Reordenar en el servidor
    try {
      const response = await fetch("/api/songs/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ song_id: songId, new_position: targetIndex }),
      })

      const data = await response.json()
      if (data.success) {
        playlist = data.playlist
        updatePlaylistUI()
        updateFavoritesUI()
      }
    } catch (error) {
      console.error("[v0] Error reordering:", error)
    }
  }

  return false
}

async function deleteSong(songId) {
  if (!confirm("¿Eliminar esta canción?")) return

  try {
    const response = await fetch(`/api/songs/${songId}`, { method: "DELETE" })
    const data = await response.json()

    if (data.success) {
      await loadPlaylist()
      if (currentIndex >= playlist.length) {
        currentIndex = -1
        audioElement.pause()
        audioElement.src = ""
        isPlaying = false
        updatePlayButton()
        updatePlayerUI()
      }
    }
  } catch (error) {
    console.error("[v0] Error deleting song:", error)
  }
}

function updateTotalSongs() {
  totalSongs.textContent = `${playlist.length} ${playlist.length === 1 ? "canción" : "canciones"}`
}

// Reproducir canción
function playSong(index) {
  if (index < 0 || index >= playlist.length) return

  currentIndex = index
  const song = playlist[index]
  const url = song.previewUrl || song.url

  if (!url) {
    alert("No hay URL de reproducción disponible")
    return
  }

  audioElement.src = url
  audioElement.play()
  isPlaying = true
  updatePlayButton()

  updatePlayerUI()

  startWaveformAnimation()
}

// Controles de reproducción
playButton.addEventListener("click", () => {
  if (playlist.length === 0) {
    alert("No hay canciones en la playlist")
    return
  }

  if (currentIndex === -1) {
    playSong(0)
  } else {
    if (isPlaying) {
      audioElement.pause()
    } else {
      audioElement.play()
    }
    isPlaying = !isPlaying
    updatePlayButton()
  }
})

prevButton.addEventListener("click", () => {
  if (currentIndex > 0) {
    playSong(currentIndex - 1)
  }
})

nextButton.addEventListener("click", () => {
  if (currentIndex < playlist.length - 1) {
    playSong(currentIndex + 1)
  }
})

function updatePlayButton() {
  playButton.innerHTML = isPlaying
    ? `<svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
             <rect x="6" y="4" width="4" height="16" rx="2"/>
             <rect x="14" y="4" width="4" height="16" rx="2"/>
           </svg>`
    : `<svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
             <polygon points="8 5 19 12 8 19 8 5"/>
           </svg>`
}

audioElement.addEventListener("timeupdate", () => {
  const progress = (audioElement.currentTime / audioElement.duration) * 100
  progressBarFill.style.width = `${progress}%`
  progressInput.value = progress

  // Actualizar anillo de progreso
  const circumference = 2 * Math.PI * 135
  const offset = circumference - (progress / 100) * circumference
  progressCircle.style.strokeDashoffset = offset

  timeCurrent.textContent = formatTime(audioElement.currentTime)

  // Calcular tiempo restante
  const remaining = audioElement.duration - audioElement.currentTime
  timeDuration.textContent = "-" + formatTime(remaining)
})

audioElement.addEventListener("loadedmetadata", () => {
  timeDuration.textContent = "-" + formatTime(audioElement.duration)
})

audioElement.addEventListener("ended", () => {
  if (currentIndex < playlist.length - 1) {
    playSong(currentIndex + 1)
  } else {
    isPlaying = false
    updatePlayButton()
    updatePlayerUI()
  }
})

progressInput.addEventListener("input", (e) => {
  const time = (e.target.value / 100) * audioElement.duration
  audioElement.currentTime = time
})

audioElement.volume = 0.7

function formatTime(seconds) {
  if (isNaN(seconds)) return "0:00"
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, "0")}`
}

function startWaveformAnimation() {
  const canvas = waveformCanvas
  const ctx = canvas.getContext("2d")
  canvas.width = canvas.offsetWidth
  canvas.height = canvas.offsetHeight

  const bars = 50
  const barWidth = canvas.width / bars

  function animate() {
    if (!isPlaying) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0)
    gradient.addColorStop(0, "#ff1b8d")
    gradient.addColorStop(0.5, "#9d4edd")
    gradient.addColorStop(1, "#5b8def")

    for (let i = 0; i < bars; i++) {
      const height = Math.random() * canvas.height * 0.8 + canvas.height * 0.1
      const x = i * barWidth
      const y = (canvas.height - height) / 2

      ctx.fillStyle = gradient
      ctx.fillRect(x, y, barWidth - 2, height)
    }

    requestAnimationFrame(animate)
  }

  animate()
}

// Modales
playlistBtn.addEventListener("click", () => {
  playlistPanel.classList.add("open")
  favoritesPanel.classList.remove("open")
})

closePlaylist.addEventListener("click", () => {
  playlistPanel.classList.remove("open")
})

searchBtn.addEventListener("click", () => {
  searchModal.classList.add("open")
  searchInput.focus()
})

closeSearch.addEventListener("click", () => {
  searchModal.classList.remove("open")
  searchInput.value = ""
  searchResults.innerHTML = ""
})

uploadBtn.addEventListener("click", () => {
  uploadModal.classList.add("open")
})

closeUpload.addEventListener("click", () => {
  uploadModal.classList.remove("open")
})

favoriteBtn.addEventListener("click", async () => {
  if (currentIndex === -1 || playlist.length === 0) {
    // Si no hay canción reproduciéndose, mostrar panel de favoritos
    favoritesPanel.classList.add("open")
    playlistPanel.classList.remove("open")
    return
  }

  const currentSong = playlist[currentIndex]

  try {
    const response = await fetch(`/api/songs/${currentSong.id}/favorite`, {
      method: "POST",
    })
    const data = await response.json()

    if (data.success) {
      currentSongFavorite = data.favorite
      favoriteBtn.classList.toggle("active", currentSongFavorite)

      playlist[currentIndex].favorite = currentSongFavorite
      updatePlaylistUI()
      updateFavoritesUI()
    }
  } catch (error) {
    console.error("[v0] Error toggling favorite:", error)
  }
})

closeFavorites.addEventListener("click", () => {
  favoritesPanel.classList.remove("open")
})

let searchTimeout
searchInput.addEventListener("input", (e) => {
  clearTimeout(searchTimeout)
  const query = e.target.value.trim()

  if (query.length < 2) {
    searchResults.innerHTML = ""
    return
  }

  searchTimeout = setTimeout(() => searchItunes(query), 500)
})

async function searchItunes(query) {
  searchResults.innerHTML =
    '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">Buscando...</p>'

  try {
    const response = await fetch(`/api/itunes/search?q=${encodeURIComponent(query)}`)
    const songs = await response.json()

    searchResults.innerHTML = ""

    if (songs.length === 0) {
      searchResults.innerHTML =
        '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No se encontraron resultados</p>'
      return
    }

    songs.forEach((song) => {
      const item = document.createElement("div")
      item.className = "search-result-item"

      const artwork = song.artwork
        ? `<img src="${song.artwork}" alt="${song.title}" style="width: 48px; height: 48px; border-radius: 6px;">`
        : `<div style="width: 48px; height: 48px; background: rgba(255,255,255,0.1); border-radius: 6px;"></div>`

      item.innerHTML = `
                ${artwork}
                <div style="flex: 1; min-width: 0;">
                    <div style="font-weight: 600; font-size: 0.9rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${song.title}</div>
                    <div style="font-size: 0.8rem; color: var(--text-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${song.artist}</div>
                </div>
            `

      item.addEventListener("click", async () => {
        try {
          const response = await fetch("/api/songs/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(song),
          })

          const data = await response.json()

          if (data.success) {
            await loadPlaylist()
            playSong(playlist.length - 1)
            searchModal.classList.remove("open")
          }
        } catch (error) {
          console.error("[v0] Error adding song:", error)
        }
      })

      searchResults.appendChild(item)
    })
  } catch (error) {
    console.error("[v0] Error searching iTunes:", error)
    searchResults.innerHTML = '<p style="text-align: center; color: #f44336; padding: 2rem;">Error en la búsqueda</p>'
  }
}

uploadDropZone.addEventListener("click", () => fileInput.click())

uploadDropZone.addEventListener("dragover", (e) => {
  e.preventDefault()
  uploadDropZone.classList.add("drag-over")
})

uploadDropZone.addEventListener("dragleave", () => {
  uploadDropZone.classList.remove("drag-over")
})

uploadDropZone.addEventListener("drop", (e) => {
  e.preventDefault()
  uploadDropZone.classList.remove("drag-over")
  const files = Array.from(e.dataTransfer.files).filter((f) => f.name.endsWith(".mp3"))
  uploadFiles(files)
})

fileInput.addEventListener("change", (e) => {
  uploadFiles(Array.from(e.target.files))
})

async function uploadFiles(files) {
  uploadStatus.innerHTML = ""

  for (const file of files) {
    const formData = new FormData()
    formData.append("file", file)

    const statusItem = document.createElement("div")
    statusItem.className = "upload-status-item"
    statusItem.textContent = `Subiendo ${file.name}...`
    uploadStatus.appendChild(statusItem)

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      const result = await response.json()

      if (result.success) {
        statusItem.textContent = `✓ ${file.name} subido correctamente`
        statusItem.classList.add("success")
      } else {
        statusItem.textContent = `✗ Error: ${result.error}`
        statusItem.classList.add("error")
      }
    } catch (error) {
      console.error("[v0] Upload error:", error)
      statusItem.textContent = `✗ Error al subir ${file.name}`
      statusItem.classList.add("error")
    }
  }

  setTimeout(() => {
    loadPlaylist()
  }, 1000)
}

// Funcionalidades nuevas
shuffleBtn.addEventListener("click", async () => {
  if (playlist.length === 0) {
    alert("No hay canciones para mezclar")
    return
  }

  try {
    const response = await fetch("/api/songs/shuffle", {
      method: "POST",
    })
    const data = await response.json()

    if (data.success) {
      playlist = data.playlist
      updatePlaylistUI()
      updateFavoritesUI()
      isShuffled = true
      shuffleBtn.classList.add("active")

      // Si hay una canción reproduciéndose, encontrar su nuevo índice
      if (currentIndex !== -1) {
        const currentSongId = playlist[currentIndex]?.id
        currentIndex = playlist.findIndex((song) => song.id === currentSongId)
      }
    }
  } catch (error) {
    console.error("[v0] Error shuffling:", error)
  }
})

moreBtn.addEventListener("click", () => {
  const options = ["Limpiar playlist", "Descargar playlist", "Información de la canción", "Cancelar"]

  const choice = prompt(
    `Opciones:\n1. ${options[0]}\n2. ${options[1]}\n3. ${options[2]}\n4. ${options[3]}\n\nElige una opción (1-4):`,
  )

  switch (choice) {
    case "1":
      if (confirm("¿Estás seguro de que quieres limpiar toda la playlist?")) {
        clearPlaylist()
      }
      break
    case "2":
      downloadPlaylist()
      break
    case "3":
      showSongInfo()
      break
    default:
      break
  }
})

async function clearPlaylist() {
  try {
    // Eliminar todas las canciones
    for (const song of playlist) {
      await fetch(`/api/songs/${song.id}`, { method: "DELETE" })
    }
    playlist = []
    currentIndex = -1
    isPlaying = false
    audioElement.pause()
    audioElement.src = ""
    updatePlaylistUI()
    updateTotalSongs()
    updatePlayButton()
    updateFavoritesUI()
    updatePlayerUI()
  } catch (error) {
    console.error("[v0] Error clearing playlist:", error)
  }
}

function downloadPlaylist() {
  const playlistData = JSON.stringify(playlist, null, 2)
  const blob = new Blob([playlistData], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = "playlist.json"
  a.click()
  URL.revokeObjectURL(url)
}

function showSongInfo() {
  if (currentIndex === -1 || playlist.length === 0) {
    alert("No hay canción reproduciéndose")
    return
  }

  const song = playlist[currentIndex]
  const info = `
Título: ${song.title}
Artista: ${song.artist}
Álbum: ${song.album || "N/A"}
Tipo: ${song.type === "local" ? "Archivo local" : "iTunes Preview"}
Favorito: ${song.favorite ? "Sí" : "No"}
  `.trim()

  alert(info)
}

backBtn.addEventListener("click", () => {
  if (confirm("¿Volver al inicio? (Se detendrá la reproducción)")) {
    audioElement.pause()
    audioElement.src = ""
    currentIndex = -1
    isPlaying = false
    updatePlayButton()
    updatePlayerUI()
  }
})

function updatePlayerUI() {
  if (currentIndex === -1 || playlist.length === 0) {
    // No hay canción seleccionada - mostrar estado vacío
    currentTrackName.textContent = "No hay canción"
    currentArtistName.textContent = "Agrega música para comenzar"
    artworkImg.style.display = "none"
    artworkPlaceholder.style.display = "flex"
    favoriteBtn.classList.remove("active")
    timeCurrent.textContent = "0:00"
    timeDuration.textContent = "0:00"
    progressBarFill.style.width = "0%"
    progressInput.value = 0
    progressCircle.style.strokeDashoffset = 2 * Math.PI * 135
  } else {
    // Hay una canción seleccionada - mostrar su información
    const song = playlist[currentIndex]
    currentTrackName.textContent = song.title
    currentArtistName.textContent = song.artist

    if (song.artwork) {
      artworkImg.src = song.artwork
      artworkImg.style.display = "block"
      artworkPlaceholder.style.display = "none"
    } else {
      artworkImg.style.display = "none"
      artworkPlaceholder.style.display = "flex"
    }

    currentSongFavorite = song.favorite || false
    favoriteBtn.classList.toggle("active", currentSongFavorite)
  }
}

// Inicializar
loadPlaylist()
