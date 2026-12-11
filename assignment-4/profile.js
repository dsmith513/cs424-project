/* Draw measured stations in travel order on the same passenger scale for every service. */
function drawRouteProfile(svg, view, selection, maxLoad) {
  const {stations, cohort, selectedTrip} = view;
  const width = Math.max(210, Math.floor(svg.parentElement.clientWidth));
  const height = width < 470 ? 210 : 237;
  const left = 30, right = width - 13, top = 25, bottom = height - 39;
  const step = (right - left) / Math.max(1, stations.length - 1);
  const x = index => left + index * step;
  const y = load => bottom - load / maxLoad * (bottom - top);
  const point = (index, load) => `${x(index)},${y(load)}`;
  const xs = new Map(stations.map((station, i) => [station.name, i]));
  const plot = document.createDocumentFragment();

  function mark(tag, attrs, content, parent = plot) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (content !== undefined) node.textContent = content;
    parent.append(node);
    return node;
  }

  function tripLine(trip, className) {
    const points = trip.stops.map(stop => point(xs.get(stop.station), stop.load));
    mark("polyline", {points: points.join(" "), class: className});
  }

  mark("title", {}, `Passenger load at ${stations.length} locations for ${cohort.length} observed trips on train ${selection.service.train}.`);
  mark("text", {x: 2, y: 13, class: "axis-unit"}, "Passengers");
  for (let tick = 0; tick <= maxLoad; tick += 10) {
    mark("line", {x1: left, x2: right, y1: y(tick), y2: y(tick), class: tick === 0 ? "chart-axis" : "chart-grid"});
    mark("text", {x: left - 7, y: y(tick) + 3.5, "text-anchor": "end", class: "chart-tick"}, tick);
  }
  const upper = stations.map((station, i) => point(i, station.q3));
  const lower = stations.map((station, i) => point(i, station.q1)).reverse();
  mark("polygon", {points: upper.concat(lower).join(" "), class: "chart-band"});

  if (selection.showLines) {
    for (const trip of cohort) {
      if (trip !== selectedTrip) tripLine(trip, "other-line");
    }
  }
  if (selection.weekday) {
    mark("polyline", {points: stations.map((station, i) => point(i, station.reference)).join(" "), class: "reference-line"});
  }

  const annotations = selection.stopA === selection.stopB
    ? [{name: selection.stopA, key: "A/B", color: "#345fc5"}]
    : [{name: selection.stopA, key: "A", color: "#345fc5"}, {name: selection.stopB, key: "B", color: "#52647b"}];
  for (const {name, color} of annotations) {
    const px = x(xs.get(name));
    mark("line", {x1: px, x2: px, y1: top, y2: bottom, stroke: color, opacity: .42, "stroke-dasharray": "3 4"});
  }
  mark("polyline", {points: stations.map((station, i) => point(i, station.median)).join(" "), class: "median-line"});
  stations.forEach((station, i) => {
    mark("circle", {cx: x(i), cy: y(station.median), r: 3.3, fill: "#fff", stroke: "#345fc5", "stroke-width": 1.8});
    mark("line", {x1: x(i), x2: x(i), y1: bottom, y2: bottom + 4, class: "chart-axis"});
  });
  if (selectedTrip) {
    tripLine(selectedTrip, "highlight-line");
    for (const stop of selectedTrip.stops) {
      mark("circle", {cx: x(xs.get(stop.station)), cy: y(stop.load), r: 2.5, fill: "#af6024"});
    }
    const peakX = x(xs.get(selectedTrip.peakStop)), peakY = y(selectedTrip.peak);
    mark("path", {d: `M${peakX} ${peakY - 6}l6 6-6 6-6-6Z`, fill: "#af6024", stroke: "white", "stroke-width": 1.4});
  }

  // Give endpoints and comparison stations first choice of label space.
  const candidates = [0, stations.length - 1, ...annotations.map(a => xs.get(a.name)), ...stations.keys()];
  const occupied = [];
  for (const index of new Set(candidates)) {
    const name = stations[index].name;
    const split = name.lastIndexOf(" ");
    const lines = split === -1 ? [name] : [name.slice(0, split), name.slice(split + 1)];
    const halfWidth = Math.max(...lines.map(line => line.length)) * 3.2 + 1;
    const center = Math.min(width - halfWidth - 1, Math.max(halfWidth + 1, x(index)));
    if (occupied.some(box => center + halfWidth + 5 > box.left && center - halfWidth - 5 < box.right)) continue;
    occupied.push({left: center - halfWidth, right: center + halfWidth});
    lines.forEach((line, row) => {
      mark("text", {x: center, y: bottom + 16 + row * 12, class: "chart-tick", "text-anchor": "middle"}, line);
    });
  }

  const tags = [];
  for (const {name, key, color} of annotations) {
    const index = xs.get(name);
    const value = stations[index].median;
    const px = x(index), py = y(value);
    const label = `${key}  ${value}`;
    const boxWidth = 12 + label.length * 6;
    const boxX = Math.max(0, Math.min(width - boxWidth, px - boxWidth / 2));
    let boxY = Math.max(2, py - 28);
    if (tags.some(tag => Math.abs(boxY - tag.y) < 21 && boxX < tag.right + 3 && boxX + boxWidth > tag.left - 3)) {
      boxY = Math.min(bottom - 18, py + 9);
    }
    tags.push({left: boxX, right: boxX + boxWidth, y: boxY});
    mark("circle", {cx: px, cy: py, r: 5, stroke: color, "stroke-width": 2.5, fill: "white"});
    mark("rect", {x: boxX, y: boxY, width: boxWidth, height: 18, rx: 4, fill: color});
    mark("text", {x: boxX + boxWidth / 2, y: boxY + 12.5, fill: "white", "font-size": 10.5, "font-weight": 650, "text-anchor": "middle"}, label);
  }

  // Wide targets work for touch and also expose exact values with the keyboard.
  stations.forEach((station, i) => {
    const start = i === 0 ? 0 : x(i) - step / 2;
    const end = i === stations.length - 1 ? width : x(i) + step / 2;
    const target = mark("rect", {
      x: start, y: top - 8, width: end - start, height: height - top + 8, class: "route-target",
      id: `route-stop-${i}`, role: "button", tabindex: station.name === selection.stopA ? 0 : -1,
      "aria-pressed": station.name === selection.stopA,
      "aria-label": `${station.name}, median ${station.median} passengers, middle half ${station.q1} to ${station.q3}. Set stop A.`
    });
    target.dataset.station = station.name;
    target.dataset.index = i;
    target.dataset.x = x(i);
    target.dataset.y = y(station.median);
  });
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("height", height);
  svg.replaceChildren(plot);
}
