import { useState, useEffect, useRef } from "react";
import { supabase } from "./supabaseClient";
const SAMPLE_LYRICS = [
{
id: 1,
text: "And I'll never be lonely again\nIn the arms of the angel",
artist: "Sarah McLachlan",
song: "Angel",
album: "Surfacing",
tags: ["melancholic", "hopeful", "soulful"],
likes: 2841,
color: "#c9a96e",
},
{
id: 2,
text: "We accept the love we think we deserve.",
artist: "The Perks of Being a Wallflower",
song: "— Stephen Chbosky",
album: "",
tags: ["introspective", "raw", "poetic"],
likes: 5103,
color: "#8b9fc1",
},
{
id: 3,
text: "I am the master of my fate,\nI am the captain of my soul.",
artist: "William Ernest Henley",
song: "Invictus",
album: "",
tags: ["powerful", "triumphant", "poetic"],
likes: 3720,
color: "#b07d6e",
},
{
id: 4,
text: "Blackbird singing in the dead of night\nTake these broken wings and learn to fly",
artist: "The Beatles",
song: "Blackbird",
album: "The White Album",
tags: ["hopeful", "gentle", "timeless"],
likes: 4412,
color: "#7a9e7e",
},
{

id: 5,
text: "It's only after we've lost everything\nthat we're free to do anything.",
artist: "Fight Club",
song: "— Chuck Palahniuk",
album: "",
tags: ["raw", "liberating", "dark"],
likes: 2998,
color: "#9e7ab0",
},
{
id: 6,
text: "Hello darkness, my old friend\nI've come to talk with you again",
artist: "Simon & Garfunkel",
song: "The Sound of Silence",
album: "Wednesday Morning, 3 A.M.",
tags: ["melancholic", "iconic", "poetic"],
likes: 6201,
color: "#6b8cae",
},
{
id: 7,
text: "Don't gain the world and lose your soul,\nwisdom is better than silver or gold.",
artist: "Bob Marley",
song: "Zion Train",
album: "Uprising",
tags: ["wise", "spiritual", "timeless"],
likes: 3887,
color: "#c4a35a",
},
{
id: 8,
text: "Every passing minute is another chance\nto turn it all around.",
artist: "Vanilla Sky",
song: "— Cameron Crowe",
album: "",
tags: ["hopeful", "motivating", "cinematic"],
likes: 2104,
color: "#d4846a",
},
];
const MOODS = ["All", "melancholic", "hopeful", "poetic", "raw", "timeless", "introspective", "powerful", "spiritual"];
const tagColors = {
melancholic: "#7a8fa6",
hopeful: "#8fb07a",
poetic: "#b07aa6",

raw: "#c07a6a",
timeless: "#c4aa6a",
introspective: "#6a8ab0",
powerful: "#b08a6a",
spiritual: "#7aaa8a",
soulful: "#a08070",
gentle: "#90a890",
iconic: "#8090b0",
wise: "#b0a060",
dark: "#806080",
liberating: "#80a090",
triumphant: "#c09060",
cinematic: "#9080a0",
motivating: "#90b070",
};
function LyricCard({ lyric, index, onLike, liked }) {
const [hovered, setHovered] = useState(false);
return (
<div
className="lyric-card"
style={{
animationDelay: `${index * 0.08}s`,
"--accent": lyric.color,
}}
onMouseEnter={() => setHovered(true)}
onMouseLeave={() => setHovered(false)}
>
<div className="card-glow" style={{ opacity: hovered ? 1 : 0 }} />
<div className="card-quote-mark">"</div>
<p className="card-lyric">{lyric.text}</p>
<div className="card-meta">
<div className="card-artist-info">
<span className="card-artist">{lyric.artist}</span>
{lyric.song && <span className="card-song">{lyric.song}</span>}
</div>
</div>
<div className="card-tags">
{lyric.tags.map((tag) => (
<span
key={tag}
className="tag"
style={{ background: `${tagColors[tag] || "#888"}22`, color: tagColors[tag] || "#aaa", border: `1px solid ${tagColors[tag] || "#888"}44` }}
>
{tag}
</span>

))}
</div>
<div className="card-footer">
<button
className={`like-btn ${liked ? "liked" : ""}`}
onClick={() => onLike(lyric.id)}
>
<span className="heart">{liked ? "♥" : "♡"}</span>
<span className="like-count">{liked ? lyric.likes + 1 : lyric.likes}</span>
</button>
<button className="share-btn">share</button>
</div>
<div className="card-accent-bar" style={{ background: lyric.color }} />
</div>
);
}
function FloatingNote({ style }) {
return <div className="floating-note" style={style}>♪</div>;
}
export default function LyricFlow() {
const [activeTag, setActiveTag] = useState("All");
const [liked, setLiked] = useState(new Set());
const [searchVal, setSearchVal] = useState("");
const [submitted, setSubmitted] = useState(false);
const [shareText, setShareText] = useState("");
const [shareArtist, setShareArtist] = useState("");
const [shareSong, setShareSong] = useState("");
const [dbLyrics, setDbLyrics] = useState([]);
const [saveError, setSaveError] = useState("");
const [shareTags, setShareTags] = useState([]);

const toggleShareTag = (tag) => {
  setShareTags((prev) =>
    prev.includes(tag)
      ? prev.filter((t) => t !== tag)
      : prev.length < 3
      ? [...prev, tag]
      : prev
  );
};

useEffect(() => {
  async function loadLyrics() {
    const { data, error } = await supabase
      .from("lyrics")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("Could not load lyrics:", error.message);
      return;
    }
    setDbLyrics(
      data.map((row) => ({
        id: `db-${row.id}`,
        text: row.content,
        artist: row.artist,
        song: row.song || "",
        album: "",
        tags: row.tags,
        likes: row.likes,
        color: row.color,
      }))
    );
  }
  loadLyrics();
}, []);

