(function () {
  window.FG = window.FG || {};

  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.lastTick = 0;
      this.lastCreak = 0;
    }

    unlock() {
      if (this.muted) return;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    setMuted(m) {
      this.muted = m;
    }

    tone(freq, dur, type = "triangle", gainVal = 0.08, slideTo = null, delay = 0) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    noise(dur, filterFreq = 800, gainVal = 0.06, delay = 0, q = 1.2) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const sampleRate = this.ctx.sampleRate;
      const length = Math.max(1, Math.floor(sampleRate * dur));
      const buf = this.ctx.createBuffer(1, length, sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.Q.setValueAtTime(q, now);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
    }

    uiClick() {
      this.unlock();
      this.tone(520, 0.045, "square", 0.035, 380);
    }

    adjustTick(pitch = 0.5) {
      const now = performance.now();
      if (now - this.lastTick < 45) return;
      this.lastTick = now;
      this.unlock();
      this.tone(300 + pitch * 340, 0.035, "triangle", 0.04);
    }

    sonarPing() {
      this.unlock();
      this.tone(880, 0.22, "sine", 0.045, 760);
    }

    castWhoosh(power = 0.8) {
      this.unlock();
      this.noise(0.24, 520 + power * 600, 0.08, 0, 1.8);
      this.tone(240, 0.16, "triangle", 0.05, 520 + power * 180);
    }

    splash(big = false) {
      this.unlock();
      this.noise(big ? 0.38 : 0.22, big ? 480 : 780, big ? 0.14 : 0.09, 0, 0.9);
      this.tone(big ? 170 : 250, 0.14, "sine", big ? 0.08 : 0.05, 75);
      if (big) this.tone(340, 0.08, "triangle", 0.05, 160, 0.05);
    }

    biteAlert() {
      this.unlock();
      this.tone(740, 0.09, "square", 0.075, 980);
      this.tone(1040, 0.14, "square", 0.085, 1280, 0.08);
    }

    hookSet() {
      this.unlock();
      this.tone(320, 0.08, "sawtooth", 0.07, 680);
      this.tone(680, 0.12, "triangle", 0.07, 520, 0.05);
    }

    surgeWarn() {
      this.unlock();
      this.tone(150, 0.18, "sawtooth", 0.065, 95);
      this.tone(195, 0.15, "sawtooth", 0.045, 110, 0.08);
    }

    reelTick(tension = 0.3) {
      const now = performance.now();
      if (now - this.lastTick < 68) return;
      this.lastTick = now;
      this.tone(260 + tension * 480, 0.028, "square", 0.022 + tension * 0.025);
    }

    tensionCreak() {
      const now = performance.now();
      if (now - this.lastCreak < 170) return;
      this.lastCreak = now;
      this.tone(620 + Math.random() * 140, 0.08, "sawtooth", 0.032, 490);
    }

    snap() {
      this.unlock();
      this.tone(660, 0.18, "sawtooth", 0.1, 110);
      this.noise(0.18, 1200, 0.09);
    }

    escape() {
      this.unlock();
      this.tone(330, 0.16, "triangle", 0.07, 220);
      this.tone(220, 0.24, "triangle", 0.07, 130, 0.14);
    }

    catchFanfare(tier) {
      this.unlock();
      const seqs = {
        1: [523, 659, 784],
        2: [523, 659, 784, 988],
        3: [587, 740, 880, 1175],
        4: [523, 659, 784, 1046, 1318],
        5: [440, 554, 659, 880, 1109, 1318, 1760],
      };
      const notes = seqs[tier] || seqs[1];
      notes.forEach((f, i) => {
        this.tone(f, 0.18 + (i === notes.length - 1 ? 0.24 : 0), i === notes.length - 1 ? "triangle" : "square", tier >= 4 ? 0.068 : 0.052, null, i * 0.075);
      });
    }

    upgrade() {
      this.unlock();
      this.tone(587, 0.09, "square", 0.06);
      this.tone(880, 0.12, "square", 0.06, null, 0.07);
      this.tone(1174, 0.22, "triangle", 0.075, null, 0.14);
    }

    dayClear() {
      this.unlock();
      [392, 494, 587, 784].forEach((f, i) => {
        this.tone(f, 0.28, "triangle", 0.07, null, i * 0.09);
      });
    }

    dayFail() {
      this.unlock();
      [330, 294, 247, 196].forEach((f, i) => {
        this.tone(f, 0.3, "sawtooth", 0.055, null, i * 0.14);
      });
    }

    perfectChime() {
      this.unlock();
      this.tone(880, 0.1, "triangle", 0.065);
      this.tone(1320, 0.18, "triangle", 0.07, null, 0.07);
    }

    waterGunShot() {
      this.unlock();
      this.tone(520, 0.06, "triangle", 0.04, 880);
      this.noise(0.055, 1600, 0.035, 0, 2.2);
    }

    bossHit() {
      this.unlock();
      this.tone(240, 0.06, "square", 0.045, 150);
    }

    bossRoar() {
      this.unlock();
      this.tone(120, 0.42, "sawtooth", 0.1, 62);
      this.tone(185, 0.36, "sawtooth", 0.06, 78, 0.06);
      this.noise(0.4, 340, 0.09, 0, 0.9);
    }

    bossSplashDrop() {
      this.unlock();
      this.noise(0.18, 620, 0.055, 0, 1.0);
      this.tone(180, 0.12, "sine", 0.045, 75);
    }

    playerHurt() {
      this.unlock();
      this.tone(210, 0.2, "sawtooth", 0.1, 75);
      this.noise(0.16, 480, 0.1, 0, 0.8);
    }

    bossDefeat() {
      this.unlock();
      [262, 330, 392, 523, 659, 784, 1046].forEach((f, i) => {
        this.tone(f, 0.26 + (i === 6 ? 0.38 : 0), i >= 5 ? "triangle" : "square", 0.075, null, i * 0.085);
      });
      this.noise(0.5, 420, 0.1, 0, 0.7);
    }
  }

  window.FG.SFX = new SoundFX();
})();
