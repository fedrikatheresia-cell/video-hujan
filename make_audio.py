import asyncio, json, os, wave
import numpy as np

SR = 44100
SEC = 60
os.makedirs("public", exist_ok=True)

def save(name, x):
    x = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open("public/" + name, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(x.tobytes())

def music_and_rain():
    t = np.arange(SR * SEC) / SR
    rng = np.random.default_rng(7)
    noise = rng.standard_normal(len(t))
    rain = np.convolve(noise, np.ones(6) / 6, "same") * 0.22
    for i in rng.integers(0, len(t) - 500, 1800):  # tetesan
        rain[i:i+500] += noise[i:i+500] * np.exp(-np.arange(500) / 70) * 0.12
    chords = [(110, 164.8, 261.6), (87.3, 130.8, 220), (130.8, 196, 329.6), (98, 146.8, 246.9)]
    music = np.zeros(len(t))
    n = SR * 8
    for k, a in enumerate(range(0, len(t), n)):
        s = t[a:a+n] - t[a]
        env = np.sin(np.pi * np.arange(len(s)) / len(s)) ** 0.6
        for f in chords[k % 4]:
            music[a:a+n] += env * (np.sin(2*np.pi*f*s) + 0.4*np.sin(2*np.pi*f*1.004*s)) * 0.08
    fade = np.minimum(1, np.minimum(t, SEC - t) / 2)
    save("rain.wav", rain * fade)
    save("music.wav", music * fade)

async def voices():
    import edge_tts
    from mutagen.mp3 import MP3
    timing = []
    for i, s in enumerate(json.load(open("scenes.json", encoding="utf-8"))):
        path = f"public/vo{i}.mp3"
        for rate in (0, 10, 20, 30, 40):
            await edge_tts.Communicate(s["vo"], "id-ID-ArdiNeural", rate=f"+{rate}%").save(path)
            length = MP3(path).info.length
            if length <= s["d"] - 0.3:
                break
        timing.append(min(length, s["d"] - 0.2))
    json.dump(timing, open("timing.json", "w"))

if __name__ == "__main__":
    music_and_rain()
    asyncio.run(voices())
