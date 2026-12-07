(() => {
  "use strict";

  const d = window.DASHBOARD_DATA;

  if (!d) {
    document.body.innerHTML = '<div class="empty-warning"><strong>Daten konnten nicht geladen werden.</strong><br>Bitte prüfen, ob die Datei <code>dashboard-daten.js</code> im gleichen Ordner wie <code>index.html</code> liegt.</div>';
    return;
  }

  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const signed = (n) => (n > 0 ? `+${n}` : String(n));
  const gd = d.summary.goalsFor - d.summary.goalsAgainst;
  const trendClass = d.summary.trend > 0 ? "up" : d.summary.trend < 0 ? "down" : "flat";
  const trendIcon = d.summary.trend > 0 ? "▲" : d.summary.trend < 0 ? "▼" : "●";

  document.title = `${d.team} · Wochen-Dashboard`;
  $("brand-logo").src = d.teamLogo;
  $("hero-logo").src = "assets/hsvweiblichdamenB.png";
  $("team-name").textContent = d.team;
  $("season").textContent = `Saison ${d.season}`;
  $("league").textContent = d.league;
  $("updated").textContent = `Stand ${d.updatedAt}`;
  $("source-link").href = d.sourceUrl;
  $("footer-source").href = d.sourceUrl;

  $("kpis").innerHTML = [
    ["Tabellenplatz", d.summary.position, `<span class="trend ${trendClass}">${trendIcon} ${esc(d.summary.trendLabel)}</span>`],
    ["Bilanz", `${d.summary.wins}–${d.summary.losses}–${d.summary.draws}`, "Siege · Niederlagen · Unentschieden"],
    ["Punkte", d.summary.points, `${d.summary.played} Spiele`],
    ["Tore", `${d.summary.goalsFor}:${d.summary.goalsAgainst}`, `${signed(gd)} Tordifferenz`],
    ["Nächstes Spiel", d.upcoming[0]?.date || "–", d.upcoming[0] ? `${esc(d.upcoming[0].time)} · ${esc(d.upcoming[0].venue)}` : "Noch kein Termin"]
  ].map((x) => `<div class="kpi"><span class="label">${x[0]}</span><strong>${x[1]}</strong><span class="sub">${x[2]}</span></div>`).join("");

  const mission = d.place2Analysis || {
    title: "Mission Platz 2",
    summary: "Platz 2 ist realistisch. Entscheidend sind ein erfolgreicher Abschluss der Hinrunde und eine starke Rückrunde.",
    target: "Zielmarke: 36:8 Punkte",
    roundTarget: "Rückrunde: 10 Siege, maximal 1 Niederlage",
    decemberTarget: "Siebengebirge, Leverkusen und Korschenbroich: 6:0 Punkte",
    defenseTarget: "Möglichst unter 22 Gegentore pro Spiel",
    keyMatch: { opponent: "TV Korschenbroich wB1", date: "19.12.2026", firstLeg: "19:24", target: "Sieg, idealerweise +6 Tore" },
    keys: [
      "Siebengebirge schlagen und mit 16:6 Punkten in die Rückrunde starten.",
      "Zum Rückrundenstart gegen Leverkusen keine Punkte liegen lassen.",
      "Korschenbroich am 19.12. zu Hause schlagen, idealerweise mit mindestens 6 Toren.",
      "Gegen Rhede und Issum zusammen mindestens 3 von 4 Punkten holen.",
      "Refrath nach Punkten hinter uns halten und das Rückspiel gewinnen.",
      "Auswärts stabiler werden und möglichst unter 22 Gegentoren bleiben."
    ]
  };

  if ($("mission-title")) {
    $("mission-title").textContent = `🎯 ${mission.title}`;
    $("mission-summary").textContent = mission.summary;
    $("mission-target").textContent = mission.target;
    $("mission-round-target").textContent = mission.roundTarget;
    $("mission-december").textContent = mission.decemberTarget;
    $("mission-defense").textContent = mission.defenseTarget;

    if (mission.keyMatch) {
      $("mission-key-opponent").textContent = mission.keyMatch.opponent;
      $("mission-key-date").textContent = mission.keyMatch.date;
      $("mission-first-leg").textContent = mission.keyMatch.firstLeg;
      $("mission-key-target").textContent = mission.keyMatch.target;
    }

    if ($("mission-steps") && Array.isArray(mission.keys)) {
      $("mission-steps").innerHTML = mission.keys.map((step, index) => `
        <div class="mission-step">
          <span class="mission-step-number">${index + 1}</span>
          <span>${esc(step)}</span>
        </div>`).join("");
    }
  }

  const next = d.upcoming[0];
  if (next) {
    $("next-game").innerHTML = `
      <div class="side"><span class="eyebrow">Nächste Aufgabe</span><h3>${esc(next.date)} · ${esc(next.time)} Uhr</h3><div>${esc(next.venue)}</div></div>
      <div class="vs"><strong>VS</strong>${esc(d.league)}</div>
      <div class="side"><img src="${esc(next.logo)}" alt="Logo ${esc(next.opponent)}"><h3>${esc(next.opponent)}</h3></div>`;
  }

  $("fixtures").innerHTML = d.upcoming.map((g, i) => {
    const fixtureLink = g.scoutingUrl || g.link;
    const open = fixtureLink
      ? `<a class="fixture fixture-link ${g.featured ? `featured-${esc(g.featured)}` : ""}" href="${esc(fixtureLink)}" target="_blank" rel="noopener noreferrer" aria-label="Spiel gegen ${esc(g.opponent)} – Scouting in neuem Tab öffnen">`
      : `<article class="fixture ${g.featured ? `featured-${esc(g.featured)}` : ""}" aria-label="Spiel gegen ${esc(g.opponent)}">`;
    const close = fixtureLink ? "</a>" : "</article>";
    return `${open}
      <div><span class="date">${esc(g.date)}</span><br><span class="time">${esc(g.time)} Uhr</span></div>
      <img src="${esc(g.logo)}" alt="Logo ${esc(g.opponent)}">
      <div class="opponent">${esc(g.opponent)}</div>
      <span class="venue">${esc(g.venue)}</span>
      <span class="badge">${esc(g.badge || (i === 0 ? "Nächste Aufgabe" : "Termin"))}</span>
      ${close}`;
  }).join("");

  const md = d.nextMatchday;
  if (md?.games) {
    $("matchday-label").textContent = md.label;
    $("matchday-games").innerHTML = md.games.map((g) => {
      const matchLink = g.scoutingUrl || g.link;
      const open = matchLink
        ? `<a class="matchday-game matchday-game-link ${g.ourGame ? "our-match" : ""}" href="${esc(matchLink)}" target="_blank" rel="noopener noreferrer" aria-label="Scouting zum Spiel ${esc(g.home)} gegen ${esc(g.away)} öffnen">`
        : `<article class="matchday-game ${g.ourGame ? "our-match" : ""}">`;
      const close = matchLink ? "</a>" : "</article>";
      return `${open}
        <div class="matchday-date">${esc(g.date)}</div>
        <div class="matchup">
          <strong class="match-team home-team">${g.homeLogo ? `<img src="${esc(g.homeLogo)}" alt="">` : ""}<span>${esc(g.home)}</span></strong>
          <span class="matchday-time">${esc(g.time)}<small>UHR</small></span>
          <strong class="match-team away-team">${g.awayLogo ? `<img src="${esc(g.awayLogo)}" alt="">` : ""}<span>${esc(g.away)}</span></strong>
        </div>
        ${g.ourGame ? '<span class="our-badge">SSG/HSV</span>' : ""}
      ${close}`;
    }).join("");
  }

  $("round-date").textContent = d.secondRoundStart;
  const last = d.results[d.results.length - 1];
  const lastWin = last && last.scoreFor > last.scoreAgainst;
  $("last-result").innerHTML = last ? `
    <span class="eyebrow">Letztes Spiel · ${esc(last.date)}</span>
    <h2>SSG/HSV – ${esc(last.opponent)}</h2>
    <div class="scoreline"><span class="team-score">${last.scoreFor}</span><span class="colon">:</span><span class="team-score">${last.scoreAgainst}</span></div>
    <div class="outcome">${lastWin ? "Sieg" : last.scoreFor === last.scoreAgainst ? "Unentschieden" : "Niederlage"} · Halbzeit ${esc(last.halftime || "–")} · ${esc(last.venue)}</div>
    <div class="focus"><strong>Spielerinnen-Fokus</strong><br>${esc(d.focus)}</div>` : "<p>Noch keine Ergebnisse eingetragen.</p>";

  const diffs = d.results.map((r) => r.scoreFor - r.scoreAgainst);
  const max = Math.max(1, ...diffs.map(Math.abs));
  $("diff-chart").innerHTML = d.results.map((r, i) => {
    const diff = diffs[i];
    const h = Math.max(5, Math.round(Math.abs(diff) / max * 88));
    const opp = r.opponent.split(/\s+/).slice(0, 2).join(" ");
    return `<div class="chart-item" title="${esc(r.date)}: ${esc(r.opponent)} ${signed(diff)}">
      <div class="chart-positive">${diff >= 0 ? `<div class="bar" style="height:${h}%"></div><span class="bar-value" style="--h:${h}%">${signed(diff)}</span>` : ""}</div>
      <div class="chart-negative">${diff < 0 ? `<div class="bar" style="height:${h}%"></div><span class="bar-value" style="--h:${h}%">${signed(diff)}</span>` : ""}</div>
      <div class="chart-label"><strong>${esc(r.date.slice(0, 5))}</strong>${esc(opp)}</div>
    </div>`;
  }).join("");

  $("results-list").innerHTML = d.results.slice().reverse().map((r) => {
    const win = r.scoreFor > r.scoreAgainst;
    const draw = r.scoreFor === r.scoreAgainst;
    return `<div class="result-row">
      <div class="date">${esc(r.date)}</div>
      <div class="match">${esc(r.opponent)} <span class="where">· ${esc(r.venue)}</span></div>
      <div class="score">${r.scoreFor}:${r.scoreAgainst}</div>
      <div class="half">HZ ${esc(r.halftime || "–")}</div>
      <div class="result-chip ${win ? "win" : draw ? "" : "loss"}">${win ? "S" : draw ? "U" : "N"}</div>
    </div>`;
  }).join("");

  $("standings-body").innerHTML = d.standings.map((row) => {
    const ours = row.team.toLowerCase() === d.team.toLowerCase();
    return `<tr class="${ours ? "ours" : ""}">
      <td class="pos">${row.pos}</td><td class="team-col">${esc(row.team)}${ours ? " · UNSER TEAM" : ""}</td>
      <td>${row.played}</td><td><strong>${esc(row.points)}</strong></td><td>${esc(row.goals)}</td><td>${signed(row.diff)}</td>
      <td>${row.wins}</td><td>${row.draws}</td><td>${row.losses}</td>
      <td><div class="form">${row.form.map((f) => `<i class="${esc(f)}">${esc(f)}</i>`).join("")}</div></td>
    </tr>`;
  }).join("");

  $("table-summary").innerHTML = `<span><strong>${esc(d.team)}</strong> · Platz ${d.summary.position}</span><span>${d.summary.played} Spiele · ${d.summary.points} Punkte · ${d.summary.goalsFor}:${d.summary.goalsAgainst} Tore · ${signed(gd)}</span><span class="legend">S = Sieg · U = Unentschieden · N = Niederlage</span>`;

  const printButton = $("print-button");
  if (printButton) {
    printButton.addEventListener("click", (event) => {
      event.preventDefault();
      window.print();
    });
  }
})();
