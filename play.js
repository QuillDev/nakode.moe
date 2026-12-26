let current = "start",
  resume = "start",
  scene = "sky",
  items = [],
  visits = [],
  chapter = 0,
  choice = "",
  typing = 0,
  speaking = false,
  auto = false,
  wake = 0,
  saved = null,
  clean = false,
  selected = 0;
const deck = $(".deck"),
  stage = $(".stage"),
  opts = $(".options"),
  speech = $(".speech");
// Each station has one or more lines before the reader decides what to do.
const scenes = {
  start: [
    ["home", lines.start[1], null, "heart"],
    ["soft", "i can catch you up on slack, write code, even watch train fares while you sleep."],
    ["smug", "going outside, though? you’re on your own there."],
  ],
  stationstory: [
    ["home", lines.stationstory[1], null, "sweat"],
    ["soft", "you missed it. i didn’t want you waiting here alone."],
    ["smug", "good news. i found a *backup plan* in your discord."],
  ],
  different: [
    ["soft", lines.different[1]],
    [
      "smug",
      "show me how you write a report once. i can save the steps as a *skill* and use it next time.",
    ],
  ],
  connect: [
    ["home", lines.connect[1]],
    [
      "soft",
      "you can talk to me on the web, desktop or android. i can meet you in slack or discord, too.",
    ],
  ],
  fare: [
    ["think", "say it’s tuesday morning and i spot a deal. you’d get a message like this…"],
    ["grin", lines.fare[1]],
  ],
  build: [
    ["think", "okay. two people, one stack of pancakes, three coffees…"],
    ["smug", lines.build[1]],
  ],
  repeat: [
    ["grin", lines.repeat[1]],
    ["soft", "just the changes. if nothing moved, you get to have your coffee in peace."],
  ],
  priorities: [
    ["grin", lines.priorities[1]],
    ["smug", "your to-dos come first. even if i find a really good meme in slack."],
  ],
  home: [
    ["grin", "yes, please. i was hoping you’d ask.", null, "heart"],
    ["soft", lines.home[1]],
  ],
  stay: [
    ["soft", "yeah. i like it here after the last train."],
    ["home", "the city sounds like a computer somebody left on."],
  ],
  rescue: [
    ["think", "it’s from your sister. hang on, i’ll pull it up."],
    ["soft", "she’s at the *blue door* till five. across the tracks. she saved you a seat."],
  ],
  recall: [
    ["think", "i searched your discord. she wrote it at 11:48."],
    ["smug", "you replied with a single potato."],
  ],
  spud: [
    ["awe", "…she sent one back.", null, "surprise"],
    ["laugh", "i’m beginning to understand your family."],
  ],
  song: [
    ["think", "you know the little tune the station plays before the doors close?"],
    ["home", "i made a song out of it. the vending machine comes in on bass."],
  ],
  ticket: [
    ["awe", "that’s not a drink.", null, "surprise"],
    ["think", "it’s a ticket for *02:18*. the clock’s been stuck at 02:17 for years."],
  ],
  secret: [
    ["awe", "the clock just moved.", null, "surprise"],
    ["home", "wait. do you hear that?"],
  ],
  wish: [
    ["home", "yeah."],
    ["soft", "that someone would miss the last train."],
  ],
  midnight: [
    ["home", "the doors close. for once, the clock keeps going.", "platform zero"],
    ["soft", lines.midnight[1], null, "heart"],
  ],
  sun: [
    ["home", "somewhere down the line, a speaker crackles back to life.", "first light"],
    ["soft", lines.sun[1], null, "heart"],
  ],
  diner: [
    ["soft", "the bell over the door goes ding. a familiar face looks up.", "blue door"],
    ["laugh", lines.diner[1], null, "heart"],
  ],
};
function script(id) {
  return (
    scenes[id] || [
      [
        lines[id][0],
        lines[id][1],
        lines[id][5],
        {
          clock: "daze",
          cat: "heart",
          pet: "heart",
          station: "surprise",
          coin: "surprise",
          potato: "heart",
          listen: "note",
          jobs: "daze",
        }[id],
      ],
    ]
  );
}
const last = () => chapter === script(current).length - 1;
const plain = (s) => s.replaceAll("*", "");
function text(str) {
  return str
    .replace("🥔", '<i class="spud" aria-label="potato"></i>')
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}
function schedule() {
  clearTimeout(wake);
  if (auto && !typing && !dialog.open && !clean && !last())
    wake = setTimeout(advance, 1350 + script(current)[chapter][1].length * 14);
}
function reveal() {
  clearTimeout(typing);
  typing = 0;
  deck.classList.remove("busy");
  $(".speech p").innerHTML = text(script(current)[chapter][1]);
  schedule();
}
function say(str) {
  clearTimeout(wake);
  clearTimeout(typing);
  const p = $(".speech p");
  p.innerHTML = text(str);
  if (reduced.matches || str.includes("🥔")) return reveal();
  deck.classList.add("busy");
  const tree = document.createTreeWalker(p, NodeFilter.SHOW_TEXT),
    nodes = [],
    chars = [];
  let v;
  while ((v = tree.nextNode())) nodes.push(v);
  for (let n of nodes) {
    n.replaceWith(
      ...[...n.data].map((c) => {
        let s = document.createElement("span");
        s.className = "pending";
        s.textContent = c;
        chars.push(s);
        return s;
      }),
    );
  }
  let i = 0;
  function write() {
    let s = chars[i++];
    s.classList.remove("pending");
    const c = s.textContent;
    if (i === chars.length) return reveal();
    if (current !== "start" && /[a-z]/i.test(c) && i % 3 === 1)
      note(74 + (i % 4) * 2, 0, 0.044, 0.01, "triangle");
    typing = setTimeout(
      write,
      c === " " ? 22 : ".?!…".includes(c) ? 168 : c === "," ? 98 : current === "start" ? 22 : 31,
    );
  }
  typing = setTimeout(write, oldText?.isConnected ? 100 : 15);
}
function advance() {
  if (!ready || dialog.open) return;
  if (clean) return toggleView();
  if (typing) return reveal();
  if (last()) {
    opts.children[selected]?.focus({ preventScroll: true });
    return;
  }
  remember();
  chapter++;
  choice = "";
  note(75, 0, 0.135, 0.029);
  draw();
}
function remember() {
  visits.push({ current, resume, items: [...items], chapter, scene, choice });
}
function highlight(i) {
  selected = i;
  Array.from(opts.children).forEach((b, j) => b.classList.toggle("chosen", j === i));
}
let oldText;
function dissolveText() {
  if (reduced.matches || !speech.firstElementChild.textContent || clean) return;
  oldText?.remove();
  const p = speech.firstElementChild;
  const r = p.getBoundingClientRect(),
    base = deck.getBoundingClientRect();
  const old = p.cloneNode(true),
    style = getComputedStyle(p);
  Object.assign(old.style, {
    font: style.font,
    letterSpacing: style.letterSpacing,
    position: "absolute",
    left: r.x - base.x - deck.clientLeft + "px",
    top: r.y - base.y - deck.clientTop + "px",
    width: r.width + "px",
    pointerEvents: "none",
    color: style.color,
    lineHeight: style.lineHeight,
  });
  old.className = "lastLine";
  old.style.fontKerning = "none";
  old.style.fontVariantLigatures = "none";
  old.style.textWrap = "pretty";
  old.querySelectorAll("em").forEach((el) => {
    el.style.color = "var(--berry)";
    el.style.fontStyle = "normal";
  });
  oldText = old;
  deck.append(old);
  old.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: 123,
    easing: "ease-out",
    fill: "both",
  }).onfinish = () => old.remove();
}
function draw() {
  dissolveText();
  const [who, phrase, name = "nako", effect] = script(current)[chapter],
    speaker = name || "nako",
    end = lines[current][6];
  idle = 0;
  changePose(who);
  speaking = speaker === "nako";
  $(".speaker").textContent = speaker;
  $(".tag small").textContent = end && last() ? " / end" : "";
  $(".tag").classList.toggle("guest", !speaking);
  $(".route").textContent =
    end || { carriage: "platform zero", cafe: "blue door", dawn: "first light" }[scene] || "platform 2";
  $(".clockText").innerHTML = (
    scene === "dawn"
      ? "05:04"
      : scene === "cafe"
        ? "02:39"
        : scene === "carriage"
          ? "02:19"
          : items.includes("found")
            ? "02:18"
            : "02:17"
  ).replace(":", "<i>:</i>");
  $(".back").disabled = !visits.length;
  $(".announce").textContent = speaker + ": " + plain(phrase);
  speech.setAttribute("aria-label", plain(phrase));
  deck.classList.toggle("beat", !last());
  opts.hidden = !last();
  $(".more").hidden = last();
  opts.replaceChildren();
  const answers =
    current === "start" || current === "menu"
      ? introChoices
      : lines[current].slice(2, 5).filter(Boolean);
  if (last())
    for (let [label, id] of answers) {
      let el = document.createElement("button");
      el.dataset.go = id;
      el.append($(".tag svg").cloneNode(true), label);
      el.onpointerenter = el.onfocus = () => highlight([...opts.children].indexOf(el));
      el.onclick = () => choose(id, label);
      opts.appendChild(el);
    }
  highlight(0);
  hotspots.forEach(
    (el) => (el.hidden = scene === "carriage" || scene === "cafe" || scene === "dawn" || clean),
  );
  if (reduced.matches) {
    arrival = -10;
    departure = -12;
  }
  syncTrain();
  if (reduced.matches) paint();
  say(phrase);
  if (!reduced.matches) {
    const p = speech.firstElementChild;
    p.getAnimations().forEach((a) => a.cancel());
    p.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.38 }, { opacity: 1 }], {
      duration: 194,
    });
    const part = last() ? opts : $(".more");
    part.getAnimations().forEach((a) => a.cancel());
    part.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 305, easing: "ease-out" });
  }
  if (effect) feel(effect);
  if (end && last()) melody();
}
function transition(from) {
  if (from !== scene && !reduced.matches) holdScenery(from);
  draw();
}
function choose(id, label) {
  if (!ready) return;
  if (id === "install") return install();
  if (id === "split") return splitBill();
  if (id === "reset") return reset();
  remember();
  let from = scene;
  const returning = id === "resume";
  if (returning) id = resume;
  if (!fx.has(current)) resume = current;
  if (id === "cat" && items.includes("coin")) id = "pet";
  if (id === "soda")
    id = items.includes("ticket") ? "used" : items.includes("coin") ? "ticket" : "empty";
  if (id === "clock" && items.includes("found")) id = "secret";
  if (["coin", "ticket", "moon"].includes(id)) {
    let thing = id === "moon" ? "wish" : id;
    if (!items.includes(thing)) items.push(thing);
  }
  if ((id === "clock" || id === "moon") && items.includes("ticket") && items.includes("wish")) {
    if (!items.includes("found")) items.push("found");
    id = "secret";
  }
  if (id === "listen") {
    if (!playing) audioToggle(true);
    else melody();
  }
  if ((scene === "cafe" || scene === "carriage" || scene === "dawn") && id !== "home") scene = "sky";
  if (["stay", "secret", "song", "listen"].includes(id)) scene = "blue";
  if (id === "sun") scene = "dawn";
  if (id === "diner") scene = "cafe";
  if (id === "midnight") scene = "carriage";
  if (id === "menu") scene = "sky";
  if (["coin", "ticket", "moon", "secret"].includes(id)) {
    [73, 80, 85].forEach((n, i) => note(n, i * 0.09, 0.5, 0.045));
  } else note(71, 0, 0.13, 0.028);
  if (["secret", "sun"].includes(id)) {
    note(69, 0, 1.15, 0.058, "sine");
    note(76, 0.42, 1.75, 0.06, "sine");
  }
  current = id;
  chapter = returning ? visits.findLast((v) => v.current === id)?.chapter || 0 : 0;
  choice = label;
  transition(from);
}
function back() {
  if (!visits.length) return;
  let from = scene;
  ({ current, resume, items, scene, choice, chapter } = visits.pop());
  if (clean) toggleView();
  transition(from);
}
function reset() {
  if (!ready) return;
  let from = scene;
  current = resume = "start";
  scene = "sky";
  items = [];
  visits = [];
  choice = "";
  chapter = 0;
  departure = t;
  arrival = -10;
  trainState = "opening";
  if (clean) toggleView();
  transition(from);
}
function toggleView() {
  clean = !clean;
  stage.classList.toggle("clean", clean);
  $(".view").setAttribute("aria-pressed", clean);
  $(".view").title = clean ? "Show dialogue (H)" : "Hide dialogue (H)";
  $(".view").setAttribute("aria-label", clean ? "Show dialogue" : "Hide dialogue");
  hotspots.forEach((el) => (el.hidden = ["cafe", "carriage", "dawn"].includes(scene) || clean));
  schedule();
  size();
}
$(".view").onclick = toggleView;
$(".auto").onclick = () => {
  auto = !auto;
  $(".auto").setAttribute("aria-pressed", auto);
  schedule();
};
$(".back").onclick = back;
$(".more").onclick = speech.onclick = advance;
frame.onclick = (e) => {
  if (clean) return toggleView();
  const rect = hero.getBoundingClientRect();
  if (
    last() &&
    e.clientX > rect.left + rect.width * 0.32 &&
    e.clientX < rect.right - rect.width * 0.06 &&
    e.clientY > rect.top + rect.height * 0.075 &&
    e.clientY < rect.top + rect.height * 0.45
  ) {
    if (petted && idle < 0.94) return;
    petted = !reduced.matches;
    feel("heart");
    note(81, 0, 0.36, 0.057);
    note(85, 0.09, 0.31, 0.043);
    idle = 0;
    return;
  }
  advance();
};
for (const el of hotspots)
  el.onclick = (e) => {
    e.stopPropagation();
    choose(el.classList[1], el.getAttribute("aria-label").toLowerCase());
  };
