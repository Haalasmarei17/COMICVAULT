/*
  COMICVAULT - Marvel & DC Superhero Explorer
  API:
  https://akabab.github.io/superhero-api/api/all.json
*/

const heroSearch      = document.getElementById("heroSearch");
const publisherFilter = document.getElementById("publisherFilter");
const searchBtn       = document.getElementById("searchBtn");
const randomBtn       = document.getElementById("randomBtn");
const clearBtn        = document.getElementById("clearBtn");
const typingMessage   = document.getElementById("typingMessage");
const messageBox      = document.getElementById("messageBox");
const resultArea      = document.getElementById("resultArea");

let allHeroes = [];

/* Event type 1: click — search button */
searchBtn.addEventListener("click", function () {
  searchHero();
});

/* Event type 1: click — random hero button */
randomBtn.addEventListener("click", function () {
  showRandomHero();
});

/* Event type 2: keyup — live typing message + Enter to search */
heroSearch.addEventListener("keyup", function (event) {
  if (heroSearch.value.trim() !== "") {
    typingMessage.innerText = "Typing: " + heroSearch.value;
  } else {
    typingMessage.innerText = "";
  }

  if (event.key === "Enter") {
    searchHero();
  }
});

/* Event type 3: change — re-search when publisher filter changes */
publisherFilter.addEventListener("change", function () {
  if (heroSearch.value.trim() !== "") {
    searchHero();
  } else {
    showMessage("Publisher changed. Type a hero name or click Random Hero.", "success");
  }
});

/*  Event type 1: click — clear results button */
clearBtn.addEventListener("click", function () {
  clearResults();
  showMessage("Results cleared.", "success");
});

/* Load API data once when the page opens */
async function loadHeroes() {
  try {
    showMessage("Loading superhero data...", "loading");

    const response = await fetch("https://akabab.github.io/superhero-api/api/all.json");

    if (!response.ok) {
      throw new Error("API request failed with status " + response.status);
    }

    const data = await response.json();

    // Keep only Marvel and DC heroes
    allHeroes = data.filter(function (hero) {
      return hero.biography.publisher === "Marvel Comics" ||
             hero.biography.publisher === "DC Comics";
    });

    showMessage("Data loaded! Search for any Marvel or DC hero.", "success");

  } catch (error) {
    showMessage("Error: Could not load API data. " + error.message, "error");
  }
}

/* Search function based on user input and selected publisher */
function searchHero() {
  const searchText       = heroSearch.value.trim().toLowerCase();
  const selectedPublisher = publisherFilter.value;

  if (searchText === "") {
    showMessage("Please enter a superhero name first.", "error");
    return;
  }

  const results = allHeroes.filter(function (hero) {
    const sameName      = hero.name.toLowerCase().includes(searchText);
    const samePublisher = selectedPublisher === "all" ||
                          hero.biography.publisher === selectedPublisher;
    return sameName && samePublisher;
  });

  clearResults();

  if (results.length === 0) {
    showMessage("No hero found. Try Batman, Spider-Man, or Wonder Woman.", "error");
    return;
  }

  // Show max 6 results so the page stays tidy
  const limited = results.slice(0, 6);

  limited.forEach(function (hero) {
    createHeroCard(hero);
  });

  showMessage("Found " + results.length + " result(s). Showing " + limited.length + ".", "success");
}

/* Shows one random hero from the selected publisher */
function showRandomHero() {
  const selectedPublisher = publisherFilter.value;

  let heroesList = allHeroes;

  if (selectedPublisher !== "all") {
    heroesList = allHeroes.filter(function (hero) {
      return hero.biography.publisher === selectedPublisher;
    });
  }

  if (heroesList.length === 0) {
    showMessage("No heroes loaded yet. Please wait a moment.", "error");
    return;
  }

  const randomIndex = Math.floor(Math.random() * heroesList.length);
  const randomHero  = heroesList[randomIndex];

  clearResults();
  createHeroCard(randomHero);
  heroSearch.value = randomHero.name;
  typingMessage.innerText = "";

  showMessage("Random hero loaded!", "success");
}

