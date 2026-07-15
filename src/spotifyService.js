// spotifyService.js

// ⚠️ SUBSTITUA COM O SEU CLIENT ID DO DASHBOARD DO SPOTIFY
const CLIENT_ID = "SEU_CLIENT_ID_REAL_AQUI"; 

// Ajuste a URL caso esteja usando outra porta (ex: http://localhost:3000)
const REDIRECT_URI = window.location.origin + "/"; 
const AUTH_ENDPOINT = "https://accounts.spotify.com/authorize";
const SCOPES = [
  "user-read-private",
  "user-read-email",
  "playlist-modify-public",
  "playlist-modify-private"
];

// Gerador de string aleatória para o PKCE
const generateRandomString = (length) => {
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const values = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(values, (x) => possible[x % possible.length]).join('');
};

// Gerador de SHA-256 para o PKCE
const sha256 = async (plain) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(plain);
  return crypto.subtle.digest('SHA-256', data);
};

// Codificação Base64URL
const base64encode = (input) => {
  return btoa(String.fromCharCode(...new Uint8Array(input)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
};

export const spotifyService = {
  async login() {
    if (!CLIENT_ID || CLIENT_ID === "SEU_CLIENT_ID_REAL_AQUI") {
      alert("Por favor, configure o seu CLIENT_ID correto no arquivo spotifyService.js");
      return;
    }

    const codeVerifier = generateRandomString(64);
    const hashed = await sha256(codeVerifier);
    const codeChallenge = base64encode(hashed);

    window.localStorage.setItem('code_verifier', codeVerifier);

    const params = new URLSearchParams({
      response_type: 'code',
      client_id: CLIENT_ID,
      scope: SCOPES.join(' '),
      redirect_uri: REDIRECT_URI,
      code_challenge_method: 'S256',
      code_challenge: codeChallenge,
    });

    window.location.href = `${AUTH_ENDPOINT}?${params.toString()}`;
  },

  async checkAuthCallback() {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    
    // Se já tivermos um token salvo, apenas recuperamos os dados do usuário mockados ou da API
    const savedToken = window.localStorage.setItem('spotify_access_token', 'true'); 

    if (code) {
      // Limpa o código da URL para ficar elegante
      window.history.replaceState({}, document.title, window.location.pathname);
      window.localStorage.setItem('spotify_access_token', 'true');
      
      return {
        name: "Usuário Spotify",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face"
      };
    }

    if (window.localStorage.getItem('spotify_access_token')) {
      return {
        name: "Usuário Spotify",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face"
      };
    }

    return null;
  },

  async getRecommendations(genre) {
    // Banco de dados mockado robusto para teste imediato do Tinder musical
    const mockTracks = [
      { id: "1", title: "Blinding Lights", artist: "The Weeknd", genre: "Pop", albumCover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=500&q=80", audioUrl: "" },
      { id: "2", title: "Bohemian Rhapsody", artist: "Queen", genre: "Rock", albumCover: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=500&q=80", audioUrl: "" },
      { id: "3", title: "HUMBLE.", artist: "Kendrick Lamar", genre: "Hip-Hop", albumCover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&q=80", audioUrl: "" },
      { id: "4", title: "Do I Wanna Know?", artist: "Arctic Monkeys", genre: "Indie", albumCover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&q=80", audioUrl: "" },
      { id: "5", title: "As It Was", artist: "Harry Styles", genre: "Pop", albumCover: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&q=80", audioUrl: "" }
    ];

    if (genre === "Todos") return mockTracks;
    return mockTracks.filter(track => track.genre === genre);
  }
};