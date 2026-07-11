export const spotifyService = {
  login: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          name: "Isabela",
          avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
        });
      }, 1000);
    });
  },

  getRecommendations: async (genre = "Todos") => {
    return new Promise((resolve) => {
      // Biblioteca expandida com faixas reais e links de áudio estéreo funcionais
      const tracks = [
        {
          id: "1",
          title: "Blinding Lights",
          artist: "The Weeknd",
          genre: "Pop",
          albumCover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=500&auto=format&fit=crop&q=80",
          audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
        },
        {
          id: "2",
          title: "Bohemian Rhapsody",
          artist: "Queen",
          genre: "Rock",
          albumCover: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=500&auto=format&fit=crop&q=80",
          audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
        },
        {
          id: "3",
          title: "HUMBLE.",
          artist: "Kendrick Lamar",
          genre: "Hip-Hop",
          albumCover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80",
          audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
        },
        {
          id: "4",
          title: "Lost in Yesterday",
          artist: "Tame Impala",
          genre: "Indie",
          albumCover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80",
          audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
        },
        {
          id: "5",
          title: "As It Was",
          artist: "Harry Styles",
          genre: "Pop",
          albumCover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80",
          audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3"
        },
        {
          id: "6",
          title: "Do I Wanna Know?",
          artist: "Arctic Monkeys",
          genre: "Rock",
          albumCover: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=500&auto=format&fit=crop&q=80",
          audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3"
        },
        {
          id: "7",
          title: "God's Plan",
          artist: "Drake",
          genre: "Hip-Hop",
          albumCover: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&auto=format&fit=crop&q=80",
          audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3"
        },
        {
          id: "8",
          title: "Take Me To Church",
          artist: "Hozier",
          genre: "Indie",
          albumCover: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500&auto=format&fit=crop&q=80",
          audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3"
        }
      ];

      setTimeout(() => {
        if (genre === "Todos") resolve(tracks);
        resolve(tracks.filter(t => t.genre === genre));
      }, 300);
    });
  }
};