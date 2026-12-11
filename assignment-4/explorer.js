(function() {
"use strict";

const get = id => document.getElementById(id);
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const trips = PASSENGER_DATA.trips.map(trip => ({
  ...trip,
  stations: new Map(trip.stops.map(stop => [stop.station, stop]))
}));
const services = [];
for (const trip of trips) {
  let service = services.find(s => s.train === trip.train && s.direction === trip.direction);
  if (!service) {
    service = {train: trip.train, direction: trip.direction, type: trip.service, departure: trip.departure, trips: []};
    services.push(service);
  }
  service.trips.push(trip);
}
services.sort((a, b) => a.type.localeCompare(b.type) || a.train.localeCompare(b.train));
for (const service of services) {
  service.weekdays = weekdays.filter(day => service.trips.some(trip => trip.weekday === day));
}

const initialService = services.find(s => s.direction === "Inbound" && s.train === "640") || services[0];
const maxLoad = Math.max(10, Math.ceil(Math.max(...trips.map(trip => trip.peak)) / 10) * 10);
const maxServiceMetric = Math.max(maxLoad, Math.ceil(Math.max(...trips.map(trip => trip.boardings)) / 10) * 10);
const defaultSelection = {service: initialService, weekday: "", tripId: "", stopA: "Palatine", stopB: "Jefferson Park", showLines: false};
const selection = {...defaultSelection};
let view;
let chartWidth;

const shortDate = new Intl.DateTimeFormat("en-US", {month: "short", day: "numeric", timeZone: "UTC"});
const fullDate = new Intl.DateTimeFormat("en-US", {month: "short", day: "numeric", year: "numeric", timeZone: "UTC"});
const dateOf = value => new Date(value + "T00:00:00Z");
const dateLabel = trip => shortDate.format(dateOf(trip.date));
const tripLabel = trip => `${trip.weekday.slice(0, 3)}, ${dateLabel(trip)}`;
const signed = value => value > 0 ? `+${value}` : String(value).replace("-", "−");

function timeLabel(time) {
  const [hour, minute] = time.split(":");
  return `${Number(hour) % 12 || 12}:${minute} ${Number(hour) < 12 ? "AM" : "PM"}`;
}

function quantile(values, probability) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const position = (sorted.length - 1) * probability;
  const low = sorted[Math.floor(position)], high = sorted[Math.ceil(position)];
  return low + (high - low) * (position % 1);
}

const median = values => quantile(values, .5);

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function action(className, text, id, pressed) {
  const button = element("button", className, text);
  button.type = "button";
  button.id = id;
  button.setAttribute("aria-pressed", pressed);
  return button;
}

function options(id, entries, value) {
  const select = get(id);
  select.replaceChildren(...entries.map(([key, label]) => new Option(label, key)));
  select.value = value;
}

function summarize() {
  const {service, weekday, tripId} = selection;
  const cohort = service.trips.filter(trip => !weekday || trip.weekday === weekday);
  const selectedTrip = cohort.find(trip => trip.id === tripId);
  const order = service.direction === "Inbound" ? PASSENGER_DATA.inboundOrder : [...PASSENGER_DATA.inboundOrder].reverse();
  const stations = [];
  for (const name of order) {
    const records = cohort.map(trip => trip.stations.get(name)).filter(Boolean);
    if (!records.length) continue;
    const loads = records.map(stop => stop.load);
    stations.push({
      name, count: records.length,
      median: median(loads), q1: quantile(loads, .25), q3: quantile(loads, .75),
      boardings: median(records.map(stop => stop.boardings)),
      exits: median(records.map(stop => stop.exits)),
      reference: median(service.trips.map(trip => trip.stations.get(name)?.load)),
      tripStop: selectedTrip?.stations.get(name)
    });
  }
  const names = stations.map(station => station.name);
  if (!names.includes(selection.stopA)) selection.stopA = names.includes("Palatine") ? "Palatine" : names[0];
  if (!names.includes(selection.stopB)) selection.stopB = names.includes("Jefferson Park") ? "Jefferson Park" : names.at(-1);
  return {cohort, selectedTrip, stations, names};
}

function renderControls() {
  const {service, weekday, tripId} = selection;
  for (const button of get("direction").querySelectorAll("button")) {
    button.setAttribute("aria-pressed", button.dataset.direction === service.direction);
  }
  const matching = services.filter(s => s.direction === service.direction);
  options("train", matching.map(s => [s.train, `${s.train} · ${s.type}`]), service.train);
  options("weekday", [["", "All weekdays"], ...service.weekdays.map(day => [day, day])], weekday);
  options("trip", [["", "No trip highlighted"], ...view.cohort.map(trip => [trip.id, tripLabel(trip)])], tripId);
  const stationOptions = view.names.map(name => [name, name]);
  options("stop-a", stationOptions, selection.stopA);
  options("stop-b", stationOptions, selection.stopB);
  get("trip-lines").checked = selection.showLines;
}

function renderSummary() {
  const {service, weekday, stopA, stopB} = selection;
  const {cohort, names, selectedTrip, stations} = view;
  get("trip-count").textContent = cohort.length;
  get("trip-total").textContent = `of ${trips.length} trips`;
  get("median-peak").textContent = median(cohort.map(trip => trip.peak));
  get("median-boardings").textContent = median(cohort.map(trip => trip.boardings));
  get("median-exits").textContent = median(cohort.map(trip => trip.exits));
  get("profile-scope").textContent = `${names[0]} → ${names.at(-1)} · Train ${service.train} at ${timeLabel(service.departure)} · ${names.length} locations`;
  get("reference-key").hidden = !weekday;
  get("individual-key").hidden = !selection.showLines;
  get("trip-key").hidden = !selectedTrip;
  get("trip-key-text").textContent = selectedTrip ? `${dateLabel(selectedTrip)} · peak ${selectedTrip.peak} at ${selectedTrip.peakStop}` : "";
  const valueA = stations.find(s => s.name === stopA).median;
  const valueB = stations.find(s => s.name === stopB).median;
  get("value-a").textContent = valueA;
  get("value-b").textContent = valueB;
  get("difference").textContent = signed(valueB - valueA);
  get("selection-status").textContent = `${service.direction} train ${service.train}, ${weekday || "all weekdays"}, ${cohort.length} trips. ${selectedTrip ? tripLabel(selectedTrip) + " highlighted." : "Group medians shown."} ${stopA} ${valueA} aboard, ${stopB} ${valueB} aboard.`;
}

function bar(className, value, max) {
  const fill = element("i", className);
  fill.style.width = `${value / max * 100}%`;
  return fill;
}

function renderActivity() {
  const {stations, selectedTrip, cohort} = view;
  const activity = stations.map(station => {
    const record = selectedTrip ? station.tripStop : station;
    return {name: station.name, boardings: record?.boardings, exits: record?.exits, skipped: !record};
  });
  const maximum = Math.max(1, ...activity.flatMap(s => [s.boardings, s.exits]).filter(Number.isFinite));
  get("activity-scope").textContent = selectedTrip ? `Boardings and exits · ${tripLabel(selectedTrip)}` : `Median boardings and exits per stop · ${cohort.length} trips`;
  get("station-scale").replaceChildren(element("span", "", "0"), element("span", "", maximum));
  get("stations").replaceChildren(...activity.map((station, i) => {
    const {name, boardings, exits} = station;
    const row = action("station-row", undefined, `activity-stop-${i}`, name === selection.stopA);
    row.dataset.station = name;
    const stationName = element("span", "station-name", name);
    const comparisonKeys = [name === selection.stopA ? "A" : "", name === selection.stopB ? "B" : ""].filter(Boolean).join("/");
    if (comparisonKeys) stationName.append(element("span", "station-letter", comparisonKeys));
    row.append(stationName);
    let description;
    if (Number.isFinite(boardings) && Number.isFinite(exits)) {
      const bars = element("span", "bar-pair");
      bars.append(bar("board-bar", boardings, maximum), bar("exit-bar", exits, maximum));
      row.append(bars);
      description = `${boardings} boarded, ${exits} exited`;
    } else {
      const reason = station.skipped ? "Trip skipped stop" : "Arrival only";
      row.append(element("span", "missing", reason));
      description = `${reason}. Movement counts unavailable`;
    }
    row.append(element("span", "station-number", boardings ?? "—"), element("span", "station-number", exits ?? "—"));
    row.setAttribute("aria-label", `${name}, ${description}. ${comparisonKeys ? "Comparison stop " + comparisonKeys + ". " : ""}Set stop A.`);
    row.title = `${name} · ${description}`;
    return row;
  }));
}

function tripButton(trip, label, className, prefix) {
  const button = action(className, label, `${prefix}-${trip.id}`, trip.id === selection.tripId);
  button.dataset.trip = trip.id;
  button.title = `${tripLabel(trip)} · peak ${trip.peak} at ${trip.peakStop}`;
  button.setAttribute("aria-label", `Trace ${tripLabel(trip)}, peak ${trip.peak} passengers at ${trip.peakStop}`);
  return button;
}

function renderWeekdays() {
  const {service, weekday, tripId} = selection;
  get("weekday-scope").textContent = `Train ${service.train} · all sampled weekdays · peak passengers per trip`;
  get("weekdays").replaceChildren(...service.weekdays.map(day => {
    const group = service.trips.filter(trip => trip.weekday === day);
    const peaks = group.map(trip => trip.peak);
    const low = Math.min(...peaks), high = Math.max(...peaks);
    const row = element("tr", day === weekday ? "weekday-active" : "");
    const name = element("th");
    name.scope = "row";
    const chooseDay = action("table-action", day, `day-${day}`, day === weekday);
    chooseDay.dataset.weekday = day;
    chooseDay.title = day === weekday ? "Show all weekdays" : `Filter to ${day} trips`;
    name.append(chooseDay);
    const peakList = element("div", "peak-list");
    peakList.append(...group.map(trip => tripButton(trip, trip.peak, "peak-chip", "peak")));
    const values = element("td");
    values.append(peakList);
    row.append(name, element("td", "", group.length), values, element("td", "", `${low}–${high}`), element("td", "", high - low));
    return row;
  }));
  get("trip-rows").replaceChildren(...service.trips.map(trip => {
    const row = element("tr", trip.id === tripId ? "trip-active" : "");
    const date = element("th");
    date.scope = "row";
    date.append(tripButton(trip, dateLabel(trip), "table-action", "log"));
    row.append(date, ...[trip.weekday, trip.boardings, trip.peak, trip.peakStop].map(value => element("td", "", value)));
    return row;
  }));
}

function renderServices() {
  const {service} = selection;
  get("services-scope").textContent = `${service.direction} · all weekdays · median per trip`;
  get("services").replaceChildren(...services.filter(s => s.direction === service.direction).map(s => {
    const active = s === service;
    const button = action("service", undefined, `service-${s.train}`, active);
    button.dataset.train = s.train;
    const peak = median(s.trips.map(trip => trip.peak));
    const boardings = median(s.trips.map(trip => trip.boardings));
    const title = element("span", "service-title");
    title.append(element("strong", "", `Train ${s.train}`), element("span", "service-type", s.type), element("span", "service-state", active ? "In view" : "View train →"));
    const days = s.weekdays.map(day => day.slice(0, 3)).join(" / ");
    const meta = `${timeLabel(s.departure)} · ${days} · ${s.trips.length} trips`;
    const bars = element("span", "service-bars");
    for (const [metric, className, value] of [["Trip peak", "peak-key", peak], ["Total boardings", "boarding-key", boardings]]) {
      const track = element("span", "service-track");
      track.append(bar(className, value, maxServiceMetric));
      bars.append(element("span", "service-metric", metric), track, element("b", "", value));
    }
    button.append(title, element("span", "service-meta", meta), bars);
    button.setAttribute("aria-label", `View ${s.direction} train ${s.train}, ${s.type}, ${meta}. Median trip peak ${peak}, median total boardings ${boardings}.`);
    return button;
  }));
}

function renderProfile() {
  const frame = get("profile-frame");
  const activeMark = document.activeElement.closest(".route-target")?.id;
  chartWidth = frame.clientWidth;
  get("route-tooltip").hidden = true;
  drawRouteProfile(get("profile"), view, selection, maxLoad);
  if (activeMark) get(activeMark)?.focus({preventScroll: true});
}

function render() {
  const focused = document.activeElement;
  view = summarize();
  renderControls();
  renderSummary();
  renderActivity();
  renderWeekdays();
  renderServices();
  renderProfile();
  if (!focused.isConnected && focused.id && document.activeElement === document.body) {
    get(focused.id)?.focus({preventScroll: true});
  }
}

function selectService(service) {
  if (!service || service === selection.service) return;
  selection.service = service;
  if (!service.weekdays.includes(selection.weekday)) selection.weekday = "";
  selection.tripId = "";
  get("stations").scrollTop = 0;
  render();
}

function selectWeekday(day) {
  selection.weekday = day;
  if (day && view.selectedTrip?.weekday !== day) selection.tripId = "";
  render();
}

function selectTrip(id) {
  const trip = selection.service.trips.find(candidate => candidate.id === id);
  selection.tripId = trip?.id || "";
  if (trip && selection.weekday && selection.weekday !== trip.weekday) selection.weekday = trip.weekday;
  render();
}

function revealProfile() {
  get("profile-title").focus({preventScroll: true});
  document.querySelector(".profile-panel").scrollIntoView({block: "start"});
}

function selectStop(key, name) {
  selection[key] = name;
  render();
  if (key !== "stopA") return;
  const list = get("stations");
  const row = list.querySelector('[aria-pressed="true"]');
  const offset = row.getBoundingClientRect().top - list.getBoundingClientRect().top;
  if (offset < 0) list.scrollTop += offset;
  else if (offset + row.offsetHeight > list.clientHeight) list.scrollTop += offset + row.offsetHeight - list.clientHeight;
}

function showTooltip(target) {
  const station = view.stations[Number(target.dataset.index)];
  const tooltip = get("route-tooltip");
  tooltip.replaceChildren(
    element("strong", "", station.name),
    element("span", "", `Median aboard · ${station.median}`),
    element("span", "", `Middle 50% · ${station.q1}–${station.q3}`),
    element("span", "", `${station.count} observed trips`)
  );
  if (view.selectedTrip) tooltip.append(element("span", "", `${dateLabel(view.selectedTrip)} · ${station.tripStop ? station.tripStop.load + " aboard" : "skipped"}`));
  tooltip.hidden = false;
  const left = Number(target.dataset.x) - tooltip.offsetWidth / 2;
  tooltip.style.left = `${Math.max(0, Math.min(chartWidth - tooltip.offsetWidth, left))}px`;
  const py = Number(target.dataset.y);
  tooltip.style.top = `${py - tooltip.offsetHeight > 12 ? py - tooltip.offsetHeight - 10 : py + 10}px`;
}

const dateRange = fullDate.formatRange(dateOf(trips[0].date), dateOf(trips.at(-1).date));
get("window-dates").textContent = dateRange;
get("notes-coverage").textContent = `${trips.length} trips on ${new Set(trips.map(trip => trip.date)).size} observation dates across ${services.length} train services, ${dateRange}.`;

get("direction").addEventListener("click", event => {
  const direction = event.target.closest("button")?.dataset.direction;
  if (!direction || direction === selection.service.direction) return;
  const matching = services.filter(s => s.direction === direction);
  selectService(matching.find(s => s.weekdays.includes(selection.weekday)) || matching.find(s => s.type === selection.service.type) || matching[0]);
});
get("train").addEventListener("change", event => selectService(services.find(s => s.direction === selection.service.direction && s.train === event.target.value)));
get("weekday").addEventListener("change", event => selectWeekday(event.target.value));
get("trip").addEventListener("change", event => selectTrip(event.target.value));
get("trip-lines").addEventListener("change", event => {
  selection.showLines = event.target.checked;
  render();
});
get("stop-a").addEventListener("change", event => selectStop("stopA", event.target.value));
get("stop-b").addEventListener("change", event => selectStop("stopB", event.target.value));
get("stations").addEventListener("click", event => {
  const row = event.target.closest("[data-station]");
  if (row) selectStop("stopA", row.dataset.station);
});
get("weekdays").addEventListener("click", event => {
  const day = event.target.closest("[data-weekday]")?.dataset.weekday;
  if (day) selectWeekday(selection.weekday === day ? "" : day);
});
document.querySelector(".weekday-panel").addEventListener("click", event => {
  const button = event.target.closest("[data-trip]");
  if (button) {
    selectTrip(button.dataset.trip);
    revealProfile();
  }
});
get("services").addEventListener("click", event => {
  const train = event.target.closest("[data-train]")?.dataset.train;
  if (train) {
    selectService(services.find(s => s.direction === selection.service.direction && s.train === train));
    revealProfile();
  }
});
get("reset").addEventListener("click", () => {
  Object.assign(selection, defaultSelection);
  get("trip-register").open = false;
  get("stations").scrollTop = 0;
  render();
});

const profile = get("profile");
profile.addEventListener("click", event => {
  if (event.target.dataset.station) selectStop("stopA", event.target.dataset.station);
});
for (const type of ["pointerover", "focusin"]) {
  profile.addEventListener(type, event => {
    if (event.target.dataset.station) showTooltip(event.target);
  });
}
for (const type of ["pointerleave", "focusout"]) {
  profile.addEventListener(type, () => { get("route-tooltip").hidden = true; });
}
profile.addEventListener("keydown", event => {
  const target = event.target;
  if (!target.dataset.station) return;
  const index = Number(target.dataset.index), last = view.stations.length - 1;
  const next = {ArrowLeft: Math.max(0, index - 1), ArrowRight: Math.min(last, index + 1), Home: 0, End: last}[event.key];
  if (next !== undefined) {
    event.preventDefault();
    get(`route-stop-${next}`).focus({preventScroll: true});
  } else if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    selectStop("stopA", target.dataset.station);
  } else if (event.key === "Escape") {
    get("route-tooltip").hidden = true;
  }
});

const notes = get("notes");
get("open-notes").addEventListener("click", () => notes.showModal());
notes.addEventListener("click", event => {
  if (event.target !== notes) return;
  const box = notes.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) notes.close();
});
render();
new ResizeObserver(() => {
  if (get("profile-frame").clientWidth !== chartWidth) renderProfile();
}).observe(get("profile-frame"));
})();
