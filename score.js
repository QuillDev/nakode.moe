let audio,
  scoreTimer,
  beat = 0,
  playing = false,
  master,
  delay;
const sound = $(".sound"),
  dialog = $("dialog");
function note(n, after = 0, len = 0.65, amp = 0.038, type = "triangle") {
  if (!playing || !n) return;
  if (!master) {
    master = audio.createGain();
    master.gain.value = 0.72;
    master.connect(audio.destination);
    delay = audio.createDelay();
    delay.delayTime.value = 0.475;
    const tail = audio.createGain();
    tail.gain.value = 0.22;
    delay.connect(tail);
    tail.connect(delay);
    tail.connect(master);
  }
  const at = audio.currentTime + after,
    o = audio.createOscillator(),
    g = audio.createGain();
  o.frequency.value = 440 * 2 ** ((n - 69) / 12);
  o.type = type;
  g.gain.setValueAtTime(0.00001, at);
  g.gain.linearRampToValueAtTime(amp, at + min(0.014, len / 6));
  g.gain.exponentialRampToValueAtTime(0.00001, at + len);
  o.connect(g).connect(master);
  if (len > 0.25) g.connect(delay);
  o.start(at);
  o.stop(at + len + 0.012);
}
const chime = [78, 81, 88, 85, 0, 83, 81, 76];
function melody() {
  chime.forEach((n, i) => note(n, 0.2025 * i, 1.6, 0.057, "sine"));
}
function loop() {
  const bar = floor(beat / 8) % 8,
    q = beat % 8,
    harmony = [
      [38, 57, 61, 64, 66],
      [37, 56, 59, 64, 68],
      [35, 54, 57, 61, 64],
      [33, 52, 56, 59, 64],
      [31, 54, 57, 59, 62],
      [30, 52, 57, 61, 64],
      [28, 50, 54, 59, 62],
      [33, 52, 56, 59, 61],
    ][bar];
  if (!q) {
    note(harmony[0], 0, 4.9, 0.123, "sine");
    for (let i = 1; i < 4; i++) note(harmony[i], 0.03 * i, 3.5, 0.025, "sine");
  }
  const n = harmony[[1, 3, 4, 2, 1, 3, 2, 4][q]];
  note(n, q % 2 ? 0.042 : 0, 1.55, 0.038);
  if (q === 4) note(harmony[0] + 12, 0, 1.9, 0.047, "sine");
  if (scene !== "blue" && q % 2 === 0)
    note(q === 0 ? 30 : 90, 0, q === 0 ? 0.19 : 0.035, q === 0 ? 0.065 : 0.004, "sine");
  const theme = [
    chime,
    [0, 0, 0, 76, 80, 81, 0, 80],
    [78, 0, 73, 0, 76, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [78, 81, 83, 86, 0, 85, 81, 78],
    [76, 0, 73, 0, 0, 0, 0, 0],
    [0, 71, 76, 78, 0, 81, 0, 83],
    [80, 0, 76, 0, 0, 0, 0, 0],
  ];
  const lead = theme[bar][q];
  if (lead) note(lead, 0, 2, 0.053, "sine");
  beat++;
}
function audioToggle(on) {
  try {
    audio ??= new AudioContext();
    if (on) {
      playing = true;
      audio.resume();
      beat = 0;
      loop();
      scoreTimer = setInterval(loop, 405);
    } else {
      playing = false;
      clearInterval(scoreTimer);
      audio.suspend();
    }
  } catch {
    playing = false;
    sound.disabled = true;
  }
  sound.setAttribute("aria-pressed", playing);
  sound.title = playing ? "Mute music" : "Turn sound on";
  sound.setAttribute("aria-label", sound.title);
  sound.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 9H6V7H8V5H10V3H12V21H10V19H8V17H6V15H2ZM${playing ? "14 8h2v2h2v4h-2v2h-2v-2h2v-4h-2ZM18 4h2v2h2v12h-2v2h-2v-2h2V6h-2Z" : "15 8h2v2h2V8h2v2h-2v4h2v2h-2v-2h-2v2h-2v-2h2v-4h-2Z"}"/></svg>`;
}
sound.onclick = () => audioToggle(!playing);
sound.innerHTML =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 9H6V7H8V5H10V3H12V21H10V19H8V17H6V15H2ZM15 8h2v2h2V8h2v2h-2v4h2v2h-2v-2h-2v2h-2v-2h2v-4h-2Z"/></svg>';