/* ── Helper: get a colour class for the stat bar based on value ── */
function getBarClass(value) {
  if (value >= 70) return "high";
  if (value >= 40) return "mid";
  return "low";
}

/* ── Helper: build one stat bar row ── */
function makeStatBar(labelText, value) {
  const row = document.createElement("p");

  const label = document.createElement("strong");
  label.innerText = labelText;

  const right = document.createElement("span");
  right.className = "stat-right";

  const wrap = document.createElement("div");
  wrap.className = "stat-bar-wrap";

  const bar = document.createElement("div");
  bar.className = "stat-bar " + getBarClass(value);
  bar.style.width = value + "%";

  const num = document.createElement("span");
  num.className = "stat-num";
  num.innerText = value;

  wrap.appendChild(bar);
  right.appendChild(wrap);
  right.appendChild(num);
  row.appendChild(label);
  row.appendChild(right);
  return row;
}

/* ── Helper: build one text info row ── */
function makeInfoRow(labelText, valueText) {
  const p = document.createElement("p");

  const strong = document.createElement("strong");
  strong.innerText = labelText;

  const span = document.createElement("span");
  span.innerText = valueText || "Unknown";

  p.appendChild(strong);
  p.appendChild(span);
  return p;
}

/* Create a hero card dynamically using createElement and appendChild */
function createHeroCard(hero) {
  /* -- card wrapper -- */
  const card = document.createElement("div");
  card.className = "hero-card";

  /* -- image (API field 1: images.md) -- */
  const image = document.createElement("img");
  image.className = "card-image";
  image.src = hero.images.md;
  image.alt = hero.name;
  image.onerror = function () {
    image.src = "https://placehold.co/200x290?text=No+Image";
  };

  /* -- card content area -- */
  const content = document.createElement("div");
  content.className = "card-content";

  /* API field 2: name */
  const name = document.createElement("h2");
  name.innerText = hero.name;

  /* API field 3: publisher — with colour class */
  const publisher = document.createElement("span");
  publisher.className = "publisher-tag";
  const pub = hero.biography.publisher;
  if (pub === "Marvel Comics") {
    publisher.classList.add("publisher-marvel");
  } else {
    publisher.classList.add("publisher-dc");
  }
  publisher.innerText = pub;

  /* -- text info list -- */
  const infoList = document.createElement("div");
  infoList.className = "info-list";

  /* API field 4: full name */
  infoList.appendChild(makeInfoRow("Full Name", hero.biography.fullName || "Unknown"));

  /* API field 5: first appearance */
  infoList.appendChild(makeInfoRow("First App.", hero.biography.firstAppearance || "Unknown"));

  /* API field 6: alignment */
  infoList.appendChild(makeInfoRow("Alignment", hero.biography.alignment || "Unknown"));

  /* -- stat bars (powerstats) -- */
  /* API field 7: intelligence */
  /* API field 8: strength */
  /* API field 9: speed */
  infoList.appendChild(makeStatBar("Intelligence", hero.powerstats.intelligence));
  infoList.appendChild(makeStatBar("Strength",     hero.powerstats.strength));
  infoList.appendChild(makeStatBar("Speed",        hero.powerstats.speed));

  /* -- assemble card -- */
  content.appendChild(name);
  content.appendChild(publisher);
  content.appendChild(infoList);

  card.appendChild(image);
  card.appendChild(content);

  /* add card to page — dynamic DOM creation with appendChild */
  resultArea.appendChild(card);
}

/* Remove all cards from the page using removeChild */
function clearResults() {
  while (resultArea.firstChild) {
    resultArea.removeChild(resultArea.firstChild);
  }
}

/* Display a message to the user */
function showMessage(text, type) {
  messageBox.innerText = text;
  messageBox.className = "message " + type;
  messageBox.classList.remove("hidden");
}

// Start loading API data on page open
loadHeroes();