const allLyrics = [
  ...dbLyrics,
  ...SAMPLE_LYRICS.map((l) => ({ ...l, id: `sample-${l.id}` })),
];
const filtered = allLyrics.filter((l) => {
const matchTag = activeTag === "All" || l.tags.includes(activeTag);
const matchSearch =
searchVal === "" ||
l.text.toLowerCase().includes(searchVal.toLowerCase()) ||
l.artist.toLowerCase().includes(searchVal.toLowerCase());
return matchTag && matchSearch;
});
const handleLike = (id) => {
setLiked((prev) => {
const next = new Set(prev);
next.has(id) ? next.delete(id) : next.add(id);
return next;
});
};

const handleShare = async () => {
  if (!shareText.trim() || !shareArtist.trim()) return;
  setSaveError("");

  const { data, error } = await supabase
    .from("lyrics")
    .insert({
      content: shareText.trim(),
      artist: shareArtist.trim(),
      song: shareSong.trim() || null,
            tags: shareTags,
    })
    .select()
    .single();

  if (error) {
    setSaveError("Couldn't save your lyric. Please try again.");
    return;
  }

  setDbLyrics((prev) => [
    {
      id: `db-${data.id}`,
      text: data.content,
      artist: data.artist,
      song: data.song || "",
      album: "",
      tags: data.tags,
      likes: data.likes,
      color: data.color,
    },
    ...prev,
  ]);
  setSubmitted(true);
  setTimeout(() => {
    setSubmitted(false);
    setShareText("");
    setShareArtist("");
    setShareSong("");
        setShareTags([]);
  }, 2500);
};

