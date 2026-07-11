import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion'
import { spotifyService } from './spotifyService'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [currentGenre, setCurrentGenre] = useState("Todos")
  const [queue, setQueue] = useState([])
  const [matches, setMatches] = useState([])
  
  const [playlistName, setPlaylistName] = useState("Meus Matches do Dia 🎧")
  const [isExporting, setIsExporting] = useState(false)
  const [exportSuccess, setExportSuccess] = useState(false)

  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const audioRef = useRef(null)

  // Controle de gestos do card
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-25, 25])
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0.5, 1, 1, 1, 0.5])

  const genres = ["Todos", "Pop", "Rock", "Hip-Hop", "Indie"]

  // Efeito do player de áudio original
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
      audioRef.current.play().catch(e => console.log("Áudio bloqueado", e))
    }
    setIsPlaying(!isPlaying)
  }

  // Conexão com seu spotifyService real
  const handleLogin = async () => {
    setLoading(true)
    const userData = await spotifyService.login()
    setUser(userData)
    const initialTracks = await spotifyService.getRecommendations("Todos")
    setQueue(initialTracks)
    setLoading(false)
  }

  const handleFilterGenre = async (genre) => {
    setCurrentGenre(genre)
    x.set(0)
    const tracks = await spotifyService.getRecommendations(genre)
    setQueue(tracks)
  }

  const handleLike = (track) => {
    setMatches((prev) => [...prev, track])
    setQueue((prev) => prev.filter((t) => t.id !== track.id))
    x.set(0)
  }

  const handleSkip = (track) => {
    setQueue((prev) => prev.filter((t) => t.id !== track.id))
    x.set(0)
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

  // 🚀 PRIMEIRA TELA REESTILIZADA (Minimalista, tecnológica e com identidade marcante)
  if (!user) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden select-none font-sans antialiased">
        
        {/* 🌌 ELEMENTOS DE DESIGN: Fundo Tecnológico */}
        {/* Grid sutil de linhas cibernéticas */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:4rem_4rem]" />
        
        {/* Luzes de Neon Difusas (Glows) */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-green-500/10 rounded-full blur-[100px] pointer-events-none" />

        {/* ⚡ CARD CENTRAL (Glassmorphism + Neon Drop) */}
        <div className="relative z-10 max-w-md w-full bg-neutral-900/40 backdrop-blur-xl border border-neutral-800/60 p-8 sm:p-10 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col items-center text-center">
          
          {/* Badge de versão ou sistema */}
          <div className="mb-6 flex items-center gap-2 bg-neutral-800/50 border border-neutral-700/30 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Audio Engine v2.4
          </div>

          {/* LOGO com Glow Suave */}
          <h1 className="text-5xl sm:text-6xl font-black bg-gradient-to-r from-emerald-400 via-green-400 to-emerald-500 bg-clip-text text-transparent mb-4 tracking-tighter drop-shadow-[0_0_15px_rgba(52,211,153,0.15)]">
            musicmatch
          </h1>

          {/* Slogan reformulado */}
          <p className="text-neutral-400 text-sm mb-10 leading-relaxed font-medium max-w-xs">
            Descubra faixas por gestos, monte sua playlist ideal em tempo real e sincronize instantaneamente com seu ecossistema.
          </p>

          {/* BOTÃO PREMIUM DE LOGIN */}
          <button 
            onClick={handleLogin} 
            disabled={loading}
            className="group relative w-full bg-white text-black font-bold py-4 px-8 rounded-2xl shadow-lg transition-all duration-300 hover:bg-emerald-400 active:scale-[0.98] flex items-center justify-center gap-3 overflow-hidden"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                <span className="tracking-wide text-xs uppercase">Autenticando...</span>
              </>
            ) : (
              <>
                {/* Ícone Vetorial Minimalista do Spotify */}
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.565.387-.86.207-2.377-1.454-5.37-1.783-8.893-.982-.336.075-.668-.135-.744-.47-.076-.336.135-.668.47-.743 3.856-.88 7.15-.502 9.822 1.135.296.181.387.565.205.853zm1.224-2.723c-.226.367-.707.487-1.074.26-2.72-1.672-6.87-2.157-10.08-1.182-.413.125-.847-.107-.972-.52-.125-.413.107-.847.52-.972 3.673-1.114 8.243-.57 11.35 1.343.366.226.486.707.256 1.071zm.105-2.836C14.2 8.613 8.043 8.41 4.485 9.492c-.55.166-1.126-.148-1.293-.7-.166-.552.15-1.127.702-1.294 4.1-1.244 10.9-1.014 15.2 1.54.494.294.657.933.363 1.427-.294.493-.933.656-1.427.362z"/>
                </svg>
                <span className="tracking-wide text-xs uppercase">Conectar via Spotify</span>
              </>
            )}
          </button>

        </div>

        {/* 🏁 RODAPÉ: Dados de arquitetura técnica */}
        <div className="absolute bottom-6 z-10 flex gap-6 text-[10px] text-neutral-600 font-mono uppercase tracking-wider">
          <span className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-neutral-700" /> Swipe Interface</span>
          <span className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-neutral-700" /> Direct Export</span>
          <span className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-neutral-700" /> Encrypted API</span>
        </div>

      </div>
    )
  }

  const currentTrack = queue[0]

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex flex-col font-sans antialiased">
      
      {/* 🧭 CABEÇALHO */}
      <header className="border-b border-neutral-900 bg-neutral-900/20 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-black bg-gradient-to-r from-emerald-400 to-green-500 bg-clip-text text-transparent tracking-tighter">musicmatch</h1>
          <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">Labs</span>
        </div>
        <div className="flex items-center gap-3 bg-neutral-900/80 border border-neutral-800 rounded-full py-1 pl-1 pr-4 text-xs font-medium">
          <img src={user.avatar} className="w-6 h-6 rounded-full" />
          <span className="text-neutral-300">{user.name}</span>
        </div>
      </header>

      {/* 🏢 GRID CENTRAL */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 max-w-7xl w-full mx-auto p-4 sm:p-6 gap-6 overflow-hidden">
        
        {/* COLUNA 1: FILTROS */}
        <div className="flex flex-col gap-4 lg:col-span-1">
          <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-2xl">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2.5">Radar de Descobertas</h3>
            <div className="flex flex-wrap lg:flex-col gap-1.5">
              {genres.map(g => (
                <button 
                  key={g} 
                  onClick={() => handleFilterGenre(g)} 
                  className={`px-3 py-2 rounded-xl text-left text-xs font-bold transition-all ${currentGenre === g ? 'bg-emerald-500 text-black' : 'bg-neutral-800/60 hover:bg-neutral-800 text-neutral-300'}`}
                >
                  {g === "Todos" ? "🌍 Todos os Feeds" : `📻 Estação ${g}`}
                </button>
              ))}
            </div>
          </div>

          {/* DNA MUSICAL */}
          <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-2xl flex-1 flex flex-col">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">Seu DNA Musical do Match</h3>
            {totalMatches === 0 ? (
              <div className="flex-1 flex items-center justify-center text-center text-xs text-neutral-500 p-4">
                Dê match em algumas faixas para analisar seu perfil de gosto atual.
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

        {/* COLUNA 2 E 3 (CENTRO) */}
        <div className="lg:col-span-2 flex flex-col items-center justify-center relative h-[550px] w-full self-center">
          <AnimatePresence mode="popLayout">
            {currentTrack ? (
              <motion.div
                key={currentTrack.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, x: x.get() > 0 ? 300 : -300 }}
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
                style={{ 
                  x, 
                  rotate, 
                  opacity,
                  width: "100%",
                  maxW: "384px"
                }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={1}
                onDragEnd={(e, info) => {
                  if (info.offset.x > 140) handleLike(currentTrack)
                  else if (info.offset.x < -140) handleSkip(currentTrack)
                }}
                className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl cursor-grab active:cursor-grabbing select-none flex flex-col z-30"
              >
                {/* CONTAINER DE IMAGEM */}
                <div className="relative w-full h-80 bg-neutral-950 flex items-center justify-center overflow-hidden rounded-t-3xl">
                  <img 
                    src={currentTrack.albumCover} 
                    alt={currentTrack.title}
                    className="w-full h-full object-cover"
                    loading="eager"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 to-transparent z-10" />
                  <div className="absolute top-4 right-4 bg-emerald-500 text-black font-black text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider shadow z-20">
                    {currentTrack.genre}
                  </div>
                </div>

                {/* TEXTOS E CONTROLES */}
                <div className="p-5 flex flex-col gap-4 bg-neutral-900 relative z-20">
                  <div>
                    <h2 className="text-2xl font-black tracking-tight truncate text-white">{currentTrack.title}</h2>
                    <p className="text-neutral-400 text-sm font-medium truncate">{currentTrack.artist}</p>
                  </div>

                  {/* MINI-PLAYER */}
                  <div className="bg-neutral-950 p-3 rounded-2xl border border-neutral-800">
                    <div className="flex items-center gap-3 mb-2">
                      <button type="button" onClick={togglePlay} className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center font-bold text-sm shadow hover:scale-105 transition-transform">
                        {isPlaying ? "⏸" : "▶"}
                      </button>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-neutral-200">Prévia de Áudio Estéreo</span>
                        <span className="text-[10px] text-neutral-500">Fornecido por Spotify Labs</span>
                      </div>
                    </div>
                    <div className="w-full h-1 bg-neutral-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 transition-all duration-150" style={{ width: `${progress}%` }} />
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-[11px] text-neutral-500 px-1">
                    <span>← Pular (Dislike)</span>
                    <span className="font-bold text-emerald-400/80 animate-pulse">Arraste o Card</span>
                    <span>Salvar (Match) →</span>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="text-center p-6 bg-neutral-900 border border-neutral-800 rounded-2xl max-w-sm shadow-xl z-0">
                <span className="text-3xl">📦</span>
                <h3 className="text-base font-bold mt-2">Fim das Recomendações</h3>
                <p className="text-xs text-neutral-400 mt-1 mb-4">Você explorou todos os previews deste feed.</p>
                <button type="button" onClick={() => handleFilterGenre(currentGenre)} className="text-xs bg-white text-black font-bold px-4 py-2 rounded-xl transition-transform hover:scale-105">
                  Recarregar Feed
                </button>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* COLUNA 4: PLAYLIST BUILDER */}
        <div className="lg:col-span-1 bg-neutral-900 border border-neutral-800 p-4 rounded-2xl flex flex-col min-h-[380px]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3 flex justify-between items-center">
            <span>Playlist Builder</span>
            <span className="bg-neutral-800 text-neutral-300 text-[10px] px-2 py-0.5 rounded-md font-bold">{matches.length} itens</span>
          </h3>

          <div className="flex-1 overflow-y-auto space-y-2 mb-4 max-h-[320px] lg:max-h-none pr-1">
            <AnimatePresence initial={false}>
              {matches.length === 0 ? (
                <div className="h-full flex items-center justify-center text-center text-xs text-neutral-500 py-12 border border-dashed border-neutral-800 rounded-xl px-2">
                  Arraste cards para a direita para estruturar sua nova playlist.
                </div>
              ) : (
                matches.map((track, idx) => (
                  <motion.div
                    key={`${track.id}-${idx}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2.5 p-1.5 bg-neutral-950/40 border border-neutral-800/40 rounded-xl"
                  >
                    <img src={track.albumCover} className="w-8 h-8 object-cover rounded-lg" />
                    <div className="flex-1 min-w-0 text-[11px]">
                      <p className="font-bold truncate text-white">{track.title}</p>
                      <p className="text-neutral-500 truncate">{track.artist}</p>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>

          {/* FORMULÁRIO */}
          {matches.length > 0 && (
            <form onSubmit={handleExportPlaylist} className="space-y-2 border-t border-neutral-800 pt-3">
              <input 
                type="text" 
                value={playlistName}
                onChange={(e) => setPlaylistName(e.target.value)}
                placeholder="Nome da Playlist"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-medium"
                required
              />
              
              <button 
                type="submit" 
                disabled={isExporting || exportSuccess}
                className={`w-full text-xs font-bold py-2.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 ${
                  exportSuccess 
                    ? 'bg-emerald-500 text-black font-black' 
                    : 'bg-[#1DB954] hover:bg-[#1ed760] text-black shadow-lg hover:scale-[1.02]'
                }`}
              >
                {isExporting && <div className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />}
                {exportSuccess && "🟢 Salva na sua Biblioteca!"}
                {!isExporting && !exportSuccess && "⚡ Exportar para o Spotify"}
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  )
}

export default App