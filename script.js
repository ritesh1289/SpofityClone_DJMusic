// ELEMENTS
const playlistEl = document.getElementById('playlist');
const audio = document.getElementById('audio');
const progress = document.getElementById('progress');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const playBtn = document.getElementById('playBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');

let currentIndex = 0;
let isPlaying = false;
let currentCategory = "All";
let searchQuery = "";

// SONGS (include cat arrays for category filtering)
const songs = [
  {
    title: "Saiyaara-(SambalpuriStar.In)",
    artist: "Sample",
    duration: "03:57",
    src: "Saiyaara-(SambalpuriStar.In).mp3",
    img: "https://picsum.photos/seed/1/200/200",
    cat: ["Friends","Love"]
  },
  {
    title: "Luke-Bergs-Shine-Like-The-Sun",
    artist: "Sample",
    duration: "02:38",
    src: "Luke-Bergs-Shine-Like-The-Sun.mp3",
    img: "https://picsum.photos/seed/2/200/20",
    cat: ["Game",]
  },

  {
    title: "Paaro-(SambalpuriStar.In)",
    artist: "Sample",
    duration: "02:33",
    src: "Paaro-(SambalpuriStar.In).mp3",
    img: "https://picsum.photos/seed/2/200/200",
    cat: ["Party","Friends"]
  },
  {
    title: "Happy Birthday Song",
    artist: "Birthday",
    duration: "05:34",
    src: "happy-birthday-254480.mp3",
    img: "happy-birthday.jpeg",
    cat: ["Birthday",]
  },
  {
    title: "Ek Ladki Ko Dekha",
    artist: "LOVE - SIDE",
    duration: "04:35",
    src: "Ek Ladki Ko Dekha 1942 A Love.mp3",
    img: "https://picsum.photos/seed/3/200/200",
    cat: ["Love","Anniversary"]
  },
  {
    title: "O Mere Dil Ke Chain",
    artist: "Kishore Kumar",
    duration: "05:34",
    src: "O Mere Dil Ke Chain Lofi - Kishore Kumar.mp3",
    img: "https://picsum.photos/seed/4/200/200",
    cat: ["Love","Depression"]
  },
  {
    title: "Hanuman Chalisa",
    artist: "Devotional",
    duration: "04:08",
    src: "Hanuman Chalisa 2.0.mp3",
    img: "https://picsum.photos/seed/hanuman/200/200",
    cat: ["Bhagwant","Devotional"]
  }
];

