export type SoundscapeId = "off" | "rain" | "brown" | "drone" | "cafe";

export const SOUNDSCAPES: { id: SoundscapeId; label: string; emoji: string }[] = [
  { id: "off", label: "Wyłączone", emoji: "🔇" },
  { id: "rain", label: "Deszcz", emoji: "🌧️" },
  { id: "brown", label: "Brown noise", emoji: "〰️" },
  { id: "drone", label: "Ambient", emoji: "🌌" },
  { id: "cafe", label: "Kawiarnia", emoji: "☕" },
];

type Nodes = {
  ctx: AudioContext;
  master: GainNode;
  stop: () => void;
};

function createBrownNoise(ctx: AudioContext): AudioBufferSourceNode {
  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.5;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

function connectFilteredNoise(
  ctx: AudioContext,
  master: GainNode,
  type: BiquadFilterType,
  freq: number,
  q: number,
  gain: number,
): AudioBufferSourceNode {
  const source = createBrownNoise(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.value = gain;
  source.connect(filter);
  filter.connect(g);
  g.connect(master);
  source.start();
  return source;
}

export function startSoundscape(
  id: SoundscapeId,
  volume = 0.35,
): Nodes | null {
  if (id === "off") return null;

  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = volume;
  master.connect(ctx.destination);

  const sources: AudioBufferSourceNode[] = [];
  const oscillators: OscillatorNode[] = [];
  const intervals: ReturnType<typeof setInterval>[] = [];

  const stop = () => {
    for (const i of intervals) clearInterval(i);
    for (const o of oscillators) {
      try {
        o.stop();
      } catch {
        /* already stopped */
      }
    }
    for (const s of sources) {
      try {
        s.stop();
      } catch {
        /* already stopped */
      }
    }
    void ctx.close();
  };

  if (id === "brown") {
    const s = createBrownNoise(ctx);
    const g = ctx.createGain();
    g.gain.value = 0.9;
    s.connect(g);
    g.connect(master);
    s.start();
    sources.push(s);
  } else if (id === "rain") {
    sources.push(
      connectFilteredNoise(ctx, master, "bandpass", 800, 0.8, 0.5),
    );
    sources.push(
      connectFilteredNoise(ctx, master, "highpass", 4000, 1, 0.15),
    );
  } else if (id === "cafe") {
    sources.push(
      connectFilteredNoise(ctx, master, "lowpass", 600, 0.5, 0.55),
    );
    const chatter = ctx.createOscillator();
    chatter.type = "sine";
    chatter.frequency.value = 180;
    const chatterGain = ctx.createGain();
    chatterGain.gain.value = 0;
    chatter.connect(chatterGain);
    chatterGain.connect(master);
    chatter.start();
    oscillators.push(chatter);
    intervals.push(
      setInterval(() => {
        const now = ctx.currentTime;
        chatterGain.gain.cancelScheduledValues(now);
        chatterGain.gain.setValueAtTime(chatterGain.gain.value, now);
        chatterGain.gain.linearRampToValueAtTime(
          Math.random() * 0.04,
          now + 0.3,
        );
        chatterGain.gain.linearRampToValueAtTime(0, now + 1.2);
      }, 2200),
    );
  } else if (id === "drone") {
    const freqs = [55, 82.5, 110];
    for (const f of freqs) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = 0.06;
      osc.connect(g);
      g.connect(master);
      osc.start();
      oscillators.push(osc);
    }
    const pad = createBrownNoise(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 200;
    const g = ctx.createGain();
    g.gain.value = 0.08;
    pad.connect(lp);
    lp.connect(g);
    g.connect(master);
    pad.start();
    sources.push(pad);
  }

  void ctx.resume();
  return { ctx, master, stop };
}
