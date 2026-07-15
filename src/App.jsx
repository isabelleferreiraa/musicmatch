// App.jsx
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion'
import { spotifyService } from './spotifyService'

// Criamos um subcomponente para o Card. 
// Isso garante que cada música tenha seu próprio estado de movimento 'x' independente,
// impedindo que o movimento de um card trave o próximo ou que o último card fique preso na tela!
function TinderCard({ track, onLike, onSkip, isPlaying, togglePlay, progress }) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-25, 25])
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0.5, 1, 1, 1, 0.5])

  return (
    <motion.div
      style={{ x, rotate, opacity, position: 'absolute' }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={1}
      whileDrag={{ scale: 1.05 }}
      onDragEnd={(e, info) => {
        if (info.offset.x > 140) {
          onLike(track)
        } else if (info.offset.x < -140) {
          onSkip(track)
        }
      }}
      className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl cursor-grab active:cursor-grabbing select-none flex flex-col z-30"
    >
      <div className="relative w-full h-72 bg-neutral-950 flex items-center justify-center overflow-hidden rounded-t-3xl">
        <img 
          src={track.albumCover} 
          alt={track.title} 
          className="w-full h-full object-cover pointer-events-none" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 to-transparent z-10" />
        <div className="absolute top-4 right-4 bg-emerald-500 text-black font-black text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider z-20">
          {track.genre}
        </div>
      </div>

      <div className="p-5 flex flex-col gap-4 bg-neutral-900">
        <div>
          <h2 className="text-xl font-black truncate text-white">{track.title}</h2>
          <p className="text-neutral-400 text-sm truncate font-medium">{track.artist}</p>
        </div>

        <div className="bg-neutral-950 p-3 rounded-2xl border border-neutral-800">
          <div className="flex items-center gap-3 mb-2">
            <button 
              type="button" 
              onClick={togglePlay} 
              className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center font-bold text-xs shadow hover:scale-105 transition-transform"
            >
              {isPlaying ? "⏸" : "▶"}
            </button>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-neutral-200">Prévia do Áudio</span>
              <span className="text-[10px] text-neutral-500">Player de Amostra</span>
            </div>
          </div>
          <div className="w-full h-1 bg-neutral-800 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 transition-all duration-150" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="flex justify-between items-center text-[10px] text-neutral-500 px-1 font-medium">
          <span>← Pular Card</span>
          <span className="text-emerald-400 font-bold animate-pulse">Arraste para os lados</span>
          <span>Dar Match →</span>
        </div>
      </div>
    </motion.div>
  )
}

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentGenre, setCurrentGenre] = useState("Todos")
  const [queue, setQueue] = useState([])
  const [matches, setMatches] = useState([])
  
  const [playlistName, setPlaylistName] = useState("Meus Matches do Dia 🎧")
  const [isExporting, setIsExporting] = useState(false)
  const [exportSuccess, setExportSuccess] = useState(false)

  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const audioRef = useRef(null)

  const genres = ["Todos", "Pop", "Rock", "Hip-Hop", "Indie"]

  useEffect(() => {
    const handleAuth = async () => {
      try {
        const userData = await spotifyService.checkAuthCallback()
        if (userData) {
          setUser(userData)
          const initialTracks = await spotifyService.getRecommendations("Todos")
          setQueue(initialTracks)
        }
      } catch (err) {
        console.error("Erro na autenticação:", err)
      } finally {
        setLoading(false)
      }
    }
    handleAuth()
  }, [])

  // Player de Áudio integrado
  useEffect(() => {
    if (queue[0]?.audioUrl) {
      if (audioRef.current) audioRef.current.pause()
      
      audioRef.current = new Audio(queue[0].audioUrl)
      setIsPlaying(false)
      setProgress(0)

      const updateProgress = () => {
        const current = audioRef.current.currentTime
        const duration = audioRef.current.duration || 30
        setProgress((current / duration) * 100)
      }

      audioRef.current.addEventListener('timeupdate', updateProgress)
      
      // Tenta tocar automaticamente ao carregar nova música
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {})

      return () => {
        if (audioRef.current) {
          audioRef.current.removeEventListener('timeupdate', updateProgress)
          audioRef.current.pause()
        }
      }
    }
  }, [queue])

  const togglePlay = () => {
    if (!audioRef.current) return
    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play().catch(e => console.log("Áudio bloqueado pelo navegador", e))
    }
    setIsPlaying(!isPlaying)
  }

  const handleLogin = () => {
    setLoading(true)
    spotifyService.login()
  }

  const handleFilterGenre = async (genre) => {
    setCurrentGenre(genre)
    const tracks = await spotifyService.getRecommendations(genre)
    setQueue(tracks)
  }

  const handleLike = (track) => {
    setMatches((prev) => [...prev, track])
    setQueue((prev) => prev.filter((t) => t.id !== track.id))
  }

  const handleSkip = (track) => {
    setQueue((prev) => prev.filter((t) => t.id !== track.id))
  }

  const handleExportPlaylist = (e) => {
    e.preventDefault()
    if (matches.length === 0) return
    setIsExporting(true)
    
    setTimeout(() => {
      setIsExporting(false)
      setExportSuccess(true)
      setTimeout(() => setExportSuccess(false), 4000)
    }, 2000)
  }

  const totalMatches = matches.length
  const genreStats = matches.reduce((acc, curr) => {
    acc[curr.genre] = (acc[curr.genre] || 0) + 1
    return acc
  }, {})

  if (loading && !user) {
    return (
      <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-neutral-400 font-medium tracking-wider">Conectando ao Spotify...</span>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden select-none font-sans antialiased">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:4rem_4rem]" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="relative z-10 max-w-sm w-full bg-neutral-900/40 backdrop-blur-xl border border-neutral-800/60 p-8 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col items-center text-center">
          <div className="mb-6 flex items-center gap-2 bg-neutral-800/50 border border-neutral-700/30 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            PKCE Secure Auth
          </div>

          <h1 className="text-5xl font-black bg-gradient-to-r from-emerald-400 via-green-400 to-emerald-500 bg-clip-text text-transparent mb-4 tracking-tighter">
            musicmatch
          </h1>

          <p className="text-neutral-400 text-sm mb-8 leading-relaxed font-medium">
            Descubra músicas por gestos, analise seu DNA musical e monte playlists direto na sua conta.
          </p>

          <button 
            onClick={handleLogin} 
            className="w-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold py-3.5 px-6 rounded-full shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
          >
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
              <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.565.387-.86.207-2.377-1.454-5.37-1.783-8.893-.982-.336.075-.668-.135-.744-.47-.076-.336.135-.668.47-.743 3.856-.88 7.15-.502 9.822 1.135.296.181.387.565.205.853zm1.224-2.723c-.226.367-.707.487-1.074.26-2.72-1.672-6.87-2.157-10.08-1.182-.413.125-.847-.107-.972-.52-.125-.413.107-.847.52-.972 3.673-1.114 8.243-.57 11.35 1.343.366.226.486.707.256 1.071zm.105-2.836C14.2 8.613 8.043 8.41 4.485 9.492c-.55.166-1.126-.148-1.293-.7-.166-.552.15-1.127.702-1.294 4.1-1.244 10.9-1.014 15.2 1.54.494.294.657.933.363 1.427-.294.493-.933.656-1.427.362z"/>
            </svg>
            <span>Conectar com Spotify</span>
          </button>
        </div>
      </div>
    )
  }

  const currentTrack = queue[0]

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex flex-col font-sans antialiased overflow-x-hidden">
      {/* HEADER */}
      <header className="border-b border-neutral-900 bg-neutral-900/20 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-black bg-gradient-to-r from-emerald-400 to-green-500 bg-clip-text text-transparent tracking-tighter">musicmatch</h1>
          <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">Live</span>
        </div>
        <div className="flex items-center gap-3 bg-neutral-900/80 border border-neutral-800 rounded-full py-1 pl-1 pr-4 text-xs font-medium">
          <img src={user.avatar} className="w-6 h-6 rounded-full object-cover" alt="Profile" />
          <span className="text-neutral-300">{user.name}</span>
        </div>
      </header>

      {/* PAINEL PRINCIPAL */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 max-w-7xl w-full mx-auto p-4 sm:p-6 gap-6 items-start">
        
        {/* COLUNA 1: GENRES & STATS */}
        <div className="flex flex-col gap-4 lg:col-span-1">
          <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-2xl">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2.5">Filtro de Gênero</h3>
            <div className="flex flex-wrap lg:flex-col gap-1.5">
              {genres.map(g => (
                <button 
                  key={g} 
                  onClick={() => handleFilterGenre(g)} 
                  className={`px-3 py-2 rounded-xl text-left text-xs font-bold transition-all ${currentGenre === g ? 'bg-emerald-500 text-black' : 'bg-neutral-800/60 hover:bg-neutral-800 text-neutral-300'}`}
                >
                  {g === "Todos" ? "🌍 Todos os Gêneros" : `📻 ${g}`}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-2xl flex flex-col">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">Seu DNA Musical</h3>
            {totalMatches === 0 ? (
              <div className="text-center text-xs text-neutral-500 py-6">
                Dê match nas músicas para ver os gráficos de afinidade.
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                {Object.entries(genreStats).map(([genre, count]) => {
                  const percentage = Math.round((count / totalMatches) * 100)
                  return (
                    <div key={genre} className="space-y-1">
                      <div className="flex justify-between text-neutral-400 font-medium">
                        <span>{genre}</span>
                        <span className="text-white font-bold">{percentage}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-neutral-950 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${percentage}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* COLUNA 2 E 3: CONTAINER DO CARD (ÁREA LIMITADA) */}
        <div className="lg:col-span-2 flex flex-col items-center justify-center relative h-[530px] w-full self-start overflow-hidden">
          <AnimatePresence mode="popLayout">
            {currentTrack ? (
              <TinderCard
                key={currentTrack.id}
                track={currentTrack}
                onLike={handleLike}
                onSkip={handleSkip}
                isPlaying={isPlaying}
                togglePlay={togglePlay}
                progress={progress}
              />
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center p-8 bg-neutral-900 border border-neutral-800 rounded-2xl max-w-sm shadow-xl z-10"
              >
                <span className="text-4xl">📦</span>
                <h3 className="text-sm font-bold mt-3">Você viu todas as músicas!</h3>
                <p className="text-xs text-neutral-400 mt-1">Troque de gênero ou recarregue para continuar.</p>
                <button 
                  type="button" 
                  onClick={() => handleFilterGenre(currentGenre)} 
                  className="text-xs bg-white text-black font-bold px-5 py-2.5 rounded-xl mt-5 hover:scale-105 transition-transform"
                >
                  Recarregar Lista
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* COLUNA 4: PLAYLIST BUILDER */}
        <div className="lg:col-span-1 bg-neutral-900 border border-neutral-800 p-4 rounded-2xl flex flex-col min-h-[350px]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3 flex justify-between items-center">
            <span>Playlist Builder</span>
            <span className="bg-neutral-800 text-neutral-300 text-[10px] px-2 py-0.5 rounded-md font-bold">{matches.length}</span>
          </h3>

          <div className="flex-1 overflow-y-auto space-y-2 mb-4 max-h-[250px] lg:max-h-[300px]">
            {matches.length === 0 ? (
              <div className="h-full flex items-center justify-center text-center text-xs text-neutral-500 py-12 border border-dashed border-neutral-800 rounded-xl px-2">
                Os seus matches salvos aparecerão listados aqui.
              </div>
            ) : (
              matches.map((track, idx) => (
                <div key={`${track.id}-${idx}`} className="flex items-center gap-2.5 p-1.5 bg-neutral-950/40 border border-neutral-800/40 rounded-xl">
                  <img src={track.albumCover} className="w-8 h-8 object-cover rounded-lg" alt="Cover" />
                  <div className="flex-1 min-w-0 text-[11px]">
                    <p className="font-bold truncate text-white">{track.title}</p>
                    <p className="text-neutral-500 truncate">{track.artist}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* FORM DE EXPORTAÇÃO */}
          {matches.length > 0 && (
            <form onSubmit={handleExportPlaylist} className="space-y-2 border-t border-neutral-800 pt-3">
              <input 
                type="text" 
                value={playlistName}
                onChange={(e) => setPlaylistName(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-medium"
                required
              />
              <button 
                type="submit" 
                disabled={isExporting || exportSuccess}
                className={`w-full text-xs font-bold py-2.5 px-4 rounded-xl transition-all ${exportSuccess ? 'bg-emerald-500 text-black font-extrabold' : 'bg-[#1DB954] text-black shadow-lg hover:scale-[1.02]'}`}
              >
                {isExporting ? "Criando Playlist..." : exportSuccess ? "🟢 Salva no Spotify!" : "⚡ Exportar para o Spotify"}
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  )
}

export default App