const profile = {
  name: "임창민",
  affiliation: "국립공주대학교 지리학과 조교수",
  tagline: "GeoAI로 도시문제를 탐구하는 지리학자",
  website: "https://changminim.com",
  websiteLabel: "changminim.com",
  phone: "010-8513-8836",
};

const places = [
  {
    id: "knu",
    name: "공주대학교",
    category: "학교",
    address: "충청남도 공주시 공주대학로 56",
    intro:
      "연구와 수업이 만나는 곳—공주의 도시를 데이터와 지도로 읽어 내는 기준점입니다.",
    emoji: "🎓",
    lat: 36.4694,
    lng: 127.1247,
  },
  {
    id: "gongsanseong",
    name: "공산성",
    category: "관광·역사",
    address: "충청남도 공주시 웅진로 280",
    intro:
      "시간 층위가 겹쳐진 도시의 경계; 공간이 어떻게 ‘장소’가 되는지 느끼는 산책 코스입니다.",
    emoji: "🏯",
    lat: 36.4556,
    lng: 127.125,
  },
  {
    id: "jemincheon",
    name: "제민천",
    category: "자연·산책",
    address: "충청남도 공주시 무령로 201",
    intro:
      "도심을 가로지르는 녹색 회랑—하천 주변의 토지이용과 생활권을 떠올리게 하는 공간입니다.",
    emoji: "🌊",
    lat: 36.4568,
    lng: 127.1295,
  },
  {
    id: "maehyang",
    name: "매향",
    category: "맛집",
    address: "충청남도 공주시 백미고을길 18",
    intro:
      "웨이팅이 있는 맛집도 도시의 ‘목적지’가 되고, 동선과 혼잡을 지도에 그려 볼 만한 곳입니다.",
    emoji: "🍜",
    lat: 36.4545,
    lng: 127.1278,
  },
  {
    id: "market-meat",
    name: "시장정육식당",
    category: "맛집",
    address: "충청남도 공주시 백미고을길 10-5",
    intro:
      "지역 식재와 시장 상권이 만나는 한 끼—공주의 일상적 도시성을 맛으로 확인합니다.",
    emoji: "🥩",
    lat: 36.4542,
    lng: 127.1268,
  },
  {
    id: "singwan-jjamppong",
    name: "신관짬뽕",
    category: "맛집",
    address: "충청남도 공주시 전막2길 32-7",
    intro:
      "신관동 골목의 로컬 맛집, 짧은 거리 안에서도 다른 생활권이 공존함을 보여 줍니다.",
    emoji: "🍲",
    lat: 36.4718,
    lng: 127.1285,
  },
];

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildPopupHtml(place) {
  return `
    <div class="popup">
      <h3 class="popup__title">${escapeHtml(place.name)}</h3>
      <span class="popup__badge">${escapeHtml(place.category)}</span>
      <p class="popup__address">${escapeHtml(place.address)}</p>
      <p class="popup__intro">${escapeHtml(place.intro)}</p>
    </div>
  `;
}

function renderProfile() {
  document.getElementById("profile-name").textContent = profile.name;
  document.getElementById("profile-affiliation").textContent =
    profile.affiliation;
  document.getElementById("profile-tagline").textContent = profile.tagline;

  const linksEl = document.getElementById("profile-links");
  linksEl.innerHTML = `
    <a href="${escapeHtml(profile.website)}" target="_blank" rel="noopener noreferrer">${escapeHtml(profile.websiteLabel)}</a>
    <span class="sep" aria-hidden="true">·</span>
    <a href="tel:${escapeHtml(profile.phone.replace(/-/g, ""))}">${escapeHtml(profile.phone)}</a>
  `;

  const header = document.querySelector(".site-header");
  document.documentElement.style.setProperty(
    "--header-offset",
    `${header.offsetHeight}px`
  );
}

function createEmojiIcon(place) {
  return L.divIcon({
    className: "emoji-marker",
    html: `<span role="img" aria-label="${escapeHtml(place.name)}">${place.emoji}</span>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
  });
}

function initMap() {
  const map = L.map("map", {
    scrollWheelZoom: true,
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  }).addTo(map);

  const markersById = new Map();
  const listItemsById = new Map();
  const bounds = L.latLngBounds([]);

  places.forEach((place) => {
    const latlng = L.latLng(place.lat, place.lng);
    bounds.extend(latlng);

    const marker = L.marker(latlng, { icon: createEmojiIcon(place) })
      .addTo(map)
      .bindPopup(buildPopupHtml(place), { maxWidth: 280 });

    markersById.set(place.id, marker);

    marker.on("popupopen", () => setActiveListItem(place.id, listItemsById));
  });

  map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15 });

  const listEl = document.getElementById("place-list-items");

  places.forEach((place) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "place-list__item";
    btn.dataset.placeId = place.id;
    btn.innerHTML = `
      <span class="place-list__emoji" aria-hidden="true">${place.emoji}</span>
      <span class="place-list__name">${escapeHtml(place.name)}</span>
      <span class="place-list__category">${escapeHtml(place.category)}</span>
    `;

    btn.addEventListener("click", () => {
      const marker = markersById.get(place.id);
      map.flyTo([place.lat, place.lng], 16, { duration: 0.8 });
      marker.openPopup();
      setActiveListItem(place.id, listItemsById);
    });

    li.appendChild(btn);
    listEl.appendChild(li);
    listItemsById.set(place.id, btn);
  });

  map.on("popupclose", () => {
    listItemsById.forEach((btn) => btn.classList.remove("is-active"));
  });

  window.addEventListener("resize", () => {
    const header = document.querySelector(".site-header");
    document.documentElement.style.setProperty(
      "--header-offset",
      `${header.offsetHeight}px`
    );
    map.invalidateSize();
  });
}

function setActiveListItem(placeId, listItemsById) {
  listItemsById.forEach((btn, id) => {
    btn.classList.toggle("is-active", id === placeId);
  });
}

renderProfile();
initMap();