// HELPERS
function fmtTime(sec = 0){
  sec = Math.floor(sec);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2,'0')}`;
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlightMatch(text = '', q) {
  if(!q) return text;
  const escaped = escapeRegExp(q);
  const re = new RegExp(escaped, 'ig');
  return text.replace(re, match => `<span class="match">${match}</span>`);
}

// RENDER PLAYLIST (applies category + search filters)
function renderPlaylist(){
  playlistEl.innerHTML = '';

  // iterate songs and render only those matching filters
  songs.forEach((s, i) => {
    // category filter
    if(currentCategory !== "All" && (!Array.isArray(s.cat) || !s.cat.includes(currentCategory))) return;

    // search filter
    const combined = (s.title + ' ' + (s.artist||'') + ' ' + (s.cat||[]).join(' ')).toLowerCase();
    if(searchQuery && !combined.includes(searchQuery)) return;

    const track = document.createElement('div');
    track.className = 'track';
    track.dataset.index = i;

    // highlight search matches
    const titleHtml = highlightMatch(s.title, searchQuery);
    const artistHtml = highlightMatch(s.artist, searchQuery);

    track.innerHTML = `
      <div class="left">
        <div class="thumb"><img src="${s.img}" alt=""></div>
        <div class="meta">
          <div class="title">${titleHtml}</div>
          <div class="artist">${artistHtml}</div>
        </div>
      </div>
      <div class="time">${s.duration || ''}</div>
    `;

    track.addEventListener('click', () => {
      loadTrack(i);
      playAudio();
      scrollTrackIntoView(i);
    });

    playlistEl.appendChild(track);
  });

  // if playlist empty show message
  if(playlistEl.children.length === 0){
    const msg = document.createElement('div');
    msg.style.padding = '18px';
    msg.style.color = 'var(--text-muted)';
    msg.textContent = 'No songs found';
    playlistEl.appendChild(msg);
  }

  highlightCurrent();
}

function highlightCurrent(){
  document.querySelectorAll('.track').forEach(t => t.classList.remove('active'));
  const el = document.querySelector(`.track[data-index="${currentIndex}"]`);
  if(el) el.classList.add('active');
}

function scrollTrackIntoView(index){
  const el = document.querySelector(`.track[data-index="${index}"]`);
  if(el) el.scrollIntoView({behavior: 'smooth', block: 'center'});
}

// LOAD + PLAY/PAUSE
function loadTrack(index){
  currentIndex = index;
  audio.src = songs[index].src;
  audio.load();
  highlightCurrent();
}

function playAudio(){
  if(!audio.src) loadTrack(currentIndex);
  audio.play().catch(err => console.warn("Play blocked:", err));
  isPlaying = true;
  playBtn.classList.add('playing');
  playBtn.setAttribute('aria-pressed','true');
}

function pauseAudio(){
  audio.pause();
  isPlaying = false;
  playBtn.classList.remove('playing');
  playBtn.setAttribute('aria-pressed','false');
}

playBtn.addEventListener('click', () => {
  if(!audio.src) loadTrack(currentIndex);
  if(isPlaying) pauseAudio(); else playAudio();
});

nextBtn.addEventListener('click', () => {
  currentIndex = (currentIndex + 1) % songs.length;
  loadTrack(currentIndex);
  playAudio();
});

prevBtn.addEventListener('click', () => {
  currentIndex = (currentIndex - 1 + songs.length) % songs.length;
  loadTrack(currentIndex);
  playAudio();
});

// PROGRESS
audio.addEventListener('timeupdate', () => {
  if(!isNaN(audio.duration) && audio.duration > 0){
    const pct = (audio.currentTime / audio.duration) * 100;
    progress.value = pct;
    currentTimeEl.textContent = fmtTime(audio.currentTime);
    durationEl.textContent = fmtTime(audio.duration);
  }
});

audio.addEventListener('loadedmetadata', () => {
  if(!isNaN(audio.duration)) durationEl.textContent = fmtTime(audio.duration);
});

progress.addEventListener('input', (e) => {
  if(!isNaN(audio.duration) && audio.duration > 0){
    const pct = e.target.value;
    audio.currentTime = (pct/100) * audio.duration;
  }
});

audio.addEventListener('ended', () => {
  nextBtn.click();
});

// SEARCH - live + button
searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderPlaylist();
});

searchBtn.addEventListener('click', () => {
  searchQuery = searchInput.value.trim().toLowerCase();
  renderPlaylist();
});

// CATEGORY BUTTONS
document.querySelectorAll('.nav-suggest-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-suggest-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCategory = btn.dataset.cat || "All";
    // keep searchQuery as-is so user can combine category + search; if you want to clear search on category change uncomment next line:
    // searchInput.value = searchQuery = '';
    renderPlaylist();
    // scroll to top of playlist
    playlistEl.scrollTop = 0;
  });
});

// keyboard shortcuts (Space, ArrowLeft, ArrowRight, ArrowUp/Down for volume)
window.addEventListener('keydown', (e) => {
  const tag = document.activeElement && document.activeElement.tagName;
  if(tag === 'INPUT' || tag === 'TEXTAREA') return;
  if(e.code === 'Space'){ e.preventDefault(); if(isPlaying) pauseAudio(); else playAudio(); }
  if(e.code === 'ArrowRight'){ e.preventDefault(); nextBtn.click(); }
  if(e.code === 'ArrowLeft'){ e.preventDefault(); prevBtn.click(); }
  if(e.code === 'ArrowUp'){ e.preventDefault(); audio.volume = Math.min(1, +(audio.volume + 0.05).toFixed(2)); }
  if(e.code === 'ArrowDown'){ e.preventDefault(); audio.volume = Math.max(0, +(audio.volume - 0.05).toFixed(2)); }
});

// INIT
function init(){
  renderPlaylist();
  loadTrack(currentIndex);
  // set default volume
  audio.volume = 0.8;
}
init();
