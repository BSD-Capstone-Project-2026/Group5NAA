/* ==============================
   session.js — Study Session screen
   User Story #150: focus timer + soft background music
   Soundscapes are synthesised with the Web Audio API (no audio files needed).
   Music plays only on this screen; it stops when the student stops it, leaves
   the screen, cancels the timer, or the timer reaches zero.
   ============================== */

/* ───────────── Audio engine ───────────── */
const SOUNDSCAPES = [
  { id: 'lofi',  label: 'Lo-Fi',       icon: '🎹', desc: 'Warm chords with vinyl crackle' },
  { id: 'rain',  label: 'Rain',        icon: '🌧', desc: 'Steady rain with soft drops' },
  { id: 'ocean', label: 'Ocean Waves', icon: '🌊', desc: 'Slow rolling waves' },
  { id: 'brown', label: 'Brown Noise', icon: '〰', desc: 'Deep, smooth noise' },
];

const StudyMusic = (() => {
  let ctx = null, master = null, volume = 0.5, selected = 'lofi';
  let active = null;                       // { id, bus, rig }
  const FADE = 0.5;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = volume;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  const noiseCache = {};
  function noiseBuffer(kind) {
    if (noiseCache[kind]) return noiseCache[kind];
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      if (kind === 'brown') { last = (last + 0.02 * white) / 1.02; d[i] = last * 3.5; }
      else d[i] = white;
    }
    return (noiseCache[kind] = buf);
  }

  // rig collects everything a soundscape creates so stop() can tear it all down
  function newRig() { return { nodes: [], timers: [] }; }
  function track(rig, n) { rig.nodes.push(n); return n; }
  function loopNoise(rig, kind) {
    const s = track(rig, ctx.createBufferSource());
    s.buffer = noiseBuffer(kind); s.loop = true; s.start();
    return s;
  }
  function filt(rig, type, freq, q = 0.7) {
    const f = track(rig, ctx.createBiquadFilter());
    f.type = type; f.frequency.value = freq; f.Q.value = q; return f;
  }
  function gain(rig, v) { const g = track(rig, ctx.createGain()); g.gain.value = v; return g; }
  function lfo(rig, hz, depth, param) {
    const o = track(rig, ctx.createOscillator()); o.frequency.value = hz; o.start();
    const g = gain(rig, depth); o.connect(g); g.connect(param);
  }

  const BUILD = {
    rain(rig, out) {
      const hiss = loopNoise(rig, 'white');
      hiss.connect(filt(rig, 'highpass', 800)).connect(filt(rig, 'lowpass', 7500)).connect(gain(rig, 0.16)).connect(out);
      const rumble = loopNoise(rig, 'brown');
      rumble.connect(filt(rig, 'lowpass', 500)).connect(gain(rig, 0.3)).connect(out);
      const drop = () => {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
        o.type = 'sine'; o.frequency.value = 1800 + Math.random() * 2400;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.03, t + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
        o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.07);
        rig.timers.push(setTimeout(drop, 60 + Math.random() * 260));
      };
      drop();
    },

    ocean(rig, out) {
      const n = loopNoise(rig, 'brown');
      const lp = filt(rig, 'lowpass', 450);
      const wave = gain(rig, 0.55);
      n.connect(lp).connect(wave).connect(out);
      lfo(rig, 0.09, 280, lp.frequency);     // brightness swells with each wave
      lfo(rig, 0.09, 0.35, wave.gain);       // loudness swells too
    },

    brown(rig, out) {
      loopNoise(rig, 'brown').connect(filt(rig, 'lowpass', 700)).connect(gain(rig, 0.7)).connect(out);
    },

    lofi(rig, out) {
      const chords = [
        [174.61, 220.00, 261.63, 329.63],   // Fmaj7
        [164.81, 196.00, 246.94, 293.66],   // Em7
        [146.83, 174.61, 220.00, 261.63],   // Dm7
        [130.81, 164.81, 196.00, 246.94],   // Cmaj7
      ];
      const pad = filt(rig, 'lowpass', 950);
      pad.connect(out);
      let step = 0;
      const play = () => {
        const t = ctx.currentTime, chord = chords[step++ % chords.length];
        [...chord, chord[0] / 2].forEach((f, i) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = i === 4 ? 'sine' : 'triangle';
          o.frequency.value = f; o.detune.value = (Math.random() - 0.5) * 12;
          const peak = i === 4 ? 0.12 : 0.06;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(peak, t + 1.0);
          g.gain.linearRampToValueAtTime(peak * 0.7, t + 3.0);
          g.gain.linearRampToValueAtTime(0.0001, t + 4.6);
          o.connect(g); g.connect(pad); o.start(t); o.stop(t + 4.7);
        });
      };
      play();
      rig.timers.push(setInterval(play, 4000));

      // vinyl hiss + occasional pops
      loopNoise(rig, 'white').connect(filt(rig, 'highpass', 5000)).connect(gain(rig, 0.012)).connect(out);
      const popFilter = filt(rig, 'highpass', 2500);
      const popGain = gain(rig, 0.08);
      popFilter.connect(popGain).connect(out);
      const pop = () => {
        const s = ctx.createBufferSource();
        s.buffer = noiseBuffer('white');
        s.connect(popFilter);
        s.start(0, Math.random() * 2, 0.012);
        rig.timers.push(setTimeout(pop, 120 + Math.random() * 700));
      };
      pop();
    },
  };

  function teardown(a) {
    a.rig.timers.forEach(t => { clearTimeout(t); clearInterval(t); });
    a.rig.nodes.forEach(n => { try { if (n.stop) n.stop(); } catch {} try { n.disconnect(); } catch {} });
    try { a.bus.disconnect(); } catch {}
  }

  function fadeOutAndDrop(a) {
    const t = ctx.currentTime;
    a.bus.gain.cancelScheduledValues(t);
    a.bus.gain.setValueAtTime(a.bus.gain.value, t);
    a.bus.gain.linearRampToValueAtTime(0, t + FADE);
    a.rig.timers.forEach(x => { clearTimeout(x); clearInterval(x); });   // stop scheduling new sounds now
    setTimeout(() => teardown(a), FADE * 1000 + 80);
  }

  return {
    get selected() { return selected; },
    get volume()   { return volume; },
    isPlaying: () => !!active,
    select(id) { selected = id; if (active) this.play(id); },
    play(id = selected) {
      if (!ensureCtx() || !BUILD[id]) return false;
      selected = id;
      if (active) fadeOutAndDrop(active);
      const bus = ctx.createGain(), rig = newRig();
      bus.gain.setValueAtTime(0, ctx.currentTime);
      bus.gain.linearRampToValueAtTime(1, ctx.currentTime + FADE);
      bus.connect(master);
      BUILD[id](rig, bus);
      active = { id, bus, rig };
      return true;
    },
    stop() {
      if (!active) return;
      fadeOutAndDrop(active);
      active = null;
    },
    setVolume(v) {            // v: 0..1
      volume = Math.max(0, Math.min(1, v));
      if (master) master.gain.value = volume;
    },
  };
})();

