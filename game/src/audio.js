// TIDEBOUND — audio.js
// Satu pekerjaan: semua suara disintesis WebAudio (tanpa file, tanpa network).
// TB.audio(name, vol) dipanggil mesin tempur; M mematikan semuanya.
var TB = TB || {};

TB._audioCtx = null;

// Saklar suara (tombol M): satu tempat, dipakai input.js + self-test.
TB.toggleMute = function () {
  TB.muted = !TB.muted;
  return TB.muted;
};

TB.audioCtx = function () {
  if (!TB._audioCtx) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      TB._audioCtx = new AC();
    } catch (e) { TB._audioCtx = null; }
  }
  if (TB._audioCtx && TB._audioCtx.state === 'suspended') TB._audioCtx.resume();
  return TB._audioCtx;
};

TB.audio = function (name, vol) {
  if (TB.muted) return;
  var ctx = TB.audioCtx();
  if (!ctx) return;
  vol = vol === undefined ? 0.7 : vol;
  var t = ctx.currentTime;
  function tone(freq, dur, type, gain, slideTo) {
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain * vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, gain, low) {
    var len = Math.floor(ctx.sampleRate * dur);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource();
    src.buffer = buf;
    var f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = low || 800;
    var g = ctx.createGain();
    g.gain.setValueAtTime(gain * vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(ctx.destination);
    src.start(t);
  }
  if (name === 'card') { tone(660, 0.08, 'triangle', 0.25); tone(880, 0.06, 'triangle', 0.18); }
  else if (name === 'hit') { noise(0.18, 0.5, 500); tone(140, 0.16, 'sine', 0.5, 60); }
  else if (name === 'block') { tone(300, 0.1, 'square', 0.12); }
  else if (name === 'endturn') { tone(440, 0.09, 'triangle', 0.2); tone(330, 0.12, 'triangle', 0.2); }
  else if (name === 'heal') { tone(520, 0.12, 'sine', 0.2); tone(780, 0.16, 'sine', 0.2); }
  else if (name === 'coin') { tone(988, 0.07, 'triangle', 0.2); tone(1319, 0.12, 'triangle', 0.2); }
  else if (name === 'draw') { tone(740, 0.05, 'triangle', 0.15); }
  else if (name === 'start') { tone(392, 0.12, 'triangle', 0.25); tone(523, 0.12, 'triangle', 0.25); tone(659, 0.2, 'triangle', 0.25); }
  else if (name === 'win') { tone(523, 0.14, 'triangle', 0.25); tone(659, 0.14, 'triangle', 0.25); }
  else if (name === 'fanfare') {
    [523, 659, 784, 1047].forEach(function (f, i) {
      setTimeout(function () { TB.audio('win', 0.5); }, i * 10);
      tone(f, 0.22, 'triangle', 0.25);
    });
  } else if (name === 'lose') { tone(330, 0.3, 'sine', 0.3, 180); tone(220, 0.4, 'sine', 0.3, 120); }
};
