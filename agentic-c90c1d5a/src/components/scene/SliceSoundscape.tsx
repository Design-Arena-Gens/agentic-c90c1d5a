"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { SLICE_ONE_START, SLICE_TWO_START, eased, loopedTime, sliceProgress } from "@/components/scene/timeline";

type SliceSoundscapeProps = {
  audioReady: boolean;
};

type SoundFlags = {
  knifeOne: boolean;
  knifeTwo: boolean;
  sliceOne: boolean;
  sliceTwo: boolean;
  ambience: boolean;
};

export function SliceSoundscape({ audioReady }: SliceSoundscapeProps) {
  const { clock } = useThree();
  const contextRef = useRef<AudioContext | null>(null);
  const flags = useRef<SoundFlags>({
    knifeOne: false,
    knifeTwo: false,
    sliceOne: false,
    sliceTwo: false,
    ambience: false,
  });
  const prevTime = useRef(0);

  useEffect(() => {
    if (!audioReady) return;
    if (!contextRef.current) {
      contextRef.current = new AudioContext();
    }
    if (contextRef.current.state === "suspended") {
      contextRef.current.resume().catch(() => {});
    }
  }, [audioReady]);

  useFrame(() => {
    const ctx = contextRef.current;
    const elapsed = loopedTime(clock.getElapsedTime());

    if (elapsed < prevTime.current) {
      flags.current = {
        knifeOne: false,
        knifeTwo: false,
        sliceOne: false,
        sliceTwo: false,
        ambience: false,
      };
    }
    prevTime.current = elapsed;

    if (!ctx || ctx.state !== "running") {
      return;
    }

    const firstProgress = sliceProgress(elapsed, 1);
    const secondProgress = sliceProgress(elapsed, 2);

    if (!flags.current.ambience) {
      playAmbience(ctx);
      flags.current.ambience = true;
    }

    if (!flags.current.knifeOne && elapsed >= SLICE_ONE_START - 0.4) {
      flags.current.knifeOne = true;
      playKnifeAir(ctx, 0.95);
    }

    if (!flags.current.sliceOne && eased(firstProgress) > 0.62) {
      flags.current.sliceOne = true;
      playGlassSlice(ctx, 1);
    }

    if (!flags.current.knifeTwo && elapsed >= SLICE_TWO_START - 0.45) {
      flags.current.knifeTwo = true;
      playKnifeAir(ctx, 0.8);
    }

    if (!flags.current.sliceTwo && eased(secondProgress) > 0.6) {
      flags.current.sliceTwo = true;
      playGlassSlice(ctx, 2);
    }
  });

  return null;
}

function playAmbience(ctx: AudioContext) {
  const now = ctx.currentTime;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < data.length; i += 1) {
    const t = i / ctx.sampleRate;
    const shimmer = Math.sin(t * 440) * Math.exp(-t * 1.2);
    const breath = Math.sin(t * 2.8) * 0.03;
    data[i] = shimmer * 0.003 + breath;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.12, now + 1.2);
  gain.gain.linearRampToValueAtTime(0.08, now + 5.3);
  gain.gain.linearRampToValueAtTime(0.01, now + 6);
  gain.gain.setValueAtTime(0, now + 6.1);

  source.loop = true;
  source.loopStart = 0;
  source.loopEnd = 6;

  source.connect(gain).connect(ctx.destination);
  try {
    source.start(now);
  } catch (error) {
    console.error(error);
  }
}

function playKnifeAir(ctx: AudioContext, intensity: number) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(160, now);
  osc.frequency.exponentialRampToValueAtTime(60, now + 0.5);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.08 * intensity, now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);

  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 400;
  filter.Q.value = 0.9;

  osc.connect(filter).connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.9);

  for (let i = 0; i < 3; i += 1) {
    const spark = ctx.createOscillator();
    spark.type = "triangle";
    const offset = i * 0.03;
    spark.frequency.setValueAtTime(620 + i * 80, now + offset);
    spark.frequency.linearRampToValueAtTime(280, now + 0.35 + offset);

    const sparkGain = ctx.createGain();
    sparkGain.gain.setValueAtTime(0, now + offset);
    sparkGain.gain.linearRampToValueAtTime(0.06 * intensity, now + 0.02 + offset);
    sparkGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4 + offset);

    spark.connect(sparkGain).connect(ctx.destination);
    spark.start(now + offset);
    spark.stop(now + 0.5 + offset);
  }
}

function playGlassSlice(ctx: AudioContext, sliceIndex: 1 | 2) {
  const now = ctx.currentTime;

  const burst = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const channel = burst.getChannelData(0);
  for (let i = 0; i < channel.length; i += 1) {
    const t = i / ctx.sampleRate;
    const envelope = Math.exp(-t * 6);
    channel[i] = (Math.random() * 2 - 1) * envelope * 0.6;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = burst;

  const crackFilter = ctx.createBiquadFilter();
  crackFilter.type = "bandpass";
  crackFilter.frequency.setValueAtTime(sliceIndex === 1 ? 4800 : 5400, now);
  crackFilter.Q.value = 3.5;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.55, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

  noise.connect(crackFilter).connect(gain).connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 1.6);

  const bell = ctx.createOscillator();
  bell.type = "sine";
  const baseFreq = sliceIndex === 1 ? 760 : 920;
  bell.frequency.setValueAtTime(baseFreq, now);
  bell.frequency.exponentialRampToValueAtTime(baseFreq / 2.2, now + 1.2);

  const bellGain = ctx.createGain();
  bellGain.gain.setValueAtTime(0, now);
  bellGain.gain.linearRampToValueAtTime(0.16, now + 0.02);
  bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);

  bell.connect(bellGain).connect(ctx.destination);
  bell.start(now);
  bell.stop(now + 1.4);

  for (let i = 0; i < 6; i += 1) {
    const shard = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
    const shardData = shard.getChannelData(0);
    for (let s = 0; s < shardData.length; s += 1) {
      const t = s / ctx.sampleRate;
      const envelope = Math.exp(-t * 12);
      shardData[s] = (Math.random() * 2 - 1) * envelope * 0.3;
    }
    const shardSource = ctx.createBufferSource();
    shardSource.buffer = shard;
    const shardFilter = ctx.createBiquadFilter();
    shardFilter.type = "highpass";
    shardFilter.frequency.value = 2000 + i * 240;
    shardFilter.Q.value = 0.6 + i * 0.1;

    const shardGain = ctx.createGain();
    const offset = 0.04 * i;
    shardGain.gain.setValueAtTime(0, now + offset);
    shardGain.gain.linearRampToValueAtTime(0.12, now + offset + 0.02);
    shardGain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.8);

    shardSource.connect(shardFilter).connect(shardGain).connect(ctx.destination);
    shardSource.start(now + offset);
    shardSource.stop(now + offset + 1);
  }
}
