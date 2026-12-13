/* Soundtrack: off by default, starts only after a visitor chooses sound. Loaded on every page.
   One song runs across the whole site: the choice lives in localStorage, the playhead in sessionStorage,
   so the next page picks the song up where the last one left it and fades in fast.
   Pages without the button or the <audio> get both added here. Volume fades use the media element directly. */
window.Soundtrack = (function () {
  'use strict';

  const MUSIC = { src: 'Assets/audio/jazz-loop.mp3', title: 'Mellow Smooth Jazz', volume: 0.35 };
  const ROOT = new URL('../', document.currentScript.src);   // this file sits in /js/
  const KEY = 'ho-sound';       // 'on' | 'off', remembered across visits
  const POS = 'ho-sound-at';    // { t, at }: where the song was when the last page closed

  let audio = document.getElementById('music');
  if (!audio) {
    audio = document.createElement('audio');
    audio.id = 'music';
    audio.loop = true;
    document.body.appendChild(audio);
  }
  let btn = document.getElementById('musicBtn');
  if (!btn) {
    const bar = document.querySelector('.topbar');
    if (bar) {
      bar.insertAdjacentHTML('beforeend',
        '<button class="music-btn" id="musicBtn" type="button" aria-pressed="false" aria-label="Music off" hidden>' +
        '<span class="music-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="music-label">Sound</span></button>');
      btn = document.getElementById('musicBtn');
    }
  }
  const prompt = document.getElementById('soundPrompt');

  let available = false;
  let wanted = false;     // the visitor's choice
  let ducked = false;
  let fadeRaf = 0;
  let started = false;

  const get = (store, k) => { try { return store.getItem(k); } catch (e) { return null; } };
  const set = (store, k, v) => { try { v === null ? store.removeItem(k) : store.setItem(k, v); } catch (e) { /* storage blocked */ } };
  const stored = () => get(localStorage, KEY);

  function fadeTo(volume, ms, done) {
    cancelAnimationFrame(fadeRaf);
    const from = audio.volume;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / ms);
      audio.volume = from + (volume - from) * t;
      if (t < 1) fadeRaf = requestAnimationFrame(step);
      else if (done) done();
    };
    fadeRaf = requestAnimationFrame(step);
  }

  function render() {
    if (!btn) return;
    const on = wanted && !audio.paused;
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Music on, ' + MUSIC.title : 'Music off');
    btn.querySelector('.music-label').textContent = on ? 'Sound on' : 'Sound';
  }

  // remember where the song is, so the next page can carry on from here
  function savePos() {
    if (wanted && !audio.paused) set(sessionStorage, POS, JSON.stringify({ t: audio.currentTime, at: Date.now() }));
  }

  function play(fast) {
    if (!available) return;
    wanted = true;
    set(localStorage, KEY, 'on');
    audio.volume = 0;
    audio.play().then(() => {
      fadeTo(ducked ? 0.04 : MUSIC.volume, fast ? 400 : 2000);
      render();
    }).catch(() => {
      // Autoplay blocked (Safari, Firefox): carry on at the visitor's first tap, click or key
      const once = () => {
        ['pointerup', 'touchend', 'keydown'].forEach((t) => window.removeEventListener(t, once, true));
        play(true);
      };
      ['pointerup', 'touchend', 'keydown'].forEach((t) => window.addEventListener(t, once, true));
      render();
    });
  }

  function stop(remember) {
    wanted = false;
    if (remember) set(localStorage, KEY, 'off');
    set(sessionStorage, POS, null);
    fadeTo(0, 900, () => { audio.pause(); render(); });
    render();
  }

  function resume() {
    let pos = null;
    try { pos = JSON.parse(get(sessionStorage, POS)); } catch (e) { /* bad value */ }
    if (pos && isFinite(pos.t)) {
      const gap = (Date.now() - pos.at) / 1000;
      // a page change takes a moment: add it back so the beat lands where it would have
      const t = pos.t + (gap > 0 && gap < 15 ? gap : 0);
      audio.currentTime = audio.duration ? t % audio.duration : t;
    }
    play(Boolean(pos));
  }

  function hidePrompt() { if (prompt) prompt.hidden = true; }

  function showPrompt() {
    if (!available || stored() || !prompt) return;
    prompt.hidden = false;
  }

  function duck(on) {
    ducked = on;
    if (!wanted || audio.paused) return;
    fadeTo(on ? 0.04 : MUSIC.volume, on ? 500 : 1500);
  }

  function init() {
    if (started || !btn) return;
    started = true;
    audio.addEventListener('loadedmetadata', () => {
      if (available) return;
      available = true;
      btn.hidden = false;
      if (stored() === 'on') resume();
    }, { once: true });
    audio.addEventListener('error', () => { available = false; btn.hidden = true; hidePrompt(); });
    audio.addEventListener('play', render);
    audio.addEventListener('pause', render);

    audio.src = new URL(MUSIC.src, ROOT).href;
    audio.preload = 'auto';
    audio.load();

    btn.addEventListener('click', () => {
      hidePrompt();
      if (wanted && !audio.paused) stop(true); else play();
    });
    const on = document.getElementById('soundOn');
    const off = document.getElementById('soundOff');
    if (on) on.addEventListener('click', () => { hidePrompt(); play(); });
    if (off) off.addEventListener('click', () => { hidePrompt(); set(localStorage, KEY, 'off'); });

    let resumeOnShow = false;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        resumeOnShow = wanted && !audio.paused;
        savePos();
        if (resumeOnShow) audio.pause();
      } else if (resumeOnShow) {
        audio.play().catch(() => {});
      }
    });
    window.addEventListener('pagehide', savePos);
    // back/forward restores a frozen page: pick the song up from where the other page left it
    window.addEventListener('pageshow', (e) => { if (e.persisted && available && stored() === 'on') resume(); });
  }

  init();
  return { init, showPrompt, duck };
})();
