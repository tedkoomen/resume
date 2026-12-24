const routes = [
  ["Alex", "Smithtown", "Miller, Russo, Davis, Ford", 0],
  ["Jordan", "Hauppauge", "Brooks, Lin, Rivera, Hall", 15],
  ["Maya", "Commack", "Patel, Taylor, Young, King", 30],
  ["Sam", "Nesconset", "Chen, Kelly, Walsh, Reid", 45],
  ["Riley", "St. James", "Cole, Shah, Evans, Diaz", 60],
];
const services = ["Termite inspection", "Bait station check", "Rodent exclusion", "Interior treatment"];
const stops = routes.flatMap(([name, town, customers, offset], index) =>
  customers.split(", ").map((customer, position) => {
    const minutes = [480, 570, 750, 900][position] + offset;
    const hour = Math.floor(minutes / 60);
    return {
      name, town, customer,
      van: index + 1,
      service: services[(index + position) % services.length],
      time: (hour % 12 || 12) + ":" + String(minutes % 60).padStart(2, "0") + (hour < 12 ? " AM" : " PM"),
      status: minutes + 60 <= 660 ? "Completed" : minutes <= 660 ? "In progress" : "Scheduled",
    };
  })
);
const day = new Intl.DateTimeFormat("en-US", {
  weekday: "long", month: "long", day: "numeric", timeZone: "America/New_York"
}).format(new Date());
const select = selector => document.querySelector(selector);
const input = select("textarea");
const thread = select("#history");
const reset = select("#reset");
select(".date").textContent = day + " · 11:00 AM ET";
let technician = "";
let filter = "";

function add(parent, tag, text, className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.append(element);
  return element;
}

function suggest(labels) {
  select("#ideas").replaceChildren();
  for (const label of labels) {
    const button = add(select("#ideas"), "button", label);
    button.onclick = () => ask(label);
  }
}

function render(rows) {
  const groups = Map.groupBy(rows, stop => stop.name);
  const count = groups.size;
  const completed = rows.filter(stop => stop.status === "Completed").length;
  add(thread, "p", rows.length + " stops across " + count + (count === 1 ? " technician" : " technicians") +
    " · " + completed + " completed · " + (rows.length - completed) + " remaining");
  const card = add(thread, "article", "");
  const top = add(card, "div", "", "top");
  add(top, "h2", technician ? technician + "’s stops" : "Technician stops");
  add(top, "span", day + " · 11:00 AM ET");
  for (const [name, visits] of groups) {
    const group = add(card, "details", "");
    group.open = true;
    const heading = add(group, "summary", "");
    add(heading, "strong", name);
    add(heading, "span", "Van 0" + visits[0].van + " · " + visits[0].town);
    for (const visit of visits) {
      const row = add(group, "div", "", "stop");
      add(row, "time", visit.time);
      const label = add(row, "div", visit.customer + " residence");
      add(label, "span", visit.service);
      const style = { "Completed": "done", "In progress": "active" };
      add(row, "em", visit.status, style[visit.status]);
    }
  }
}

function ask(message) {
  if (!message.trim()) return;
  const query = message.trim().toLowerCase();
  const turn = add(thread, "p", message.trim(), "ask");
  input.value = "";
  select("#intro").hidden = true;
  reset.hidden = false;
  document.body.classList.add("chat");
  const match = routes.find(([name, town]) =>
    query.split(/[^a-z]+/).includes(name.toLowerCase()) || query.includes(town.toLowerCase()));
  const status = /remaining|left|unfinished|incomplete|pending/.test(query) ? "remaining"
    : /completed|finished|done/.test(query) ? "Completed"
    : /in progress|active/.test(query) ? "In progress"
    : /upcoming|scheduled/.test(query) ? "Scheduled" : "";
  const unsupported = /tomorrow|yesterday|next week|cancel|reschedule|move|delete/.test(query);
  if (unsupported || !(match || status || /stops?|technicians?|techs?|schedules?|routes?|visits?|appointments?|everyone/.test(query))) {
    add(thread, "p", "I can show today’s sample stops. Try “All technicians”, “Jordan’s route” or “What’s left?”");
  } else {
    if (/\ball\b|everyone|technicians|techs/.test(query)) technician = "";
    if (match) technician = match[0];
    if (!match || status || /\ball\b/.test(query)) filter = status;
    const rows = stops.filter(stop => {
      if (technician && technician !== stop.name) return false;
      if (filter === "remaining") return stop.status !== "Completed";
      return !filter || filter === stop.status;
    });
    if (rows.length) render(rows);
    else add(thread, "p", "No stops match this selection.");
  }
  suggest(["All technicians", "What’s left?", "Jordan’s route", "Completed stops"]);
  requestAnimationFrame(() => turn.scrollIntoView({block: "start"}));
}

select("form").onsubmit = event => {
  event.preventDefault();
  ask(input.value);
};
input.onkeydown = event => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    ask(input.value);
  }
};
reset.onclick = () => {
  technician = filter = input.value = "";
  thread.replaceChildren();
  document.body.classList.remove("chat");
  reset.hidden = true;
  select("#intro").hidden = false;
  suggest(["Show me all my technicians’ stops for the day", "Jordan’s route", "What’s left?"]);
};
reset.onclick();
