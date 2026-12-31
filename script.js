'use strict';

// ============================================================================
// EDIT THESE 2 URLs ONCE YOU CREATE YOUR GITHUB RELEASE
// ============================================================================
const CHIPPU_CONFIG = {
  version: '1.0.0',
  windowsDownloadUrl:
    'https://github.com/abhilash007-gpu/chippu/releases/latest/download/chippu-Setup.exe',
  macDownloadUrl:
    'https://github.com/abhilash007-gpu/chippu/releases/latest/download/chippu.dmg',
  androidDownloadUrl:
    'https://github.com/abhilash007-gpu/chippu-android/releases/latest/download/chippu.apk',
  repoUrl: 'https://github.com/abhilash007-gpu/chippu',
};

(function () {
  const PIT_CX = 52;
  const PIT_CY = 52;
  const PIT_R = 48;

  const avatars = window.CHIPPU_AVATARS || [];
  const demoAvatarLayer = document.getElementById('demo-avatar-layer');
  const demoBuddyName = document.getElementById('demo-buddy-name');
  const demoWedge = document.getElementById('demo-wedge');
  const demoSetupView = document.getElementById('demo-view-setup');
  const demoTimerView = document.getElementById('demo-view-timer');
  const demoMinutes = document.getElementById('demo-minutes');
  const demoTask = document.getElementById('demo-task');
  const demoStart = document.getElementById('demo-start');
  const demoStop = document.getElementById('demo-stop');
  const demoRunningTask = document.getElementById('demo-running-task');
  const demoTime = document.getElementById('demo-time');
  const buddyGallery = document.getElementById('buddy-gallery');
  const qpAvocado = document.getElementById('qp-avocado');
  const setupNotice = document.getElementById('setup-notice');

  let activeBuddyId = 'octopus';
  let timerId = null;
  let totalSimSeconds = 0;
  let startedAtMs = 0;

  // Wire download & repo links from CHIPPU_CONFIG
  const isPlaceholder = CHIPPU_CONFIG.windowsDownloadUrl.includes('YOUR-USERNAME');

  document.querySelectorAll('.js-version-text').forEach((el) => {
    el.textContent = `v${CHIPPU_CONFIG.version}`;
  });

  document.querySelectorAll('.js-download-win').forEach((el) => {
    el.setAttribute('href', CHIPPU_CONFIG.windowsDownloadUrl);
    if (!isPlaceholder) {
      el.setAttribute('download', 'chippu-Setup.exe');
    } else {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        if (setupNotice) {
          setupNotice.hidden = false;
          setupNotice.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    }
  });

  document.querySelectorAll('.js-download-mac').forEach((el) => {
    el.setAttribute('href', CHIPPU_CONFIG.macDownloadUrl);
    el.setAttribute('download', 'chippu.dmg');
  });

  document.querySelectorAll('.js-download-android').forEach((el) => {
    el.setAttribute('href', CHIPPU_CONFIG.androidDownloadUrl);
    el.setAttribute('download', 'chippu.apk');
  });

  document.querySelectorAll('.js-repo-link').forEach((el) => {
    el.setAttribute('href', CHIPPU_CONFIG.repoUrl);
    if (!isPlaceholder) {
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    }
  });

  // Insert mini SVG avocado inside the quick-pick button
  if (qpAvocado && window.ChippuAvocado) {
    const mini = window.ChippuAvocado.createAvocadoSvg();
    mini.setAttribute('width', '28');
    mini.setAttribute('height', '28');
    qpAvocado.appendChild(mini);
  }

  function pad2(n) {
    return String(Math.floor(n)).padStart(2, '0');
  }

  function buildWedgePath(fraction) {
    const f = Math.max(0, Math.min(1, fraction));
    if (f <= 0) return '';
    if (f >= 0.9999) {
      return `M ${PIT_CX} ${PIT_CY - PIT_R} A ${PIT_R} ${PIT_R} 0 1 1 ${PIT_CX - 0.01} ${PIT_CY - PIT_R} Z`;
    }
    const ang = f * Math.PI * 2 - Math.PI / 2;
    const ex = PIT_CX + PIT_R * Math.cos(ang);
    const ey = PIT_CY + PIT_R * Math.sin(ang);
    const large = f > 0.5 ? 1 : 0;
    return `M ${PIT_CX} ${PIT_CY} L ${PIT_CX} ${PIT_CY - PIT_R} A ${PIT_R} ${PIT_R} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)} Z`;
  }

  function selectBuddy(id) {
    const found = avatars.find((a) => a.id === id) || avatars[0];
    if (!found) return;
    activeBuddyId = found.id;
    demoBuddyName.textContent = found.label;
    demoAvatarLayer.innerHTML = '';

    if (found.type === 'svg' && window.ChippuAvocado) {
      demoAvatarLayer.appendChild(window.ChippuAvocado.createAvocadoSvg());
    } else {
      const img = document.createElement('img');
      img.src = found.src;
      img.alt = found.label;
      img.draggable = false;
      demoAvatarLayer.appendChild(img);
    }

    document.querySelectorAll('.quick-pick').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.buddy === activeBuddyId);
    });
    document.querySelectorAll('.buddy-card').forEach((card) => {
      card.classList.toggle('active', card.dataset.buddy === activeBuddyId);
    });
  }

  function buildGallery() {
    buddyGallery.innerHTML = '';
    avatars.forEach((avatar) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'buddy-card';
      btn.dataset.buddy = avatar.id;

      if (avatar.type === 'svg' && window.ChippuAvocado) {
        const svg = window.ChippuAvocado.createAvocadoSvg();
        svg.setAttribute('width', '56');
        svg.setAttribute('height', '56');
        btn.appendChild(svg);
      } else {
        const img = document.createElement('img');
        img.src = avatar.src;
        img.alt = avatar.label;
        img.loading = 'lazy';
        btn.appendChild(img);
      }

      const label = document.createElement('span');
      label.textContent = avatar.label;
      btn.appendChild(label);

      btn.addEventListener('click', () => {
        selectBuddy(avatar.id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });

      buddyGallery.appendChild(btn);
    });
  }

  function stopDemo() {
    if (timerId !== null) {
      cancelAnimationFrame(timerId);
      timerId = null;
    }
    demoWedge.setAttribute('d', '');
    demoTimerView.classList.remove('active');
    demoSetupView.classList.add('active');
  }

  function tickDemo() {
    const elapsedRealMs = Date.now() - startedAtMs;
    // 60x speed demo so visitors can immediately see the clockwise tan wedge growing
    const elapsedSimSec = elapsedRealMs / 1000 * 60;
    const progress = Math.min(1, elapsedSimSec / totalSimSeconds);
    const remainingSec = Math.max(0, Math.ceil(totalSimSeconds - elapsedSimSec));

    demoWedge.setAttribute('d', buildWedgePath(progress));
    demoTime.textContent = `${pad2(remainingSec / 60)}:${pad2(remainingSec % 60)}`;

    if (progress >= 1) {
      timerId = null;
      setTimeout(stopDemo, 900);
      return;
    }
    timerId = requestAnimationFrame(tickDemo);
  }

  function startDemo() {
    const raw = parseInt(String(demoMinutes.value).replace(/\D+/g, ''), 10);
    const mins = Number.isFinite(raw) ? Math.min(180, Math.max(1, raw)) : 25;
    demoMinutes.value = String(mins);
    totalSimSeconds = mins * 60;
    startedAtMs = Date.now();

    const label = demoTask.value.trim().slice(0, 24);
    demoRunningTask.textContent = label ? label.toUpperCase() : 'FOCUS';
    demoSetupView.classList.remove('active');
    demoTimerView.classList.add('active');

    if (timerId !== null) cancelAnimationFrame(timerId);
    timerId = requestAnimationFrame(tickDemo);
  }

  demoStart.addEventListener('click', startDemo);
  demoStop.addEventListener('click', stopDemo);
  demoMinutes.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') startDemo();
  });
  demoTask.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') startDemo();
  });

  document.querySelectorAll('.quick-pick').forEach((btn) => {
    btn.addEventListener('click', () => selectBuddy(btn.dataset.buddy));
  });

  buildGallery();
  selectBuddy('octopus');
})();
