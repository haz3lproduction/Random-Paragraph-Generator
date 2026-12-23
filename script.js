
const piano = document.getElementById("piano");
const noteDisplay = document.getElementById("note");

let audioContext;
const activeNotes = new Map();

const notes = [
    { note: "C",  midi: 60, key: "a", white: true },
    { note: "C#", midi: 61, key: "w", pos: 1 },
    { note: "D",  midi: 62, key: "s", white: true },
    { note: "D#", midi: 63, key: "e", pos: 2 },
    { note: "E",  midi: 64, key: "d", white: true },
    { note: "F",  midi: 65, key: "f", white: true },
    { note: "F#", midi: 66, key: "t", pos: 4 },
    { note: "G",  midi: 67, key: "g", white: true },
    { note: "G#", midi: 68, key: "y", pos: 5 },
    { note: "A",  midi: 69, key: "h", white: true },
    { note: "A#", midi: 70, key: "u", pos: 6 },
    { note: "B",  midi: 71, key: "j", white: true },
    { note: "C",  midi: 72, key: "k", white: true }
];

function playNote(n) {
    if (activeNotes.has(n.key)) return;

    if (!audioContext) {
        audioContext = new AudioContext();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    const octave = Number(
        document.getElementById("octave").value
    );

    const volume = Number(
        document.getElementById("volume").value
    ) / 100;

    const sustain = document.getElementById("sustain").checked;

    const frequency = 440 * Math.pow(
        2, (n.midi + octave * 12 - 69) / 12
    );

    const now = audioContext.currentTime;
    const duration = sustain ? 4 : 1.5;

    const gain = audioContext.createGain();
    gain.connect(audioContext.destination);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(
        Math.max(0.0001, volume * 0.5), now + 0.01
    );
    gain.gain.exponentialRampToValueAtTime(
        0.0001, now + duration
    );

    // Combine harmonics for a piano-like tone.
    const harmonics = [1, 2, 3, 4];
    const levels = [1, 0.35, 0.15, 0.06];

    harmonics.forEach((harmonic, i) => {
        const oscillator = audioContext.createOscillator();
        const level = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency * harmonic;
        level.gain.value = levels[i];

        oscillator.connect(level);
        level.connect(gain);

        oscillator.start(now);
        oscillator.stop(now + duration);
        oscillator.onended = () => {
            oscillator.disconnect();
            level.disconnect();
        };
    });

    activeNotes.set(n.key, { gain, duration });

    document.getElementById("key-" + n.key)
        .classList.add("active");

    noteDisplay.textContent =
        n.note + (Math.floor(n.midi / 12) - 1 + octave);
}

function stopNote(n) {
    const voice = activeNotes.get(n.key);
    if (!voice) return;

    const now = audioContext.currentTime;
    const release = voice.duration === 4 ? 0.5 : 0.1;

    voice.gain.gain.cancelAndHoldAtTime(now);
    voice.gain.gain.linearRampToValueAtTime(0, now + release);

    setTimeout(() => voice.gain.disconnect(), release * 1000 + 50);

    activeNotes.delete(n.key);

    document.getElementById("key-" + n.key)
        .classList.remove("active");
}

notes.forEach(n => {
    const key = document.createElement("button");

    key.id = "key-" + n.key;
    key.className = "key " + (n.white ? "white" : "black");
    key.textContent = n.note + " " + n.key.toUpperCase();
    key.setAttribute("aria-label", "Play " + n.note);

    if (!n.white) {
        key.style.left = (n.pos * 12.5 - 3.75) + "%";
    }

    key.addEventListener("pointerdown", event => {
        event.preventDefault();
        key.setPointerCapture(event.pointerId);
        playNote(n);
    });

    key.addEventListener("pointerup", () => stopNote(n));
    key.addEventListener("pointercancel", () => stopNote(n));

    piano.appendChild(key);
});

document.addEventListener("keydown", event => {
    if (event.repeat) return;

    const n = notes.find(
        n => n.key === event.key.toLowerCase()
    );

    if (n) playNote(n);
});

document.addEventListener("keyup", event => {
    const n = notes.find(
        n => n.key === event.key.toLowerCase()
    );

    if (n) stopNote(n);
});

window.addEventListener("blur", () => {
    notes.forEach(stopNote);
});
