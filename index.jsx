import React from "react";
import {registerRoot, Composition, AbsoluteFill, Sequence, Audio, staticFile,
  useCurrentFrame, interpolate, spring, random} from "remotion";
import {loadFont} from "@remotion/google-fonts/Montserrat";
import scenes from "./scenes.json";
import timing from "./timing.json";

const {fontFamily} = loadFont("normal", {weights: ["600", "800"]});
const FPS = 30;
const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"};

const Rain = ({count, speed, len, width, opacity}) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{position: "absolute", opacity}}>
      {Array.from({length: count}).map((_, i) => {
        const x = random("x" + width + i) * 1300 - 100;
        const y = ((random("y" + width + i) * 2100 + f * speed) % 2100) - 150;
        return <line key={i} x1={x} y1={y} x2={x - len * 0.15} y2={y + len}
          stroke="#cfe6ff" strokeWidth={width} strokeLinecap="round" />;
      })}
    </svg>
  );
};

const Sky = () => {
  const f = useCurrentFrame();
  const flash = [270, 273, 1170, 1174].includes(f) ? 0.35 : 0;
  return (
    <AbsoluteFill style={{background: "linear-gradient(#07111f, #1c3550 55%, #08101a)"}}>
      {Array.from({length: 16}).map((_, i) => (
        <div key={i} style={{position: "absolute", width: 800, height: 380,
          left: ((random("cx" + i) * 1500 + f * (0.3 + random("s" + i))) % 1900) - 800,
          top: random("cy" + i) * 600 - 150,
          background: "radial-gradient(closest-side, rgba(120,145,175,.35), transparent)"}} />
      ))}
      <Rain count={170} speed={34} len={50} width={1.5} opacity={0.3} />
      <Rain count={50} speed={62} len={110} width={3.5} opacity={0.4} />
      <AbsoluteFill style={{background: "#dcebff", opacity: flash}} />
    </AbsoluteFill>
  );
};

const Art = ({type}) => {
  const f = useCurrentFrame();
  const c = "#9fd4ff";
  const cloud = <g fill="#c5d6e8"><circle cx="190" cy="200" r="90" /><circle cx="310" cy="160" r="120" />
    <circle cx="430" cy="210" r="85" /><rect x="190" y="200" width="240" height="95" /></g>;
  const dots = (n, fn) => Array.from({length: n}).map((_, i) => fn(i));
  const art = {
    drop: <ellipse cx="300" cy="300" rx={190 + Math.sin(f / 6) * 12} ry={125 - Math.sin(f / 6) * 10} fill={c} />,
    soil: <g><rect x="40" y="420" width="520" height="130" rx="60" fill="#6b4a34" />
      <path d="M300 420V270M300 330Q200 330 180 250Q280 240 300 330Q320 220 430 230Q410 320 300 330"
        stroke="#7fcf8a" strokeWidth="18" fill="#4f9e63" />
      {dots(9, i => <circle key={i} cx={90 + i * 52} cy={400 - ((f * 2 + i * 47) % 300)} r="10" fill="#e8d9a8" opacity=".7" />)}</g>,
    virga: <g>{cloud}{dots(14, i => { const p = (f * 3 + i * 41) % 220;
      return <circle key={i} cx={150 + i * 23} cy={310 + p} r="11" fill={c} opacity={1 - p / 220} />; })}
      <rect x="40" y="570" width="520" height="14" fill="#6b4a34" /></g>,
    cloud: <g>{cloud}<text x="300" y="460" textAnchor="middle" fontSize="130" fontWeight="800" fill="#fff">
      ±{Math.round(interpolate(f, [10, 70], [0, 500], clamp))} ton</text></g>,
    speed: <g><circle cx="300" cy={120 + ((f * 14) % 380)} r="55" fill={c} />
      {dots(5, i => <rect key={i} x={140 + i * 80} y={(f * 22 + i * 130) % 500} width="8" height="90" fill="#fff" opacity=".35" />)}</g>,
    seed: <g><circle cx="300" cy="300" r={interpolate(f, [20, 180], [60, 220], clamp)} fill={c} opacity=".6" />
      <circle cx="300" cy="300" r="38" fill="#d9b779" /></g>,
    planet: <g><circle cx="300" cy="300" r="200" fill="#d69a45" />
      {dots(18, i => <circle key={i} cx={130 + i * 20} cy={110 + ((f * 5 + i * 67) % 380)} r="8" fill="#fff0c4" />)}</g>,
  }[type];
  return art ? <svg viewBox="0 0 600 600" width={760} height={760}
    style={{filter: "drop-shadow(0 0 50px rgba(130,200,255,.45))"}}>{art}</svg> : null;
};

const Scene = ({s, i, frames, voice}) => {
  const f = useCurrentFrame();
  const enter = spring({frame: f, fps: FPS, config: {damping: 14}});
  const fade = interpolate(f, [0, 10, frames - 10, frames], [0, 1, 1, 0], clamp);
  const isTitle = s.art === "title";
  const words = s.vo.split(" ");
  const chunks = [];
  for (let k = 0; k < words.length; k += 4) chunks.push(words.slice(k, k + 4).join(" "));
  let used = 0, caption = "";
  for (const ch of chunks) {
    const dur = (ch.length / chunks.join("").length) * voice * FPS;
    if (f >= used && f < used + dur) caption = ch;
    used += dur;
  }
  return (
    <AbsoluteFill style={{opacity: fade, fontFamily, color: "#fff", textAlign: "center",
      transform: `scale(${1 + (f / frames) * 0.05})`}}>
      <div style={{position: "absolute", left: 80, right: 80, top: isTitle ? 650 : 230,
        fontWeight: 800, fontSize: isTitle ? 100 : 76, lineHeight: 1.15,
        transform: `translateY(${(1 - enter) * 80}px)`, textShadow: "0 6px 30px #000"}}>
        {!isTitle && <div style={{fontSize: 170, color: "#8fd0ff"}}>{i}</div>}
        {s.title}
      </div>
      <div style={{position: "absolute", top: 700, left: 160}}><Art type={s.art} /></div>
      {caption && <div style={{position: "absolute", bottom: 300, left: 90, right: 90}}>
        <span style={{fontSize: 50, fontWeight: 600, background: "rgba(0,0,0,.65)",
          padding: "10px 22px", borderRadius: 14, lineHeight: 1.7}}>{caption}</span>
      </div>}
      <Audio src={staticFile(`vo${i}.mp3`)} />
    </AbsoluteFill>
  );
};

const Video = () => {
  let start = 0;
  return (
    <AbsoluteFill>
      <Sky />
      {scenes.map((s, i) => {
        const from = start, frames = s.d * FPS;
        start += frames;
        return <Sequence key={i} from={from} durationInFrames={frames}>
          <Scene s={s} i={i} frames={frames} voice={timing[i]} />
        </Sequence>;
      })}
      <Audio src={staticFile("music.wav")} volume={0.5} />
      <Audio src={staticFile("rain.wav")} volume={0.35} />
    </AbsoluteFill>
  );
};

registerRoot(() => <Composition id="Hujan" component={Video}
  durationInFrames={1800} fps={FPS} width={1080} height={1920} />);
