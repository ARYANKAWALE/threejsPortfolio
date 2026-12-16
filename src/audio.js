/**
 * WebAudio + HTML5 Audio engine providing:
 * 1) Default looping background music track (/audio/default-bgm.mp3) routed
 *    through WebAudio master gain, dynamics compressor, and analyser telemetry.
 * 2) Tactile room-wide WebAudio Sound SFX at clear, balanced audible levels.
 */
export function createSoundEngine(bgmUrl = '/audio/default-bgm.mp3') {
  let ctx = null;
  let compressor = null;
  let analyser = null;
  let masterBgmGain = null;
  let masterSfxGain = null;
  let bgmSourceNode = null;

  let sfxEnabled = true;
  let bgmEnabled = false;
  let userExplicitlyMutedBgm = false;
  let bgmTimer = null;
  let stepCount = 0;

  const bgmAudio = new Audio(bgmUrl);
  bgmAudio.loop = true;
  bgmAudio.preload = 'metadata';
  bgmAudio.addEventListener('playing', () => {
    if (bgmEnabled && stepCount === 0) stepCount = 1;
  });

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();

      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -8;
      compressor.knee.value = 12;
      compressor.ratio.value = 3;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.12;

      analyser = ctx.createAnalyser();
      analyser.fftSize = 256;

      masterBgmGain = ctx.createGain();
      masterBgmGain.gain.value = 0.88;
      masterBgmGain.connect(compressor);

      masterSfxGain = ctx.createGain();
      masterSfxGain.gain.value = 1.35;
      masterSfxGain.connect(compressor);

      if (!bgmSourceNode) {
        bgmSourceNode = ctx.createMediaElementSource(bgmAudio);
        bgmSourceNode.connect(masterBgmGain);
      }

      compressor.connect(analyser);
      analyser.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  // -------------------------------------------------------------------------
  // Default Room Background Music Controller
  // -------------------------------------------------------------------------
  function tryPlayBgmAudio() {
    if (!bgmEnabled) return;
    const playPromise = bgmAudio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (bgmEnabled && stepCount === 0) stepCount = 1;
        })
        .catch(() => {});
    }
  }

  function startBgm(force = false) {
    if (bgmEnabled) {
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      if (bgmAudio.paused) {
        tryPlayBgmAudio();
      }
      return true;
    }
    if (!force && userExplicitlyMutedBgm) return false;
    const ac = ensureCtx();
    if (!ac) return false;

    bgmEnabled = true;
    if (masterBgmGain) {
      masterBgmGain.gain.setTargetAtTime(0.88, ac.currentTime, 0.10);
    }
    stepCount = 0;

    if (ac.state === 'running') {
      tryPlayBgmAudio();
    } else {
      ac.resume()
        .then(() => {
          tryPlayBgmAudio();
        })
        .catch(() => {});
    }

    clearInterval(bgmTimer);
    bgmTimer = setInterval(() => {
      if (bgmEnabled && !bgmAudio.paused) {
        stepCount++;
      }
    }, 250);
    return true;
  }

  function stopBgm(explicit = true) {
    if (explicit) userExplicitlyMutedBgm = true;
    bgmEnabled = false;
    clearInterval(bgmTimer);
    bgmTimer = null;
    if (ctx && masterBgmGain) {
      masterBgmGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05);
    }
    if (!bgmAudio.paused) {
      bgmAudio.pause();
    }
    return false;
  }

  function toggleBgm() {
    if (bgmEnabled) {
      return stopBgm(true);
    }
    userExplicitlyMutedBgm = false;
    return startBgm(true);
  }

  // -------------------------------------------------------------------------
  // SFX Primitives & Room Event Sounds
  // -------------------------------------------------------------------------
  function scheduleAfterResume(fn) {
    const ac = ensureCtx();
    if (!ac) return;
    if (ac.state === 'running') {
      fn(ac);
    } else {
      ac.resume().then(() => fn(ac)).catch(() => {});
    }
  }

  function tone(freq, dur = 0.08, type = 'square', gainVal = 0.22, slideTo = null, delay = 0) {
    if (!sfxEnabled) return;
    scheduleAfterResume((ac) => {
      const start = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + dur);
      g.gain.setValueAtTime(gainVal, start);
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(g);
      g.connect(masterSfxGain);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    });
  }

  function noiseBurst(dur, filterType, freqStart, freqEnd, gainVal) {
    if (!sfxEnabled) return;
    scheduleAfterResume((ac) => {
      const now = ac.currentTime;
      const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / data.length) * Math.PI);
      }
      const src = ac.createBufferSource();
      src.buffer = buf;

      const filt = ac.createBiquadFilter();
      filt.type = filterType;
      filt.frequency.setValueAtTime(freqStart, now);
      filt.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + dur);

      const g = ac.createGain();
      g.gain.setValueAtTime(gainVal, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);

      src.connect(filt);
      filt.connect(g);
      g.connect(masterSfxGain);
      src.start(now);
    });
  }

  function playClick() {
    tone(520, 0.055, 'triangle', 0.26, 320);
  }

  function playWhoosh() {
    noiseBurst(0.24, 'bandpass', 360, 1400, 0.36);
  }

  function playDrawer(open) {
    noiseBurst(0.18, 'lowpass', open ? 520 : 720, open ? 920 : 320, 0.42);
    tone(open ? 210 : 160, 0.08, 'triangle', 0.22, open ? 260 : 120);
  }

  function playBook() {
    noiseBurst(0.12, 'bandpass', 900, 1800, 0.30);
    tone(380, 0.05, 'sine', 0.16, 290);
  }

  function playChessMove() {
    tone(300, 0.06, 'triangle', 0.32, 130);
    tone(920, 0.03, 'sine', 0.14, 440, 0.01);
  }

  function playSoftThump() {
    tone(145, 0.15, 'sine', 0.36, 55);
  }

  function playSwivel() {
    noiseBurst(0.14, 'bandpass', 650, 1300, 0.26);
    tone(340, 0.07, 'sine', 0.16, 460);
  }

  function playChime(mode = 'day') {
    if (mode === 'sunset') {
      tone(440, 0.28, 'sine', 0.22);
      tone(554.37, 0.28, 'sine', 0.18, null, 0.06);
      tone(659.25, 0.38, 'sine', 0.18, null, 0.12);
    } else if (mode === 'night') {
      tone(523.25, 0.32, 'sine', 0.22);
      tone(783.99, 0.42, 'sine', 0.18, null, 0.09);
    } else {
      tone(587.33, 0.24, 'sine', 0.22);
      tone(880, 0.34, 'sine', 0.18, null, 0.07);
    }
  }

  function playPowerChime() {
    tone(392, 0.10, 'sine', 0.24, 587);
    tone(784, 0.15, 'sine', 0.20, 987, 0.06);
  }

  function playMarkerTick() {
    noiseBurst(0.045, 'highpass', 1600, 2600, 0.20);
  }

  function playClap() {
    if (!sfxEnabled) return;
    noiseBurst(0.10, 'bandpass', 1600, 700, 0.65);
    tone(260, 0.05, 'triangle', 0.28, 95);
  }

  // Arcade 8-bit SFX
  function playArcadeStart() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      tone(f, 0.09, 'square', 0.18, null, i * 0.055);
    });
  }

  function playBeep() {
    tone(540, 0.05, 'square', 0.16, 700);
  }

  function playEat() {
    tone(580, 0.08, 'square', 0.22, 920);
    tone(880, 0.10, 'square', 0.20, 1240, 0.05);
  }

  function playGameOver() {
    tone(340, 0.16, 'sawtooth', 0.22, 150);
    tone(220, 0.22, 'sawtooth', 0.22, 105, 0.14);
    tone(140, 0.32, 'sawtooth', 0.20, 70, 0.30);
  }

  function setSfxEnabled(val) {
    sfxEnabled = val;
  }

  function getAudioDiagnostics() {
    let peakDelta = 0;
    if (analyser) {
      const arr = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteTimeDomainData(arr);
      for (let i = 0; i < arr.length; i++) {
        const d = Math.abs(arr[i] - 128);
        if (d > peakDelta) peakDelta = d;
      }
    }
    return {
      state: ctx ? ctx.state : 'uninitialized',
      bgmEnabled,
      sfxEnabled,
      stepCount,
      peakDelta
    };
  }

  return {
    startBgm,
    stopBgm,
    toggleBgm,
    toggleLofi: toggleBgm,
    isBgmActive: () => bgmEnabled,
    isLofiActive: () => bgmEnabled,
    isContextRunning: () => !!ctx && ctx.state === 'running',
    setSfxEnabled,
    isSfxEnabled: () => sfxEnabled,
    getAudioDiagnostics,
    playClick,
    playWhoosh,
    playDrawer,
    playBook,
    playChessMove,
    playSoftThump,
    playSwivel,
    playChime,
    playPowerChime,
    playMarkerTick,
    playClap,
    playArcadeStart,
    playBeep,
    playEat,
    playGameOver
  };
}
