// The domino line of the home page: one push, they all fall, and the present shows one of the games.
{
  const scene = document.getElementById('scene'), push = document.getElementById('push'), found = document.getElementById('found');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colours = ['#EF4B5F', '#F98A3C', '#F6C23A', '#8CCB46', '#35B892', '#3FA3E8', '#5A74E6', '#8A5CE0', '#E265B5'];
  const signs = [
    'M0-13 4-4 13-4 6 3 8 12 0 7-8 12-6 3-13-4-4-4Z',
    'M0 11C-20-3-9-16 0-7 9-16 20-3 0 11Z',
    'M0-11A11 11 0 1 0 0 11 11 11 0 1 0 0-11Z',
    'M0-12 13 10H-13Z'
  ];
  const ids = Object.keys(TEXT.names);
  let sound = null, busy = false, down = false, count = 0, last = '';

  const draw = () => {
    const small = innerWidth < 700, n = small ? 8 : 19, step = 58, w = 96 + n * step + 190, h = 300, base = h - 40;
    count = n;
    let s = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">`;
    s += `<ellipse cx="${w / 2}" cy="${base + 6}" rx="${w / 2 - 14}" ry="24" fill="#7FA6E4"/><ellipse cx="${w / 2}" cy="${base + 6}" rx="${w / 2 - 30}" ry="18" fill="none" stroke="#fff" stroke-width="3" opacity=".75"/>`;
    const gx = 96 + n * step + 18;
    s += `<g><image class="gift" x="${gx - 14}" y="${base - 214}" width="150" height="150" href="games/pet.webp"/>
      <rect x="${gx}" y="${base - 82}" width="120" height="88" rx="10" fill="#3F6FD8"/><rect x="${gx + 84}" y="${base - 82}" width="36" height="88" rx="10" fill="#335CB8"/><rect x="${gx + 48}" y="${base - 82}" width="24" height="88" fill="#FFC94D"/>
      <g class="lid"><path d="M${gx + 60} ${base - 104}c-34-40-58-8 0 0 58-8 34-40 0 0Z" fill="#FFC94D" stroke="#E0A21F" stroke-width="4"/><rect x="${gx - 8}" y="${base - 104}" width="136" height="28" rx="9" fill="#5B8BEF"/><rect x="${gx + 48}" y="${base - 104}" width="24" height="28" fill="#FFDB7E"/></g></g>`;
    for (let i = n - 1; i >= 0; i--) {
      const x = 60 + i * step, c = colours[i % colours.length];
      s += `<g class="tile${i ? '' : ' first'}" data-i="${i}"><rect x="${x + 7}" y="${base - 108}" width="46" height="112" rx="11" fill="${c}"/><rect x="${x + 7}" y="${base - 108}" width="46" height="112" rx="11" fill="#1d1a44" opacity=".28"/>
        <rect x="${x}" y="${base - 108}" width="46" height="112" rx="11" fill="${c}"/><path d="M${x + 7} ${base - 98}v-1q0-5 5-5h20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>
        <path transform="translate(${x + 23} ${base - 75})" d="${signs[i % 4]}" fill="#fff"/><path d="M${x + 9} ${base - 50}h28" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path transform="translate(${x + 23} ${base - 24}) scale(.82)" d="${signs[(i + 2) % 4]}" fill="#fff"/></g>`;
    }
    scene.innerHTML = s + '</svg>';
    scene.classList.remove('fallen', 'open', 'up');
    down = busy = false;
    push.textContent = TEXT.push;
  };

  const plink = (note, when = 0, long = .5) => {
    if (!sound) return;
    const o = sound.createOscillator(), g = sound.createGain(), t = sound.currentTime + when;
    o.type = 'triangle';
    o.frequency.value = 392 * 2 ** (note / 12);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.12, t + .008);
    g.gain.exponentialRampToValueAtTime(.0005, t + long);
    o.connect(g).connect(sound.destination);
    o.start(t);
    o.stop(t + long);
  };
  const wake = () => {
    try { sound = sound || new (window.AudioContext || window.webkitAudioContext)(); sound.resume(); } catch { sound = null; }
  };
  const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];

  const go = () => {
    if (busy) return;
    wake();
    busy = true;
    const tiles = [...scene.querySelectorAll('.tile')].sort((a, b) => a.dataset.i - b.dataset.i);
    if (down) {
      scene.classList.add('up');
      scene.classList.remove('open', 'fallen');
      found.textContent = '';
      tiles.forEach((t, i) => setTimeout(() => { t.style.transform = ''; }, calm ? 0 : (count - i) * 28));
      setTimeout(() => { down = busy = false; scene.classList.remove('up'); push.textContent = TEXT.push; }, calm ? 60 : count * 28 + 420);
      return;
    }
    let id;
    do { id = ids[Math.floor(Math.random() * ids.length)]; } while (id === last);
    last = id;
    scene.querySelector('.gift').setAttribute('href', `games/${id}.webp`);
    scene.classList.add('fallen');
    const each = calm ? 0 : 95;
    tiles.forEach((t, i) => setTimeout(() => {
      t.style.transform = `rotate(${i === count - 1 ? 38 : 64}deg)`;
      plink(scale[Math.floor(i * scale.length / count)]);
    }, i * each));
    setTimeout(() => {
      scene.classList.add('open');
      [12, 16, 19, 24].forEach((n, i) => plink(n, i * .09, .9));
      found.textContent = TEXT.inside + TEXT.names[id];
      push.textContent = TEXT.again;
      down = true;
      setTimeout(() => { busy = false; }, 500);
    }, count * each + 260);
  };

  push.addEventListener('click', go);
  scene.addEventListener('click', go);
  document.querySelectorAll('.sticker').forEach((b, i) => b.addEventListener('click', () => {
    wake();
    plink(scale[i % scale.length]);
    b.classList.remove('hop');
    void b.offsetWidth;
    b.classList.add('hop');
  }));
  let small = innerWidth < 700;
  addEventListener('resize', () => { if (small !== innerWidth < 700) { small = !small; draw(); } });
  draw();
}
