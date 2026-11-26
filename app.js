(() => {
  'use strict';

  const CITY_CATALOG = [
    { city: 'Londra', country: 'Birleşik Krallık', code: 'UK', timeZone: 'Europe/London' },
    { city: 'New York', country: 'ABD', code: 'US', timeZone: 'America/New_York' },
    { city: 'Los Angeles', country: 'ABD', code: 'US', timeZone: 'America/Los_Angeles' },
    { city: 'Toronto', country: 'Kanada', code: 'CA', timeZone: 'America/Toronto' },
    { city: 'São Paulo', country: 'Brezilya', code: 'BR', timeZone: 'America/Sao_Paulo' },
    { city: 'Reykjavik', country: 'İzlanda', code: 'IS', timeZone: 'Atlantic/Reykjavik' },
    { city: 'Paris', country: 'Fransa', code: 'FR', timeZone: 'Europe/Paris' },
    { city: 'Dubai', country: 'Birleşik Arap Emirlikleri', code: 'AE', timeZone: 'Asia/Dubai' },
    { city: 'İstanbul', country: 'Türkiye', code: 'TR', timeZone: 'Europe/Istanbul' },
    { city: 'Tokyo', country: 'Japonya', code: 'JP', timeZone: 'Asia/Tokyo' },
    { city: 'Seul', country: 'Güney Kore', code: 'KR', timeZone: 'Asia/Seoul' },
    { city: 'Singapur', country: 'Singapur', code: 'SG', timeZone: 'Asia/Singapore' },
    { city: 'Mumbai', country: 'Hindistan', code: 'IN', timeZone: 'Asia/Kolkata' },
    { city: 'Sydney', country: 'Avustralya', code: 'AU', timeZone: 'Australia/Sydney' },
    { city: 'Auckland', country: 'Yeni Zelanda', code: 'NZ', timeZone: 'Pacific/Auckland' }
  ];
  const DEFAULT_CITIES = ['Europe/London', 'America/New_York', 'Asia/Tokyo', 'Asia/Dubai'];
  const STORAGE_KEY = 'tda-clock-settings-v1';
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

  function safeReadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return saved && typeof saved === 'object' ? saved : {};
    } catch {
      return {};
    }
  }

  const savedSettings = safeReadSettings();
  const localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Istanbul';
  let use24Hour = savedSettings.use24Hour !== false;
  let showSeconds = savedSettings.showSeconds !== false;
  let theme = savedSettings.theme === 'dark' ? 'dark' : 'light';
  let cities = Array.isArray(savedSettings.cities)
    ? savedSettings.cities.map((zone) => CITY_CATALOG.find((city) => city.timeZone === zone)).filter(Boolean)
    : DEFAULT_CITIES.map((zone) => CITY_CATALOG.find((city) => city.timeZone === zone)).filter(Boolean);
  let toastTimeout;

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ use24Hour, showSeconds, theme, cities: cities.map((city) => city.timeZone) }));
    } catch {
      // The clock remains usable when browser storage is unavailable.
    }
  }

  function zoneLabel(zone) {
    return zone.replaceAll('_', ' ');
  }

  function formatParts(date, timeZone, includeSeconds = true) {
    const options = { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: use24Hour ? 'h23' : 'h12' };
    if (includeSeconds) options.second = '2-digit';
    const parts = new Intl.DateTimeFormat('tr-TR', options).formatToParts(date);
    return Object.fromEntries(parts.filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]));
  }

  function two(value) { return String(value).padStart(2, '0'); }

  function updateHomeClock(now = new Date()) {
    const parts = formatParts(now, localTimeZone, true);
    $('#timeMain').textContent = `${parts.hour}:${parts.minute}`;
    $('#timeSeconds').textContent = `:${parts.second}`;
    $('#timeSeconds').classList.toggle('is-hidden', !showSeconds);
    $('#timePeriod').textContent = use24Hour ? '' : (parts.dayPeriod || '');
    $('#dateLine').textContent = new Intl.DateTimeFormat('tr-TR', {
      timeZone: localTimeZone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    }).format(now);
    $('#todayDate').textContent = new Intl.DateTimeFormat('tr-TR', {
      timeZone: localTimeZone, weekday: 'long', day: 'numeric', month: 'long'
    }).format(now);
    $('#headerZone').textContent = `Yerel · ${zoneLabel(localTimeZone)}`;
    $('#zoneBadge').textContent = zoneLabel(localTimeZone);
    $('.digital-clock').setAttribute('aria-label', `Yerel saat ${parts.hour}:${parts.minute}:${parts.second}`);

    const hour = Number(parts.hour) % 12;
    const minute = Number(parts.minute);
    const second = Number(parts.second);
    $('#hourHand').setAttribute('transform', `rotate(${(hour + minute / 60 + second / 3600) * 30} 120 120)`);
    $('#minuteHand').setAttribute('transform', `rotate(${(minute + second / 60) * 6} 120 120)`);
    $('#secondHand').setAttribute('transform', `rotate(${second * 6} 120 120)`);
  }

  function formatCityTime(date, timeZone) {
    const options = { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: use24Hour ? 'h23' : 'h12' };
    const parts = new Intl.DateTimeFormat('tr-TR', options).formatToParts(date);
    const values = Object.fromEntries(parts.filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]));
    return { time: `${values.hour}:${values.minute}`, period: use24Hour ? '' : ` ${values.dayPeriod || ''}` };
  }

  function offsetMinutes(timeZone, date) {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(date);
    const values = Object.fromEntries(parts.filter((part) => part.type !== 'literal').map((part) => [part.type, Number(part.value)]));
    return Math.round((Date.UTC(values.year, values.month - 1, values.day, values.hour, values.minute) - date.getTime()) / 60000);
  }

  function relativeOffset(timeZone, now) {
    const difference = offsetMinutes(timeZone, now) - offsetMinutes(localTimeZone, now);
    if (difference === 0) return 'yerel saatle aynı';
    const absolute = Math.abs(difference);
    const hours = Math.floor(absolute / 60);
    const minutes = absolute % 60;
    const amount = `${hours ? `${hours} sa` : ''}${hours && minutes ? ' ' : ''}${minutes ? `${minutes} dk` : ''}`;
    return `${difference > 0 ? '+' : '−'}${amount}`;
  }

  function renderCities(now = new Date()) {
    const list = $('#cityList');
    list.replaceChildren();
    cities.forEach((city) => {
      const formatted = formatCityTime(now, city.timeZone);
      const row = document.createElement('article');
      row.className = 'city-row';
      row.innerHTML = `
        <div class="city-info">
          <span class="city-mark" aria-hidden="true">${city.code}</span>
          <div class="city-copy"><div class="city-name">${city.city}</div><div class="city-country">${city.country}</div></div>
        </div>
        <div class="city-time-block">
          <div><div class="city-time">${formatted.time}<small>${formatted.period}</small></div><div class="city-meta">${relativeOffset(city.timeZone, now)}</div></div>
          <button class="remove-city" type="button" aria-label="${city.city} saatini kaldır" title="Kaldır">×</button>
        </div>`;
      row.querySelector('.remove-city').addEventListener('click', () => {
        cities = cities.filter((item) => item.timeZone !== city.timeZone);
        saveSettings();
        renderCities();
      });
      list.appendChild(row);
    });
    $('#cityCount').textContent = `${cities.length} ${cities.length === 1 ? 'şehir' : 'şehir'}`;
    updateCityOptions();
  }

  function updateCityOptions() {
    const select = $('#citySelect');
    const previous = select.value;
    select.replaceChildren();
    const prompt = document.createElement('option');
    prompt.value = '';
    prompt.textContent = 'Şehir seç…';
    select.appendChild(prompt);
    CITY_CATALOG.filter((city) => !cities.some((item) => item.timeZone === city.timeZone)).forEach((city) => {
      const option = document.createElement('option');
      option.value = city.timeZone;
      option.textContent = `${city.city} · ${city.country}`;
      select.appendChild(option);
    });
    if (Array.from(select.options).some((option) => option.value === previous)) select.value = previous;
    $('#addCityForm').querySelector('button').disabled = select.options.length <= 1;
  }

  function buildAnalogTicks() {
    const group = $('#clockTicks');
    for (let i = 0; i < 60; i += 1) {
      const angle = (i * 6 - 90) * Math.PI / 180;
      const major = i % 5 === 0;
      const outer = 102;
      const inner = major ? 94 : 98;
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', String(120 + Math.cos(angle) * inner));
      line.setAttribute('y1', String(120 + Math.sin(angle) * inner));
      line.setAttribute('x2', String(120 + Math.cos(angle) * outer));
      line.setAttribute('y2', String(120 + Math.sin(angle) * outer));
      if (major) line.setAttribute('class', 'hour-tick');
      group.appendChild(line);
    }
    for (let n = 1; n <= 12; n += 1) {
      const angle = (n * 30 - 90) * Math.PI / 180;
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', String(120 + Math.cos(angle) * 77));
      text.setAttribute('y', String(120 + Math.sin(angle) * 77));
      text.textContent = String(n);
      group.appendChild(text);
    }
  }

  function showToast(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => toast.classList.remove('is-visible'), 2200);
  }

  function applySettings() {
    document.body.dataset.theme = theme;
    $('#themeToggle').setAttribute('aria-pressed', String(theme === 'dark'));
    $('#themeToggle').setAttribute('aria-label', theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç');
    $('#format24').classList.toggle('is-active', use24Hour);
    $('#format12').classList.toggle('is-active', !use24Hour);
    $('#format24').setAttribute('aria-pressed', String(use24Hour));
    $('#format12').setAttribute('aria-pressed', String(!use24Hour));
    $('#secondsToggle').setAttribute('aria-pressed', String(showSeconds));
    updateHomeClock();
    renderCities();
  }

  $('#themeToggle').addEventListener('click', () => {
    theme = theme === 'light' ? 'dark' : 'light';
    saveSettings();
    applySettings();
  });
  $('#format24').addEventListener('click', () => {
    use24Hour = true;
    saveSettings();
    applySettings();
  });
  $('#format12').addEventListener('click', () => {
    use24Hour = false;
    saveSettings();
    applySettings();
  });
  $('#secondsToggle').addEventListener('click', () => {
    showSeconds = !showSeconds;
    saveSettings();
    applySettings();
  });
  $('#addCityForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const city = CITY_CATALOG.find((item) => item.timeZone === $('#citySelect').value);
    if (!city) return;
    if (cities.some((item) => item.timeZone === city.timeZone)) {
      showToast('Bu şehir zaten listende.');
      return;
    }
    cities.push(city);
    saveSettings();
    renderCities();
    showToast(`${city.city} dünya saatlerine eklendi.`);
  });

  // Stopwatch
  let stopwatchRunning = false;
  let stopwatchElapsed = 0;
  let stopwatchStartedAt = 0;
  let stopwatchInterval = null;
  let lapNumber = 0;

  function formatStopwatch(milliseconds) {
    const centiseconds = Math.floor(milliseconds / 10) % 100;
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${two(hours)}:${two(minutes)}:${two(seconds)}<span class="time-fraction">.${two(centiseconds)}</span>`;
  }

  function drawStopwatch() {
    const elapsed = stopwatchElapsed + (stopwatchRunning ? performance.now() - stopwatchStartedAt : 0);
    $('#stopwatchTime').innerHTML = formatStopwatch(elapsed);
  }

  function stopwatchTick() { drawStopwatch(); }
  $('#stopwatchStart').addEventListener('click', () => {
    if (stopwatchRunning) {
      stopwatchElapsed += performance.now() - stopwatchStartedAt;
      stopwatchRunning = false;
      window.clearInterval(stopwatchInterval);
      $('#stopwatchStart').textContent = 'Devam et';
      $('#stopwatchStatus').textContent = 'Duraklatıldı. İstediğinde devam et.';
      $('#lapButton').disabled = true;
    } else {
      stopwatchStartedAt = performance.now();
      stopwatchRunning = true;
      stopwatchInterval = window.setInterval(stopwatchTick, 40);
      $('#stopwatchStart').textContent = 'Duraklat';
      $('#stopwatchStatus').textContent = 'Süre ölçülüyor.';
      $('#lapButton').disabled = false;
    }
    drawStopwatch();
  });
  $('#stopwatchReset').addEventListener('click', () => {
    stopwatchRunning = false;
    stopwatchElapsed = 0;
    window.clearInterval(stopwatchInterval);
    lapNumber = 0;
    $('#lapList').replaceChildren();
    $('#stopwatchStart').textContent = 'Başlat';
    $('#stopwatchStatus').textContent = 'Hazır olduğunda başlat.';
    $('#lapButton').disabled = true;
    drawStopwatch();
  });
  $('#lapButton').addEventListener('click', () => {
    if (!stopwatchRunning) return;
    lapNumber += 1;
    const elapsed = stopwatchElapsed + (performance.now() - stopwatchStartedAt);
    const item = document.createElement('li');
    item.innerHTML = `<span>Tur ${String(lapNumber).padStart(2, '0')}</span><strong>${formatStopwatch(elapsed).replace(/<[^>]*>/g, '')}</strong>`;
    $('#lapList').prepend(item);
  });

  // Countdown timer
  let timerRunning = false;
  let timerInterval = null;
  let timerEndAt = 0;
  let timerRemaining = 25 * 60;
  let timerTotal = 25 * 60;
  const ringCircumference = 2 * Math.PI * 50;

  function readTimerInputs() {
    const minutes = Math.max(0, Math.min(999, Number.parseInt($('#timerMinutes').value, 10) || 0));
    const seconds = Math.max(0, Math.min(59, Number.parseInt($('#timerSeconds').value, 10) || 0));
    $('#timerMinutes').value = String(minutes);
    $('#timerSeconds').value = two(seconds);
    return minutes * 60 + seconds;
  }

  function drawTimer() {
    const secondsLeft = Math.max(0, Math.ceil(timerRemaining));
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    const display = `${two(minutes)}:${two(seconds)}`;
    $('#timerRingTime').textContent = display;
    const fraction = timerTotal > 0 ? Math.max(0, Math.min(1, timerRemaining / timerTotal)) : 0;
    $('#timerProgress').style.strokeDasharray = String(ringCircumference);
    $('#timerProgress').style.strokeDashoffset = String(ringCircumference * (1 - fraction));
    $('#timerRingTime').setAttribute('aria-label', `${minutes} dakika ${seconds} saniye kaldı`);
  }

  function finishTimer() {
    timerRunning = false;
    timerRemaining = 0;
    window.clearInterval(timerInterval);
    drawTimer();
    $('#timerStart').textContent = 'Tekrar başlat';
    $('#timerStatus').textContent = 'Süre doldu. Güzel iş!';
    showToast('Zamanlayıcı tamamlandı.');
  }

  function timerTick() {
    timerRemaining = Math.max(0, (timerEndAt - Date.now()) / 1000);
    if (timerRemaining <= 0) finishTimer();
    else drawTimer();
  }

  $('#timerStart').addEventListener('click', () => {
    if (timerRunning) {
      timerTick();
      if (!timerRunning) return;
      timerRunning = false;
      window.clearInterval(timerInterval);
      $('#timerStart').textContent = 'Devam et';
      $('#timerStatus').textContent = 'Duraklatıldı. İstediğinde devam et.';
      return;
    }
    if (timerRemaining <= 0 || timerRemaining === timerTotal) {
      const requested = readTimerInputs();
      if (requested <= 0) {
        showToast('Başlamak için sıfırdan büyük bir süre gir.');
        return;
      }
      timerRemaining = requested;
      timerTotal = requested;
    }
    timerEndAt = Date.now() + timerRemaining * 1000;
    timerRunning = true;
    timerInterval = window.setInterval(timerTick, 250);
    $('#timerStart').textContent = 'Duraklat';
    $('#timerStatus').textContent = 'Geri sayım devam ediyor.';
    drawTimer();
  });

  function resetTimer() {
    timerRunning = false;
    window.clearInterval(timerInterval);
    timerRemaining = readTimerInputs();
    timerTotal = timerRemaining;
    $('#timerStart').textContent = 'Başlat';
    $('#timerStatus').textContent = 'İstersen hazır sürelerden birini seç.';
    drawTimer();
  }
  $('#timerReset').addEventListener('click', resetTimer);
  $$('.presets button').forEach((button) => button.addEventListener('click', () => {
    if (timerRunning) {
      timerRunning = false;
      window.clearInterval(timerInterval);
    }
    $('#timerMinutes').value = button.dataset.minutes;
    $('#timerSeconds').value = '00';
    resetTimer();
  }));
  $$('#timerMinutes, #timerSeconds').forEach((input) => input.addEventListener('change', () => {
    if (timerRunning) return;
    timerRemaining = readTimerInputs();
    timerTotal = timerRemaining;
    $('#timerStart').textContent = 'Başlat';
    drawTimer();
  }));

  // Tool tabs
  const toolTabs = [$('#stopwatchTab'), $('#timerTab')];
  const toolPanels = [$('#stopwatchPanel'), $('#timerPanel')];
  toolTabs.forEach((tab, index) => tab.addEventListener('click', () => {
    toolTabs.forEach((item, itemIndex) => {
      const active = itemIndex === index;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
      toolPanels[itemIndex].hidden = !active;
    });
  }));

  buildAnalogTicks();
  applySettings();
  drawStopwatch();
  drawTimer();
  window.setInterval(() => {
    const now = new Date();
    updateHomeClock(now);
    renderCities(now);
  }, 1000);
})();
