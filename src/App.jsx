import { useState } from "react";

function MusicCard({ track }) {
  return (
    <div className="rounded-2xl bg-white/10 p-4 shadow-lg backdrop-blur-sm">
      <img
        src={track.album.cover_medium}
        alt={track.title}
        className="mb-4 h-64 w-full rounded-xl object-cover"
      />
      <h2 className="mb-2 text-xl font-bold text-white">{track.title}</h2>
      <p className="mb-1 text-sm text-slate-200">Artist: {track.artist.name}</p>
      <p className="mb-3 text-sm text-slate-300">Album: {track.album.title}</p>
      {track.preview && (
        <audio controls className="w-full">
          <source src={track.preview} type="audio/mpeg" />
        </audio>
      )}
    </div>
  );
}

function App() {
  const [query, setQuery] = useState("");
  const [tracks, setTracks] = useState([]);
  const [status, setStatus] = useState("Search for a song or artist");
  const [loading, setLoading] = useState(false);

  function searchTracks() {
    let value = query.trim();

    if (value === "") {
      setStatus("Please enter a song or artist name");
      setTracks([]);
      return;
    }

    setLoading(true);
    setStatus("Loading...");
    setTracks([]);

    let callbackName = "deezerCallback" + Date.now();

    window[callbackName] = function (data) {
      setLoading(false);

      if (!data || !data.data || data.data.length === 0) {
        setStatus("No results found");
        setTracks([]);
      } else {
        setStatus(data.data.length + " result(s) found");
        setTracks(data.data.slice(0, 12));
      }

      delete window[callbackName];
    };

    let oldScript = document.getElementById("deezer-jsonp");
    if (oldScript) {
      oldScript.remove();
    }

    let script = document.createElement("script");
    script.id = "deezer-jsonp";
    script.src =
      "https://api.deezer.com/search?q=" +
      encodeURIComponent(value) +
      "&output=jsonp&callback=" +
      callbackName;

    document.body.appendChild(script);
  }

  function handleKeyDown(event) {
    if (event.key === "Enter") {
      searchTracks();
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-red-950 px-4 py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 text-center">
          <h1 className="mb-3 text-4xl font-bold text-white md:text-5xl">
            Deezer Music App
          </h1>
          <p className="text-slate-300">
            Search tracks and listen to 30-second previews
          </p>
        </div>

        <div className="mx-auto mb-8 flex max-w-2xl flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder="Search for a song or artist"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 rounded-xl border border-white/10 bg-white px-4 py-3 text-black outline-none"
          />
          <button
            onClick={searchTracks}
            className="rounded-xl bg-red-500 px-6 py-3 font-semibold text-white transition hover:bg-red-600 cursor-pointer hover"
          >
            Search
          </button>
        </div>

        <div className="mb-8 text-center text-slate-200">
          {loading ? "Loading..." : status}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {tracks.map((track) => (
            <MusicCard key={track.id} track={track} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