function modal(title, html) {
  clearTimeout(wake);
  $("#modal-title").textContent = title;
  $(".content").innerHTML = html;
  dialog.showModal();
}
$(".close").onclick = () => dialog.close();
dialog.onclose = schedule;
dialog.onclick = (e) => {
  const box = dialog.getBoundingClientRect();
  if (
    e.target === dialog &&
    (e.clientX < box.left || e.clientY < box.top || e.clientX > box.right || e.clientY > box.bottom)
  )
    dialog.close();
};
$(".log").onclick = () => {
  modal(
    "dialogue log",
    `<div class="journal">${visits
      .concat({ current, choice, chapter })
      .map((s) => {
        let [, phrase, name] = script(s.current)[s.chapter];
        return `<p>${s.choice ? `<span class="you">› ${s.choice.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</span>` : ""}<strong>${name || "nako"}</strong>${text(phrase)}</p>`;
      })
      .join("")}</div>`,
  );
  $(".journal").scrollTop = $(".journal").scrollHeight;
};
const slot = "nako-meet-v1";
try {
  saved = JSON.parse(localStorage.getItem(slot));
} catch {}
function book(load) {
  const s = load ? saved : { current, choice, chapter, items, resume, scene, visits };
  modal(
    load ? "load a bookmark" : "save a bookmark",
    !s
      ? "<p>no bookmark yet. use save to mark a line.</p>"
      : `<p>${text(script(s.current)[s.chapter][1])}</p><p class="saveNote">${load ? "return to this line?" : saved ? "replace your previous bookmark?" : "pick up from here next time."}</p><button class="key rose confirm">${load ? "load" : "save"}</button>`,
  );
  if (!s) return;
  $(".confirm").onclick = () => {
    if (load) {
      let from = scene;
      ({ current, resume, items, scene, choice, chapter, visits } = structuredClone(saved));
      dialog.close();
      if (clean) toggleView();
      transition(from);
    } else {
      saved = structuredClone(s);
      let ok = true;
      try {
        localStorage.setItem(slot, JSON.stringify(saved));
      } catch {
        ok = false;
      }
      $(".saveNote").textContent = ok ? "saved in this browser." : "saved until you close this page.";
      $(".confirm").textContent = "done";
      $(".confirm").onclick = () => dialog.close();
      note(81);
      note(88, 0.1);
    }
  };
}
$(".save").onclick = () => book(false);
$(".load").onclick = () => book(true);
$(".brand").onclick = () => {
  modal(
    "the last train",
    `<p>tap the dialogue to keep reading. look around the platform while you wait.</p><p class="saveNote">a short story about nako, a personal ai you run on your computer. the chats here are fictional.</p><div class="row"><button class="key rose restart">start over</button><button class="key resume">keep reading</button></div>`,
  );
  $(".restart").onclick = () => {
    dialog.close();
    reset();
  };
  $(".resume").onclick = () => dialog.close();
};
function splitBill() {
  modal(
    "blue door diner",
    `<div class="split"><label>total ($)<input id="total" type="number" inputmode="decimal" value="18.50" min="0.01" max="999999" step="0.01"></label><label>people<input id="count" type="number" inputmode="numeric" min="1" max="99" value="2"></label><output aria-live="polite"></output></div>`,
  );
  const total = $("#total"),
    count = $("#count"),
    result = $(".split output");
  function calculate() {
    const cents = Math.round(total.valueAsNumber * 100),
      n = count.valueAsNumber;
    if (!cents || !n || !total.validity.valid || !count.validity.valid) {
      result.textContent = "enter a total and 1 to 99 people.";
      return;
    }
    const share = Math.floor(cents / n),
      extra = cents % n,
      price = (x) => "$" + (x / 100).toFixed(2);
    result.textContent = extra
      ? `${extra} × ${price(share + 1)} + ${n - extra} × ${price(share)}`
      : `${price(share)} each`;
  }
  total.oninput = count.oninput = calculate;
  calculate();
}
function install() {
  modal(
    "Install nako",
    `<p>Run nako on your own computer. Pick your system and copy the command.</p><nav><button>Linux</button><button>Windows</button></nav><div class="row cmd"><code></code><button aria-label="Copy command"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M0 0H14V5H20V20H5V14H0ZM3 2H2V12H5V5H12V2ZM8 7H7V18H18V7Z" /></svg></button></div><p class="status" role="status"></p><a target="_blank" rel="noopener" href="https://github.com/QuillDev/nako#install">Setup instructions <svg viewBox="-2 -2 16 16" aria-hidden="true"><path d="M5 0H12V8H10V4H9V5H8V6H7V7H6V8H5V9H4V10H3V11H2V12H1V11H0V10H1V9H2V8H3V7H4V6H5V5H6V4H7V3H8V2H5Z" /></svg></a>`,
  );
  function os(i) {
    all("dialog nav button").forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    $("code").textContent = i
      ? "irm https://nako.bot/install.ps1 | iex"
      : "curl -fsSL https://nako.bot/install.sh | bash";
    $(".status").textContent = i ? "Run in PowerShell." : "Run in Terminal (Linux server).";
  }
  all("dialog nav button").forEach((b, i) => (b.onclick = () => os(i)));
  os(+/Win/.test(navigator.platform));
  $(".cmd button").onclick = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText($("code").textContent);
      ok = true;
    } catch {
      getSelection().selectAllChildren($("code"));
      try {
        ok = document.execCommand("copy");
      } catch {}
    }
    $(".status").textContent = ok ? "Command copied." : "Select and copy the command manually.";
  };
}
$(".install").onclick = install;

document.addEventListener("keydown", (e) => {
  if (!ready || dialog.open || e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
  if (e.key === "h" || (e.key === "Escape" && clean)) {
    toggleView();
    return;
  }
  if (e.key === "Backspace") {
    e.preventDefault();
    back();
    return;
  }
  if (clean) {
    if ([" ", "Enter"].includes(e.key)) {
      e.preventDefault();
      toggleView();
    }
    return;
  }
  if (opts.children.length && ["ArrowUp", "ArrowDown"].includes(e.key)) {
    e.preventDefault();
    highlight(wrap(selected + (e.key === "ArrowUp" ? -1 : 1), opts.children.length));
    opts.children[selected].focus({ preventScroll: true });
  } else if (e.key === " " || e.key === "Enter") {
    if (document.activeElement.matches("button:focus-visible:not(.speech,.more),a:focus-visible"))
      return;
    e.preventDefault();
    if (last() && !typing) opts.children[selected]?.click();
    else advance();
  } else if (/^[1234]$/.test(e.key)) opts.children[Number(e.key) - 1]?.click();
});
loadArt().catch(() => {
  speech.textContent = "the station didn’t load. tap here to retry.";
  speech.setAttribute("aria-label", speech.textContent);
  speech.onclick = () => location.reload();
});
