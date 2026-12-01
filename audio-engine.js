/* ==========================================================================
   BỘ PHÁT ÂM THANH THƯ GIÃN (Web Audio API tích hợp sẵn + Hỗ trợ file MP3)
   ========================================================================== */
class RelaxAudioEngine {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.activeNodes = [];
        this.intervals = [];
        this.htmlAudio = null;
        this.volume = 0.55;
        this.isPlaying = false;
    }

    initContext() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
            this.masterGain.connect(this.ctx.destination);
        }
        if (this.ctx.state === "suspended") {
            this.ctx.resume();
        }
    }

    setVolume(val) {
        this.volume = Math.max(0, Math.min(1, val));
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
        }
        if (this.htmlAudio) {
            this.htmlAudio.volume = this.volume;
        }
    }

    stop() {
        this.isPlaying = false;
        this.intervals.forEach(id => clearInterval(id));
        this.intervals = [];
        this.activeNodes.forEach(node => {
            try {
                if (typeof node.stop === "function") node.stop();
                if (typeof node.disconnect === "function") node.disconnect();
            } catch (e) {}
        });
        this.activeNodes = [];
        if (this.htmlAudio) {
            this.htmlAudio.pause();
            this.htmlAudio.currentTime = 0;
            this.htmlAudio = null;
        }
    }

    pause() {
        if (this.htmlAudio) this.htmlAudio.pause();
        if (this.ctx && this.ctx.state === "running") this.ctx.suspend();
    }

    resume() {
        if (!this.isPlaying) return;
        if (this.htmlAudio) this.htmlAudio.play().catch(() => {});
        if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    }

    play(track) {
        this.stop();
        if (!track) return;
        this.isPlaying = true;

        if (track.type === "audio" && track.src) {
            this.htmlAudio = new Audio(track.src);
            this.htmlAudio.loop = true;
            this.htmlAudio.volume = this.volume;
            this.htmlAudio.play().catch(err => console.warn("Audio play blocked:", err));
            return;
        }

        this.initContext();
        switch (track.preset) {
            case "rain": this._playRain(); break;
            case "ocean": this._playOcean(); break;
            case "forest": this._playForest(); break;
            case "melody":
            default: this._playMelody(); break;
        }
    }

    _createPinkNoiseBuffer(seconds = 5) {
        const bufferSize = this.ctx.sampleRate * seconds;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = buffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
            b6 = white * 0.115926;
        }
        return buffer;
    }

    _playSoftNote(freq, duration = 3.5, peakGain = 0.08, waveType = "sine") {
        if (!this.ctx || !this.isPlaying) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = waveType;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + duration + 0.1);
    }

    _playRain() {
        const src = this.ctx.createBufferSource();
        src.buffer = this._createPinkNoiseBuffer(5);
        src.loop = true;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 1050;
        const gain = this.ctx.createGain();
        gain.gain.value = 0.55;
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        src.start();
        this.activeNodes.push(src, filter, gain);

        const notes = [261.63, 293.66, 329.63, 392.00, 440.00];
        this.intervals.push(setInterval(() => {
            if (Math.random() > 0.45) {
                this._playSoftNote(notes[Math.floor(Math.random() * notes.length)], 4.2, 0.045, "sine");
            }
        }, 3200));
    }

    _playOcean() {
        const src = this.ctx.createBufferSource();
        src.buffer = this._createPinkNoiseBuffer(6);
        src.loop = true;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 500;
        const waveGain = this.ctx.createGain();
        waveGain.gain.value = 0.45;
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.value = 0.125;
        lfoGain.gain.value = 0.28;
        lfo.connect(lfoGain);
        lfoGain.connect(waveGain.gain);
        src.connect(filter);
        filter.connect(waveGain);
        waveGain.connect(this.masterGain);
        src.start();
        lfo.start();
        this.activeNodes.push(src, filter, waveGain, lfo, lfoGain);
    }

    _playForest() {
        const src = this.ctx.createBufferSource();
        src.buffer = this._createPinkNoiseBuffer(5);
        src.loop = true;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 460;
        filter.Q.value = 1.1;
        const gain = this.ctx.createGain();
        gain.gain.value = 0.28;
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        src.start();
        this.activeNodes.push(src, filter, gain);

        const chimes = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];
        this._playSoftNote(659.25, 4.0, 0.05, "sine");
        this.intervals.push(setInterval(() => {
            this._playSoftNote(chimes[Math.floor(Math.random() * chimes.length)], 4.0, 0.045, "sine");
        }, 3400));
    }

    _playMelody() {
        const chords = [
            [130.81, 196.00, 246.94, 329.63],
            [174.61, 220.00, 261.63, 329.63],
            [110.00, 164.81, 196.00, 261.63],
            [196.00, 246.94, 293.66, 329.63]
        ];
        const notes = [392.00, 440.00, 523.25, 587.33, 659.25];
        let step = 0;
        const playChord = () => {
            chords[step % chords.length].forEach((freq, idx) => {
                setTimeout(() => this._playSoftNote(freq, 6.0, 0.04, "triangle"), idx * 140);
            });
            step++;
        };
        playChord();
        this.intervals.push(setInterval(playChord, 5600));
        this.intervals.push(setInterval(() => {
            this._playSoftNote(notes[Math.floor(Math.random() * notes.length)], 3.6, 0.045, "sine");
        }, 2800));
    }

    playChime() {
        this.initContext();
        const prev = this.isPlaying;
        this.isPlaying = true;
        this._playSoftNote(523.25, 2.2, 0.11, "sine");
        setTimeout(() => this._playSoftNote(659.25, 2.6, 0.10, "sine"), 200);
        setTimeout(() => this._playSoftNote(783.99, 3.0, 0.09, "sine"), 420);
        setTimeout(() => { if (!prev) this.isPlaying = false; }, 3500);
    }
}

window.relaxAudio = new RelaxAudioEngine();
