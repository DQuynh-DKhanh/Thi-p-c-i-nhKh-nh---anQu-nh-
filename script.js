// 1. Cá nhân hóa tên khách mời qua ?to=Ten+Khach
(function initGuest() {
  const params = new URLSearchParams(window.location.search);
  const guest = params.get('to') || params.get('khach');
  if (guest && guest.trim()) {
    const name = guest.trim();
    const envEl = document.getElementById('envGuestName');
    const heroEl = document.getElementById('guestNameDisplay');
    const rsvpInput = document.getElementById('rsvpName');
    if (envEl) envEl.textContent = name;
    if (heroEl) heroEl.textContent = name;
    if (rsvpInput && !rsvpInput.value) rsvpInput.value = name;
  }
})();

// 2. Mở phong bì thiệp cưới
(function initEnvelope() {
  const overlay = document.getElementById('envelopeOverlay');
  const openBtn = document.getElementById('openCardBtn');
  if (!overlay || !openBtn) return;

  openBtn.addEventListener('click', () => {
    overlay.classList.add('is-opened');
    document.body.classList.remove('is-locked');
  });
})();

// 3. Hiệu ứng hiện nhẹ khi cuộn trang
(function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  items.forEach((el) => obs.observe(el));
})();

// 4. Cánh hoa rơi nhẹ nhàng (tắt nếu người dùng bật chế độ giảm chuyển động)
(function initPetals() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.getElementById('petalsCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const colors = ['rgba(227, 174, 180, 0.45)', 'rgba(241, 207, 198, 0.5)', 'rgba(214, 173, 134, 0.35)'];
  const petals = Array.from({ length: 18 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    size: 5 + Math.random() * 6,
    speedY: 0.5 + Math.random() * 0.9,
    speedX: -0.4 + Math.random() * 0.8,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.02,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));

  function frame() {
    ctx.clearRect(0, 0, width, height);
    petals.forEach((p) => {
      p.y += p.speedY;
      p.x += p.speedX + Math.sin(p.y * 0.015) * 0.35;
      p.angle += p.spin;

      if (p.y > height + 20) {
        p.y = -20;
        p.x = Math.random() * width;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();

// 5. Đếm ngược tới 18:00 ngày 10/01/2027
(function initCountdown() {
  const target = new Date('2027-01-10T18:00:00+07:00').getTime();
  const d = document.getElementById('cdDays');
  const h = document.getElementById('cdHours');
  const m = document.getElementById('cdMins');
  const s = document.getElementById('cdSecs');

  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) {
      d.textContent = h.textContent = m.textContent = s.textContent = '00';
      return;
    }
    d.textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
    h.textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, '0');
    m.textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, '0');
    s.textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
  }

  tick();
  setInterval(tick, 1000);
})();

// 6. Lịch tháng 01/2027
(function initCalendar() {
  const grid = document.getElementById('calendarDays');
  if (!grid) return;

  for (let i = 0; i < 4; i++) {
    const blank = document.createElement('span');
    blank.className = 'cal-cell';
    grid.appendChild(blank);
  }
  for (let day = 1; day <= 31; day++) {
    const cell = document.createElement('span');
    cell.className = 'cal-cell';
    cell.textContent = day;
    if (day === 9) cell.classList.add('is-ceremony');
    if (day === 10) cell.classList.add('is-reception');
    grid.appendChild(cell);
  }
})();

// 7. Lưu sự kiện vào lịch (.ics)
(function initIcs() {
  const map = {
    ceremony: {
      file: 'thanh-le-khanh-quynh.ics',
      title: 'Thánh Lễ Hôn Phối — Đình Khánh & Đan Quỳnh',
      start: '20270109T090000',
      end: '20270109T110000',
      loc: 'Giáo Xứ Thiên Ân, TP. Hồ Chí Minh'
    },
    reception: {
      file: 'tiec-cuoi-khanh-quynh.ics',
      title: 'Tiệc Cưới — Đình Khánh & Đan Quỳnh',
      start: '20270110T180000',
      end: '20270110T213000',
      loc: 'Pavillon Tân Sơn Nhất (Sảnh Grand Diamond - Tầng 4), 202 Hoàng Văn Thụ, P. Đức Nhuận, TP. HCM'
    }
  };

  document.querySelectorAll('[data-ics]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ev = map[btn.dataset.ics];
      if (!ev) return;
      const body = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'BEGIN:VEVENT',
        `UID:${Date.now()}@khanhquynh`,
        `DTSTART;TZID=Asia/Ho_Chi_Minh:${ev.start}`,
        `DTEND;TZID=Asia/Ho_Chi_Minh:${ev.end}`,
        `SUMMARY:${ev.title}`,
        `LOCATION:${ev.loc}`,
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([body], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = ev.file;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });
  });
})();

// 8. RSVP & Sổ lưu bút
(function initRsvp() {
  const KEY = 'rsvp_wishes_khanh_quynh_romantic_v1';
  const defaults = [
    {
      name: 'Gia đình Anh Minh',
      side: 'Nhà trai',
      count: '2',
      wish: 'Chúc Giuse Đình Khánh & Maria Đan Quỳnh trăm năm hạnh phúc, luôn ngập tràn hồng ân!'
    },
    {
      name: 'Nhóm bạn Đại học',
      side: 'Nhà gái',
      count: '3',
      wish: 'Chúc hai bạn có một ngày cưới thật trọn vẹn và ấm áp bên gia đình!'
    }
  ];

  const form = document.getElementById('rsvpForm');
  const list = document.getElementById('wishesList');
  const status = document.getElementById('rsvpStatus');

  let items = defaults;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(saved) && saved.length) items = saved;
  } catch {
    items = defaults;
  }

  function render() {
    list.innerHTML = '';
    items.forEach((it) => {
      const box = document.createElement('div');
      box.className = 'gb-item';

      const top = document.createElement('div');
      top.className = 'gb-item-top';
      const strong = document.createElement('strong');
      strong.textContent = it.name;
      const span = document.createElement('span');
      span.textContent = it.count === '0' ? 'Gửi lời chúc' : `${it.count} khách · ${it.side}`;
      top.append(strong, span);

      const p = document.createElement('p');
      p.textContent = it.wish || 'Chúc mừng hạnh phúc cô dâu & chú rể!';

      box.append(top, p);
      list.appendChild(box);
    });
  }

  render();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('rsvpName').value.trim();
    const side = document.getElementById('rsvpSide').value;
    const count = document.getElementById('rsvpCount').value;
    const wish = document.getElementById('rsvpWish').value.trim();
    if (!name) return;

    items.unshift({ name, side, count, wish });
    try {
      localStorage.setItem(KEY, JSON.stringify(items.slice(0, 30)));
    } catch {
      // Ignore storage errors
    }

    render();
    form.reset();
    status.textContent = 'Đã ghi nhận xác nhận & lời chúc của Quý Khách!';
    setTimeout(() => { status.textContent = ''; }, 5000);
  });
})();

// 9. Modal Mừng Cưới
(function initGiftModal() {
  const modal = document.getElementById('giftModal');
  const openBtn = document.getElementById('openGiftBtn');
  const closeBtn = document.getElementById('closeGiftBtn');
  const backdrop = document.getElementById('giftBackdrop');
  if (!modal || !openBtn) return;

  const close = () => { modal.hidden = true; };
  openBtn.addEventListener('click', () => { modal.hidden = false; });
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) close();
  });
})();