/* ───────────── Music widget UI ───────────── */
function renderMusicWidget() {
  const box = document.getElementById('sound-options');
  if (!box) return;
  box.innerHTML = SOUNDSCAPES.map(s => `
    <button type="button" role="radio" aria-checked="${s.id === StudyMusic.selected}"
            class="sound-opt${s.id === StudyMusic.selected ? ' selected' : ''}" data-sound="${s.id}"
            onclick="chooseSoundscape('${s.id}')">
      <span class="sound-icon">${s.icon}</span>
      <span class="sound-name">${s.label}</span>
      <span class="sound-desc">${s.desc}</span>
    </button>`).join('');
  document.getElementById('music-volume').value = Math.round(StudyMusic.volume * 100);
  updateMusicButtons();
}

function updateMusicButtons() {
  const btn = document.getElementById('btn-music-toggle');
  const status = document.getElementById('music-status');
  if (!btn) return;
  const playing = StudyMusic.isPlaying();
  btn.textContent = playing ? '■ Stop' : '▶ Play';
  btn.classList.toggle('btn-primary', !playing);
  btn.classList.toggle('btn-ghost', playing);
  const s = SOUNDSCAPES.find(x => x.id === StudyMusic.selected);
  status.textContent = playing
    ? `Now playing: ${s.label}. Music stops when you leave this screen or the timer ends.`
    : 'Pick a soundscape and press play. Music stops when you leave this screen or when the timer ends.';
}