const notes = [
{ top: "10%", left: "5%", animationDelay: "0s", fontSize: "1.2rem", opacity: 0.08 },
{ top: "25%", right: "4%", animationDelay: "1.4s", fontSize: "0.9rem", opacity: 0.06 },
{ top: "55%", left: "3%", animationDelay: "2.8s", fontSize: "1.5rem", opacity: 0.07 },
{ top: "75%", right: "6%", animationDelay: "0.7s", fontSize: "1rem", opacity: 0.05 },
{ top: "88%", left: "8%", animationDelay: "2s", fontSize: "1.3rem", opacity: 0.06 },
];
return (
<>
<style>{`
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=DM+Mono:wght@300;400&display=swap');
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
body {
background: #0d0d0f;
color: #e8e0d5;
font-family: 'Cormorant Garamond', Georgia, serif;
min-height: 100vh;
}
.app {
min-height: 100vh;
background: #0d0d0f;
position: relative;
overflow-x: hidden;
}
.bg-texture {
position: fixed;
inset: 0;
background:
radial-gradient(ellipse at 20% 20%, #1a1520 0%, transparent 50%),
radial-gradient(ellipse at 80% 80%, #101520 0%, transparent 50%),

radial-gradient(ellipse at 50% 50%, #12100f 0%, #0d0d0f 100%);
pointer-events: none;
z-index: 0;
}
.floating-note {
position: fixed;
color: #e8e0d5;
font-family: serif;
pointer-events: none;
z-index: 1;
animation: floatNote 8s ease-in-out infinite;
}
@keyframes floatNote {
0%, 100% { transform: translateY(0px) rotate(-5deg); }
50% { transform: translateY(-18px) rotate(5deg); }
}
header {
position: relative;
z-index: 10;
padding: 3rem 2rem 2rem;
text-align: center;
border-bottom: 1px solid #ffffff0a;
}
.logo {
font-size: 3.2rem;
font-weight: 300;
letter-spacing: 0.15em;
color: #e8e0d5;
font-style: italic;
line-height: 1;
}
.logo span {
color: #c9a96e;
font-style: normal;
font-weight: 600;
}
.tagline {
font-family: 'DM Mono', monospace;
font-size: 0.7rem;
letter-spacing: 0.3em;
color: #6a6258;

margin-top: 0.6rem;
text-transform: uppercase;
}
.search-bar {
margin-top: 1.8rem;
display: flex;
justify-content: center;
}
.search-bar input {
background: #ffffff06;
border: 1px solid #ffffff12;
color: #e8e0d5;
font-family: 'Cormorant Garamond', serif;
font-size: 1rem;
padding: 0.65rem 1.4rem;
border-radius: 100px;
width: 320px;
outline: none;
transition: border-color 0.3s;
}
.search-bar input::placeholder { color: #4a4540; }
.search-bar input:focus { border-color: #c9a96e55; }
.mood-bar {
position: relative;
z-index: 10;
display: flex;
gap: 0.5rem;
overflow-x: auto;
padding: 1.4rem 2rem;
justify-content: center;
flex-wrap: wrap;
border-bottom: 1px solid #ffffff08;
}
.mood-bar::-webkit-scrollbar { display: none; }
.mood-btn {
font-family: 'DM Mono', monospace;
font-size: 0.68rem;
letter-spacing: 0.12em;
padding: 0.4rem 1rem;
border-radius: 100px;
border: 1px solid #ffffff14;

background: transparent;
color: #7a7068;
cursor: pointer;
transition: all 0.25s;
text-transform: uppercase;
white-space: nowrap;
}
.mood-btn:hover { color: #e8e0d5; border-color: #ffffff30; }
.mood-btn.active {
background: #c9a96e18;
color: #c9a96e;
border-color: #c9a96e55;
}
.grid {
position: relative;
z-index: 10;
display: grid;
grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
gap: 1.5rem;
padding: 2rem;
max-width: 1200px;
margin: 0 auto;
}
.lyric-card {
position: relative;
background: #13121a;
border: 1px solid #ffffff0c;
border-radius: 16px;
padding: 2rem 1.8rem 1.5rem;
overflow: hidden;
cursor: default;
animation: cardIn 0.5s ease both;
transition: transform 0.3s, border-color 0.3s;
}
.lyric-card:hover {
transform: translateY(-4px);
border-color: color-mix(in srgb, var(--accent) 35%, transparent);
}
@keyframes cardIn {
from { opacity: 0; transform: translateY(20px); }
to { opacity: 1; transform: translateY(0); }
}

.card-glow {
position: absolute;
inset: 0;
background: radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--accent) 8%, transparent), transparent 70%);
pointer-events: none;
transition: opacity 0.4s;
}
.card-quote-mark {
font-size: 4rem;
line-height: 1;
color: var(--accent);
opacity: 0.25;
font-family: Georgia, serif;
position: absolute;
top: 0.5rem;
left: 1.2rem;
pointer-events: none;
}
.card-lyric {
font-size: 1.15rem;
font-weight: 300;
line-height: 1.7;
color: #ddd5c8;
white-space: pre-line;
margin-top: 1.2rem;
font-style: italic;
position: relative;
z-index: 1;
}
.card-meta {
margin-top: 1.2rem;
padding-top: 0.9rem;
border-top: 1px solid #ffffff08;
}
.card-artist {
display: block;
font-size: 0.95rem;
font-weight: 600;
color: var(--accent);
font-style: normal;
letter-spacing: 0.02em;
}

.card-song {
display: block;
font-family: 'DM Mono', monospace;
font-size: 0.65rem;
color: #5a5248;
letter-spacing: 0.08em;
margin-top: 0.2rem;
text-transform: uppercase;
}
.card-tags {
display: flex;
flex-wrap: wrap;
gap: 0.4rem;
margin-top: 1rem;
}
.tag {
font-family: 'DM Mono', monospace;
font-size: 0.6rem;
letter-spacing: 0.1em;
padding: 0.25rem 0.65rem;
border-radius: 100px;
text-transform: uppercase;
}
.card-footer {
display: flex;
align-items: center;
justify-content: space-between;
margin-top: 1.1rem;
}
.like-btn {
display: flex;
align-items: center;
gap: 0.45rem;
background: none;
border: none;
cursor: pointer;
font-family: 'DM Mono', monospace;
font-size: 0.7rem;
color: #5a5248;
transition: color 0.2s;
padding: 0;
}

.like-btn:hover { color: #c07070; }
.like-btn.liked { color: #c07070; }
.like-btn.liked .heart { animation: heartPop 0.3s ease; }
@keyframes heartPop {
0% { transform: scale(1); }
50% { transform: scale(1.5); }
100% { transform: scale(1); }
}
.heart { font-size: 1rem; }
.like-count { color: inherit; }
.share-btn {
font-family: 'DM Mono', monospace;
font-size: 0.65rem;
letter-spacing: 0.12em;
text-transform: uppercase;
background: none;
border: 1px solid #ffffff12;
color: #5a5248;
padding: 0.3rem 0.8rem;
border-radius: 100px;
cursor: pointer;
transition: all 0.2s;
}
.share-btn:hover { color: #e8e0d5; border-color: #ffffff30; }
.card-accent-bar {
position: absolute;
bottom: 0;
left: 0;
right: 0;
height: 2px;
opacity: 0.4;
}
.submit-section {
position: relative;
z-index: 10;
max-width: 580px;
margin: 1rem auto 4rem;
padding: 0 2rem;
}

.submit-header {
font-size: 1.6rem;
font-weight: 300;
font-style: italic;
color: #c9a96e;
margin-bottom: 1.4rem;
text-align: center;
letter-spacing: 0.05em;
}
.submit-card {
background: #13121a;
border: 1px solid #ffffff0c;
border-radius: 16px;
padding: 2rem;
}
.submit-card textarea,
.submit-card input {
width: 100%;
background: #ffffff05;
border: 1px solid #ffffff10;
color: #e8e0d5;
font-family: 'Cormorant Garamond', serif;
border-radius: 10px;
padding: 0.9rem 1.1rem;
outline: none;
transition: border-color 0.3s;
resize: none;
display: block;
}
.submit-card textarea {
font-size: 1.05rem;
font-style: italic;
line-height: 1.6;
height: 110px;
margin-bottom: 0.9rem;
}
.submit-card input {
font-size: 0.95rem;
margin-bottom: 0.9rem;
}
.submit-card textarea::placeholder,
.submit-card input::placeholder { color: #3a3530; }

.submit-card textarea:focus,
.submit-card input:focus { border-color: #c9a96e44; }
.submit-row {
display: flex;
gap: 0.8rem;
}
.submit-row input { margin-bottom: 0; }
.submit-btn {
font-family: 'DM Mono', monospace;
font-size: 0.72rem;
letter-spacing: 0.15em;
text-transform: uppercase;
background: #c9a96e18;
border: 1px solid #c9a96e55;
color: #c9a96e;
padding: 0.75rem 2rem;
border-radius: 100px;
cursor: pointer;
transition: all 0.25s;
margin-top: 1.1rem;
width: 100%;
}
.submit-btn:hover {
background: #c9a96e30;
border-color: #c9a96e99;
}
.success-msg {
text-align: center;
font-style: italic;
color: #c9a96e;
font-size: 1.1rem;
padding: 1.5rem;
animation: fadeIn 0.4s ease;
}
@keyframes fadeIn {
from { opacity: 0; transform: translateY(8px); }
to { opacity: 1; transform: translateY(0); }
}
.section-divider {

position: relative;
z-index: 10;
text-align: center;
padding: 2.5rem 2rem 1.5rem;
}
.section-divider-line {
display: inline-flex;
align-items: center;
gap: 1rem;
color: #3a3530;
font-family: 'DM Mono', monospace;
font-size: 0.65rem;
letter-spacing: 0.2em;
text-transform: uppercase;
}
.section-divider-line::before,
.section-divider-line::after {
content: '';
display: block;
width: 60px;
height: 1px;
background: #3a3530;
}
        .mood-picker {
          margin-bottom: 0.9rem;
        }

        .mood-picker-label {
          font-family: 'DM Mono', monospace;
          font-size: 0.62rem;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: #5a5248;
          margin-bottom: 0.6rem;
        }

        .mood-picker-row {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
        }

        .mood-picker .mood-btn {
          font-size: 0.6rem;
          padding: 0.3rem 0.8rem;
        }
`}</style>
<div className="app">
<div className="bg-texture" />
{notes.map((n, i) => <FloatingNote key={i} style={n} />)}
<header>
<div className="logo">lyric<span>flow</span></div>
<div className="tagline">words that move you · share what resonates</div>
<div className="search-bar">
<input
type="text"
placeholder="search lyrics, artists..."
value={searchVal}
onChange={(e) => setSearchVal(e.target.value)}
/>
</div>
</header>
<div className="mood-bar">
{MOODS.map((m) => (
<button

key={m}
className={`mood-btn ${activeTag === m ? "active" : ""}`}
onClick={() => setActiveTag(m)}
>
{m}
</button>
))}
</div>
<div className="grid">
{filtered.map((lyric, i) => (
<LyricCard
key={lyric.id}
lyric={lyric}
index={i}
onLike={handleLike}
liked={liked.has(lyric.id)}
/>
))}
</div>
<div className="section-divider">
<div className="section-divider-line">share your own</div>
</div>
<div className="submit-section">
<div className="submit-card">
{submitted ? (
<div className="success-msg">✦ Your lyric is floating out into the world ✦</div>
) : (
<>
<textarea
placeholder="Paste a lyric that moves you..."
value={shareText}
onChange={(e) => setShareText(e.target.value)}
maxLength={200}
/>
<div className="mood-picker">
  <div className="mood-picker-label">pick up to 3 moods</div>
  <div className="mood-picker-row">
    {MOODS.filter((m) => m !== "All").map((m) => (
      <button
        key={m}
        type="button"
        className={`mood-btn ${shareTags.includes(m) ? "active" : ""}`}
        onClick={() => toggleShareTag(m)}
      >
        {m}
      </button>
    ))}
  </div>
</div>
<div className="submit-row">
<input
type="text"
placeholder="Artist or author"
value={shareArtist}
onChange={(e) => setShareArtist(e.target.value)}
/>
<input
type="text"
placeholder="Song or work (optional)"
value={shareSong}

onChange={(e) => setShareSong(e.target.value)}
/>
</div>
<button className="submit-btn" onClick={handleShare}>
share this lyric
</button>
{saveError && <div className="success-msg">{saveError}</div>}
</>
)}
</div>
</div>
</div>
</>
);
}