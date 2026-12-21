/* Publishing heatmap — data is emitted by templates/heatmap.html. */
(function () {
  'use strict';

  function fill(template, values) {
    var out = template || '';
    Object.keys(values).forEach(function (key) {
      out = out.split('{' + key + '}').join(String(values[key]));
    });
    return out;
  }

  function init() {
    var dataEl = document.getElementById('heatmapData');
    if (!dataEl) return;
    var grid = document.getElementById('heatmapGrid');
    var monthsEl = document.getElementById('heatmapMonths');
    if (!grid || !monthsEl) return;

    var pages;
    try { pages = JSON.parse(dataEl.getAttribute('data-pages') || '[]'); }
    catch (_) { pages = []; }

    var counts = {};
    pages.forEach(function (p) { counts[p.date] = (counts[p.date] || 0) + 1; });

    var year = parseInt(dataEl.getAttribute('data-year'), 10);
    if (isNaN(year)) year = new Date().getFullYear();
    var start = new Date(year, 0, 1);
    var end = new Date(year, 11, 31);

    var weeks = [];
    var curWeek = [];
    for (var d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      var dow = (d.getDay() + 6) % 7;
      if (dow >= 5) continue;
      var iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      curWeek.push({ date: iso, count: counts[iso] || 0, month: d.getMonth() });
      if (dow === 4) {
        weeks.push(curWeek);
        curWeek = [];
      }
    }
    if (curWeek.length) weeks.push(curWeek);

    var weekdays = (dataEl.getAttribute('data-weekdays') || 'Mon,Tue,Wed,Thu,Fri').split(',');
    var weekdayEl = document.getElementById('heatmapWeekdays');
    if (weekdayEl) {
      weekdayEl.innerHTML = '';
      weekdays.forEach(function (label) {
        var span = document.createElement('span');
        span.textContent = label;
        weekdayEl.appendChild(span);
      });
    }

    var monthNames = (dataEl.getAttribute('data-months') || 'Jan,Feb,Mar,Apr,May,Jun,Jul,Aug,Sep,Oct,Nov,Dec').split(',');
    var dayTemplate = dataEl.getAttribute('data-day') || '{date}: {count}';
    var statsTemplate = dataEl.getAttribute('data-stats') || '{total} posts · busiest day: {max}';

    monthsEl.innerHTML = '';
    var lastMonth = -1;
    weeks.forEach(function (week) {
      var curMonth = week[0] ? week[0].month : (week[week.length - 1] && week[week.length - 1].month);
      var label = document.createElement('span');
      if (curMonth !== undefined && curMonth !== lastMonth) {
        label.textContent = monthNames[curMonth] || '';
        lastMonth = curMonth;
      }
      monthsEl.appendChild(label);
    });

    grid.innerHTML = '';
    weeks.forEach(function (week) {
      for (var i = 0; i < 5; i++) {
        var day = week[i];
        var cell = document.createElement('div');
        cell.className = 'heatmap__cell';
        if (day) {
          var level = day.count >= 4 ? 4 : day.count >= 3 ? 3 : day.count >= 2 ? 2 : day.count >= 1 ? 1 : 0;
          if (level) cell.setAttribute('data-level', level);
          var label = fill(dayTemplate, { date: day.date, count: day.count });
          cell.title = label;
          if (day.count) cell.setAttribute('aria-label', label);
        } else {
          cell.style.visibility = 'hidden';
          cell.style.border = 'none';
          cell.style.background = 'transparent';
        }
        grid.appendChild(cell);
      }
    });

    function fit() {
      var heatmap = document.getElementById('heatmap');
      var inner = heatmap && heatmap.querySelector('.heatmap__inner');
      if (!heatmap || !inner || !weeks.length) return;
      var gap = 3;
      var available = inner.clientWidth - 26;
      var cell = 12;
      if (weeks.length * 12 + (weeks.length - 1) * gap > available) {
        cell = Math.floor((available - (weeks.length - 1) * gap) / weeks.length);
        if (cell < 8) {
          gap = 2;
          cell = Math.floor((available - (weeks.length - 1) * gap) / weeks.length);
          grid.style.gap = '2px';
          monthsEl.style.gap = '2px';
        } else {
          grid.style.gap = '';
          monthsEl.style.gap = '';
        }
        cell = Math.max(3, Math.min(12, cell));
      } else {
        grid.style.gap = '';
        monthsEl.style.gap = '';
      }
      heatmap.style.setProperty('--cell', cell + 'px');
    }

    fit();
    window.addEventListener('resize', fit);

    var total = pages.length;
    var max = 0;
    Object.keys(counts).forEach(function (key) { if (counts[key] > max) max = counts[key]; });
    var stats = document.getElementById('heatmapStats');
    if (stats) stats.textContent = fill(statsTemplate, { total: total, max: max });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