function chooseSoundscape(id) {
  StudyMusic.select(id);          // switches live if already playing
  renderMusicWidget();
}

function toggleStudyMusic() {
  if (StudyMusic.isPlaying()) StudyMusic.stop();
  else if (!StudyMusic.play()) { toast('Audio isn’t supported in this browser.', 'error'); return; }
  updateMusicButtons();
}

function setStudyMusicVolume(v) { StudyMusic.setVolume(Number(v) / 100); }

/** Called whenever the student leaves the Study Session screen. */
function stopStudyMusic() {
  if (!StudyMusic.isPlaying()) return;
  StudyMusic.stop();
  updateMusicButtons();
}

/* ───────────── Focus timer ───────────── */
const StudyTimer = { endAt: null, totalMs: 0, handle: null };

function fmtClock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const mm = String(m).padStart(2, '0'), ss = String(sec).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

function setSessionMinutes(m) {
  if (StudyTimer.endAt) return;                       // locked while running
  document.getElementById('session-minutes').value = m;
  updateTimerDisplay();
}

function readSessionMinutes() {
  const m = Number(document.getElementById('session-minutes').value);
  return Number.isFinite(m) && m >= 1 && m <= 240 ? Math.round(m) : null;
}

function updateTimerDisplay() {
  const timeEl = document.getElementById('session-time');
  if (!timeEl) return;
  const running = !!StudyTimer.endAt;
  const remaining = running ? StudyTimer.endAt - Date.now() : (readSessionMinutes() || 0) * 60000;
  timeEl.textContent = fmtClock(remaining);
  document.getElementById('session-status').textContent = running ? 'Focus time — stay with it' : 'Ready to focus';
  document.getElementById('btn-session-start').classList.toggle('hidden', running);
  document.getElementById('btn-session-cancel').classList.toggle('hidden', !running);
  document.getElementById('session-minutes').disabled = running;
  document.querySelectorAll('#session-presets button').forEach(b => b.disabled = running);
}

function startStudyTimer() {
  if (StudyTimer.endAt) return;
  const m = readSessionMinutes();
  if (!m) { toast('Enter a session length between 1 and 240 minutes.', 'error'); return; }
  StudyTimer.totalMs = m * 60000;
  StudyTimer.endAt = Date.now() + StudyTimer.totalMs;   // wall-clock based, so background throttling can't drift it
  StudyTimer.handle = setInterval(tickStudyTimer, 250);
  updateTimerDisplay();
}

function tickStudyTimer() {
  if (!StudyTimer.endAt) return;
  if (StudyTimer.endAt - Date.now() <= 0) { finishStudyTimer(); return; }
  updateTimerDisplay();
}

function clearStudyTimer() {
  clearInterval(StudyTimer.handle);
  StudyTimer.handle = null; StudyTimer.endAt = null;
}

/** Timer reached zero → music stops automatically. */
function finishStudyTimer() {
  clearStudyTimer();
  stopStudyMusic();
  updateTimerDisplay();
  toast('Study session complete — nice work! 🎉', 'success');
}

/** Student cancelled the timer → music stops too. */
function cancelStudyTimer() {
  clearStudyTimer();
  stopStudyMusic();
  updateTimerDisplay();
  toast('Study session cancelled.', 'info');
}

/** Used on sign-out. */
function resetStudySession() {
  clearStudyTimer();
  stopStudyMusic();
}

function renderSession() {
  renderMusicWidget();
  updateTimerDisplay();
  const mins = document.getElementById('session-minutes');
  if (mins && !mins._bound) { mins._bound = true; mins.addEventListener('input', updateTimerDisplay); }
}
