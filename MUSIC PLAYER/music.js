let filteredTracks = [...tracks];
let currentIndex = 0;
let lastVolume = 1;

const audio = document.getElementById("audio");
const playlistEl = document.querySelector(".playlist");
const album = document.querySelector(".album");
const playBtn = document.getElementById("play");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const skipBack = document.getElementById("skipBack");
const skipForward = document.getElementById("skipForward");
const progress = document.querySelector(".progress");
const volume = document.getElementById("volume");
const muteBtn = document.getElementById("muteBtn");
const titleEl = document.getElementById("title");
const artistEl = document.getElementById("artist");
const currentEl = document.getElementById("current");
const durationEl = document.getElementById("duration");
const search = document.querySelector(".search");
const filter = document.querySelector(".filter");

function renderPlaylist(list) {
  playlistEl.innerHTML = "";
  list.forEach((t, i) => {
    const li = document.createElement("li");
    li.textContent = `${t.title} — ${t.artist}`;
    li.onclick = () => loadTrack(i);
    if (i === currentIndex) li.classList.add("active");
    playlistEl.appendChild(li);
  });
}

function loadTrack(index) {
  currentIndex = index;
  const track = filteredTracks[index];
  if (!track) return;

  audio.src = track.src;
  titleEl.textContent = track.title;
  artistEl.textContent = track.artist;

  audio.play();
  album.classList.add("playing");
  playBtn.textContent = "⏸";
  renderPlaylist(filteredTracks);
}

function formatTime(t) {
  if (!t) return "0:00";
  return `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
}

playBtn.onclick = () => {
  if (audio.paused) {
    audio.play();
    album.classList.add("playing");
    playBtn.textContent = "⏸";
  } else {
    audio.pause();
    album.classList.remove("playing");
    playBtn.textContent = "▶";
  }
};

prevBtn.onclick = () =>
  loadTrack((currentIndex - 1 + filteredTracks.length) % filteredTracks.length);

nextBtn.onclick = () => loadTrack((currentIndex + 1) % filteredTracks.length);

audio.ontimeupdate = () => {
  progress.value = (audio.currentTime / audio.duration) * 100 || 0;
  currentEl.textContent = formatTime(audio.currentTime);
  durationEl.textContent = formatTime(audio.duration);
};
skipBack.onclick = () => {
  audio.currentTime = Math.max(audio.currentTime - 10, 0);
};

skipForward.onclick = () => {
  audio.currentTime = Math.min(audio.currentTime + 10, audio.duration || 0);
};

progress.oninput = () =>
  (audio.currentTime = (progress.value / 100) * audio.duration);

volume.oninput = () => {
  audio.volume = volume.value;
  if (audio.volume > 0) {
    lastVolume = audio.volume;
    muteBtn.textContent = "🔊";
  }
};

muteBtn.onclick = () => {
  if (audio.volume > 0) {
    lastVolume = audio.volume;
    audio.volume = 0;
    volume.value = 0;
    muteBtn.textContent = "🔇";
  } else {
    audio.volume = lastVolume;
    volume.value = lastVolume;
    muteBtn.textContent = "🔊";
  }
};

audio.onended = () => nextBtn.click();

function applyFilters() {
  const q = search.value.toLowerCase();
  const cat = filter.value;

  filteredTracks = tracks.filter(
    (t) =>
      (t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q)) &&
      (cat === "all" || t.category === cat),
  );

  currentIndex = 0;
  renderPlaylist(filteredTracks);
  if (filteredTracks.length) loadTrack(0);
}

search.oninput = applyFilters;
filter.onchange = applyFilters;

renderPlaylist(filteredTracks);
