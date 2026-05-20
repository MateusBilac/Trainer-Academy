const MAX_POKEMON_ID_RANGE = 649; // id range (1..649)

async function fetchPokemonData(id) {
  // Mantém consistência com index -> detail
  // Busca só o necessário para renderizar (nome e sprite).
  const pokemon = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`).then((r) =>
    r.json()
  );
  return pokemon;
}

function createListItem(pokemonId, pokemonName) {
  const listItem = document.createElement("div");
  listItem.className = "list-item";
  listItem.innerHTML = `
    <div class="number-wrap">
      <p class="caption-fonts">#${String(pokemonId).padStart(3, "0")}</p>
    </div>
    <div class="img-wrap">
      <img
        src="https://raw.githubusercontent.com/pokeapi/sprites/master/sprites/pokemon/other/dream-world/${pokemonId}.svg"
        alt="${pokemonName}"
      />
    </div>
    <div class="name-wrap">
      <p class="body3-fonts">#${pokemonName}</p>
    </div>
  `;

  listItem.addEventListener("click", () => {
    window.location.href = `./detail.html?id=${pokemonId}`;
  });

  return listItem;
}

document.addEventListener("DOMContentLoaded", async () => {
  console.log("capturados.js: DOMContentLoaded");
  const user = window.TrainerAcademyAuth?.getCurrentUser?.() || null;
  console.log("capturados.js: current user", user);


  const listWrapper = document.querySelector(".capturados-list-wrapper");
  const notFoundMessage = document.querySelector("#capturados-not-found-message");

  if (!user) {
    window.location.href = "./login.html";
    return;
  }

  if (!listWrapper || !notFoundMessage) {
    console.error("capturados.js: missing DOM elements");
    return;
  }

  const favoritesRaw = getFavorites(user.id);
  const favorites = favoritesRaw
    .map((x) => Number(x))
    .filter((x) => !Number.isNaN(x) && x >= 1 && x <= MAX_POKEMON_ID_RANGE);

  if (favorites.length === 0) {
    listWrapper.innerHTML = "";
    notFoundMessage.textContent = "Nenhum capturado ainda";
    notFoundMessage.style.display = "block";
    return;
  }

  notFoundMessage.style.display = "none";
  listWrapper.innerHTML = "";

  // Mantém ordem do array original de favorites, mas remove duplicados.
  const seen = new Set();
  const uniqueIds = [];
  for (const id of favorites) {
    if (!seen.has(id)) {
      seen.add(id);
      uniqueIds.push(id);
    }
  }

  try {
    const pokemonData = await Promise.all(
      uniqueIds.map((id) => fetchPokemonData(id))
    );

    const nameById = new Map(pokemonData.map((p) => [Number(p.id), p.name]));

    uniqueIds.forEach((id) => {
      const name = nameById.get(id) || String(id);
      listWrapper.appendChild(createListItem(id, name));
    });
  } catch (e) {
    console.error("Failed to load favorites", e);
    notFoundMessage.textContent = "Falha ao carregar capturados.";
    notFoundMessage.style.display = "block";
  }
});

