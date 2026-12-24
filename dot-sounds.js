// Quiet plucked notes for the project dots, made in the browser with no audio files.
// They answer the visitor only: brushing the dots, or choosing a project name.
// Browsers keep sound off until the first click, tap or key press on the page.
/* exported createDotSounds */
function createDotSounds(button) {
  const silent = { note() {}, tune: () => false };
  if (!window.AudioContext || !button) return silent;

  let on = true, audio = null, output = null, lastAt = 0, latest = 0;
  try { on = localStorage.getItem("dot-sounds") !== "off"; } catch { /* Sound still works without storage. */ }

  function wake() {
    if (!on) return;
    if (!audio) {
      audio = new AudioContext();
      output = audio.createDynamicsCompressor();
      output.connect(audio.destination);
    }
    if (audio.state === "suspended") audio.resume();
  }

  function pluck(pitch, delay = 0, volume = 0.07) {
    if (!on || audio?.state !== "running") return;
    const start = audio.currentTime + delay;
    const tone = audio.createOscillator(), level = audio.createGain();
    tone.type = "triangle";
    tone.frequency.value = pitch;
    level.gain.setValueAtTime(0, start);
    level.gain.linearRampToValueAtTime(volume, start + 0.006);
    level.gain.exponentialRampToValueAtTime(0.0001, start + 0.32);
    tone.connect(level).connect(output);
    tone.start(start);
    tone.stop(start + 0.34);
  }

  const showState = () => button.setAttribute("aria-pressed", String(on));
  button.addEventListener("click", () => {
    on = !on;
    latest++;
    try { localStorage.setItem("dot-sounds", on ? "on" : "off"); } catch { /* Sound still works without storage. */ }
    showState();
    wake();
  });
  ["pointerup", "keydown"].forEach(type => document.addEventListener(type, wake));
  showState();
  button.hidden = false;

  return {
    // One note per dot brushed: lower on the left, higher on the right.
    note(notes, across) {
      const now = performance.now();
      if (now - lastAt < 60) return;
      lastAt = now;
      pluck(notes[Math.max(0, Math.min(notes.length - 1, Math.floor(across * notes.length)))]);
    },
    // Says whether it was taken, so one press never plays the tune twice. Some browsers
    // need a moment to start sound: the tune waits up to half a second, and is dropped
    // if another name is chosen or the button is pressed meanwhile.
    tune(notes) {
      if (!on || !audio) return false;
      const own = ++latest, asked = performance.now();
      const play = () => {
        if (own !== latest || performance.now() - asked > 500) return;
        [0, 2, 4].forEach((step, i) => pluck(notes[step], i * 0.09, 0.05));
      };
      if (audio.state === "running") play();
      else audio.resume().then(play, () => { /* Sound is not allowed yet. */ });
      return true;
    }
  };
}
