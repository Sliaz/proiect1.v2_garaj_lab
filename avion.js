const CHEIE_BILETE = "bileteAvion";
const zileCheie = [
  "duminica",
  "luni",
  "marti",
  "miercuri",
  "joi",
  "vineri",
  "sambata",
];
const zileNume = [
  "Duminică",
  "Luni",
  "Marți",
  "Miercuri",
  "Joi",
  "Vineri",
  "Sâmbătă",
];

const regexNume = /^[A-ZĂÂÎȘȚ][a-zăâîșț]+([ -][A-ZĂÂÎȘȚ][a-zăâîșț]+)+$/;
const regexEmail = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+$/;
const regexTelefon = /^(\+40|0)7[0-9]{8}$/;
const regexObservatii = /^[^<>]{0,200}$/;

const formCautare = document.getElementById("form-cautare");
const campPlecare = document.getElementById("plecare");
const campSosire = document.getElementById("sosire");
const campData = document.getElementById("data-zbor");
const mesajCautare = document.getElementById("mesaj-cautare");
const butonCauta = document.getElementById("btn-cauta");
const titluRezultate = document.getElementById("titlu-rezultate");
const containerRezultate = document.getElementById("rezultate");
const sectiunePasager = document.getElementById("sectiune-pasager");
const rezumatZbor = document.getElementById("rezumat-zbor");
const formPasager = document.getElementById("form-pasager");
const campNume = document.getElementById("nume");
const campEmail = document.getElementById("email");
const campTelefon = document.getElementById("telefon");
const campObservatii = document.getElementById("observatii");
const mesajBilet = document.getElementById("mesaj-bilet");
const listaBilete = document.getElementById("lista-bilete");
const contorBilete = document.getElementById("contor-bilete");

let program = null;
let zboruriGasite = [];
let zborAles = null;
let ziAleasa = "";
let dataAleasaText = "";
let timeoutMesaj = null;

function zeroInFata(numar) {
  return String(numar).padStart(2, "0");
}

function formateazaData(data) {
  return (
    data.getFullYear() +
    "-" +
    zeroInFata(data.getMonth() + 1) +
    "-" +
    zeroInFata(data.getDate())
  );
}

function configureazaCalendar() {
  const azi = new Date();
  const maxim = new Date(azi.getFullYear(), azi.getMonth() + 6, azi.getDate());
  campData.min = formateazaData(azi);
  campData.max = formateazaData(maxim);
  campData.value = formateazaData(azi);
}

function completeazaOrase(orase) {
  campPlecare.innerHTML = "";
  campSosire.innerHTML = "";
  orase.forEach(function (oras) {
    const optiunePlecare = document.createElement("option");
    optiunePlecare.value = oras;
    optiunePlecare.textContent = oras;
    campPlecare.appendChild(optiunePlecare);

    const optiuneSosire = document.createElement("option");
    optiuneSosire.value = oras;
    optiuneSosire.textContent = oras;
    campSosire.appendChild(optiuneSosire);
  });
  campSosire.selectedIndex = 1;
}

function incarcaZboruri() {
  fetch("zboruri.json")
    .then(function (raspuns) {
      return raspuns.json();
    })
    .then(function (date) {
      program = date.program;
      completeazaOrase(date.orase);
    })
    .catch(function () {
      mesajCautare.textContent =
        "Nu s-a putut citi zboruri.json. Deschide site-ul printr-un server local.";
      butonCauta.disabled = true;
    });
}

function stergeCopii(element) {
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
}

function creeazaCardZbor(zbor, index) {
  const card = document.createElement("div");
  card.className = "card-zbor";

  const info = document.createElement("div");
  info.className = "info-zbor";
  const traseu = document.createElement("strong");
  traseu.textContent = zbor.plecare + " → " + zbor.sosire;
  const detalii = document.createElement("small");
  detalii.textContent = "Ora " + zbor.ora + " | " + zbor.companie;
  info.appendChild(traseu);
  info.appendChild(detalii);

  const pret = document.createElement("span");
  pret.className = "pret";
  pret.textContent = zbor.pret + " EUR";

  const buton = document.createElement("button");
  buton.type = "button";
  buton.className = "btn-alege";
  buton.textContent = "Alege zborul";
  buton.dataset.index = index;

  card.appendChild(info);
  card.appendChild(pret);
  card.appendChild(buton);

  card.addEventListener("mouseover", function (evt) {
    evt.currentTarget.classList.add("card-hover");
  });
  card.addEventListener("mouseout", function (evt) {
    evt.currentTarget.classList.remove("card-hover");
  });

  return card;
}

function afiseazaZboruri() {
  stergeCopii(containerRezultate);
  if (zboruriGasite.length === 0) {
    const gol = document.createElement("p");
    gol.className = "mesaj-gol";
    gol.textContent = "Nu există zboruri pentru ruta și data aleasă.";
    containerRezultate.appendChild(gol);
    return;
  }
  zboruriGasite.forEach(function (zbor, index) {
    containerRezultate.appendChild(creeazaCardZbor(zbor, index));
  });
}

formCautare.addEventListener("submit", function (evt) {
  evt.preventDefault();
  mesajCautare.textContent = "";
  const plecare = campPlecare.value;
  const sosire = campSosire.value;
  const valoareData = campData.value;

  if (plecare === sosire) {
    mesajCautare.textContent = "Orașul de plecare trebuie să fie diferit de cel de sosire.";
    return;
  }
  if (valoareData === "" || valoareData < campData.min || valoareData > campData.max) {
    mesajCautare.textContent = "Alege o dată din următoarele 6 luni.";
    return;
  }

  const parti = valoareData.split("-");
  const data = new Date(
    parseInt(parti[0], 10),
    parseInt(parti[1], 10) - 1,
    parseInt(parti[2], 10),
  );
  const cheieZi = zileCheie[data.getDay()];
  ziAleasa = zileNume[data.getDay()];
  dataAleasaText =
    zeroInFata(data.getDate()) +
    "." +
    zeroInFata(data.getMonth() + 1) +
    "." +
    data.getFullYear();

  zboruriGasite = program[cheieZi].filter(function (zbor) {
    return zbor.plecare === plecare && zbor.sosire === sosire;
  });
  zboruriGasite.sort(function (a, b) {
    return a.ora.localeCompare(b.ora);
  });

  titluRezultate.textContent =
    "REZULTATE: " + ziAleasa.toUpperCase() + ", " + dataAleasaText;
  afiseazaZboruri();
  sectiunePasager.classList.add("ascuns");
  zborAles = null;
});

containerRezultate.addEventListener("click", function (evt) {
  if (!evt.target.classList.contains("btn-alege")) {
    return;
  }
  const index = parseInt(evt.target.dataset.index, 10);
  zborAles = zboruriGasite[index];

  const carduri = evt.currentTarget.getElementsByClassName("card-zbor");
  for (let i = 0; i < carduri.length; i++) {
    carduri[i].classList.remove("selectat");
  }
  evt.target.parentNode.classList.add("selectat");

  rezumatZbor.textContent =
    "Zbor ales: " +
    zborAles.plecare +
    " → " +
    zborAles.sosire +
    ", " +
    ziAleasa +
    " " +
    dataAleasaText +
    ", ora " +
    zborAles.ora +
    ", " +
    zborAles.companie +
    ", " +
    zborAles.pret +
    " EUR";
  sectiunePasager.classList.remove("ascuns");
  sectiunePasager.scrollIntoView();
  campNume.focus();
});

function valideazaCamp(camp, regex, mesaj) {
  const eroare = document.getElementById("eroare-" + camp.id);
  if (regex.test(camp.value.trim())) {
    eroare.textContent = "";
    camp.style.borderColor = "";
    return true;
  }
  eroare.textContent = mesaj;
  camp.style.borderColor = "#ff6b6b";
  return false;
}

function valideazaLive(evt) {
  const camp = evt.target;
  let regex = regexNume;
  if (camp.id === "email") {
    regex = regexEmail;
  } else if (camp.id === "telefon") {
    regex = regexTelefon;
  }
  if (camp.value === "") {
    camp.style.borderColor = "";
  } else if (regex.test(camp.value.trim())) {
    camp.style.borderColor = "#00ffaa";
  } else {
    camp.style.borderColor = "#ff6b6b";
  }
}

campNume.addEventListener("keyup", valideazaLive);
campEmail.addEventListener("keyup", valideazaLive);
campTelefon.addEventListener("keyup", valideazaLive);

function citesteBilete() {
  const text = localStorage.getItem(CHEIE_BILETE);
  if (text === null) {
    return [];
  }
  return JSON.parse(text);
}

function scrieBilete(lista) {
  localStorage.setItem(CHEIE_BILETE, JSON.stringify(lista));
}

function arataMesaj(text) {
  clearTimeout(timeoutMesaj);
  mesajBilet.textContent = text;
  timeoutMesaj = setTimeout(function () {
    mesajBilet.textContent = "";
  }, 4000);
}

function actualizeazaContor(lista) {
  const total = lista.reduce(function (suma, bilet) {
    return suma + bilet.pret;
  }, 0);
  contorBilete.textContent = "(" + lista.length + " | total " + total + " EUR)";
}

function creeazaCardBilet(bilet) {
  const card = document.createElement("div");
  card.className = "card-bilet";

  const antet = document.createElement("div");
  antet.className = "antet-bilet";

  const info = document.createElement("div");
  info.className = "info-bilet";
  const titlu = document.createElement("strong");
  titlu.textContent =
    "GH-" + String(bilet.id).slice(-6) + " | " + bilet.plecare + " → " + bilet.sosire;
  const rand = document.createElement("small");
  rand.textContent =
    bilet.zi + " " + bilet.data + ", ora " + bilet.ora + " | " + bilet.companie + " | " + bilet.pret + " EUR";
  info.appendChild(titlu);
  info.appendChild(rand);

  const anuleaza = document.createElement("button");
  anuleaza.type = "button";
  anuleaza.className = "btn-anuleaza";
  anuleaza.textContent = "Anulează bilet";

  antet.appendChild(info);
  antet.appendChild(anuleaza);

  const detalii = document.createElement("div");
  detalii.className = "detalii-bilet";
  const pNume = document.createElement("p");
  pNume.textContent = "Pasager: " + bilet.nume;
  const pEmail = document.createElement("p");
  pEmail.textContent = "Email: " + bilet.email;
  const pTelefon = document.createElement("p");
  pTelefon.textContent = "Telefon: " + bilet.telefon;
  const pObs = document.createElement("p");
  if (bilet.observatii === "") {
    pObs.textContent = "Observații: fără";
  } else {
    pObs.textContent = "Observații: " + bilet.observatii;
  }
  detalii.appendChild(pNume);
  detalii.appendChild(pEmail);
  detalii.appendChild(pTelefon);
  detalii.appendChild(pObs);

  card.appendChild(antet);
  card.appendChild(detalii);

  card.addEventListener("click", function (evt) {
    evt.currentTarget.classList.toggle("deschis");
  });

  anuleaza.addEventListener("click", function (evt) {
    evt.stopPropagation();
    const lista = citesteBilete().filter(function (element) {
      return element.id !== bilet.id;
    });
    scrieBilete(lista);
    card.remove();
    actualizeazaContor(lista);
    if (lista.length === 0) {
      afiseazaBilete();
    }
    arataMesaj("Biletul a fost anulat.");
  });

  return card;
}

function afiseazaBilete() {
  stergeCopii(listaBilete);
  const lista = citesteBilete();
  actualizeazaContor(lista);
  if (lista.length === 0) {
    const gol = document.createElement("p");
    gol.className = "mesaj-gol";
    gol.textContent = "Nu ai cumpărat niciun bilet.";
    listaBilete.appendChild(gol);
    return;
  }
  lista.forEach(function (bilet) {
    listaBilete.appendChild(creeazaCardBilet(bilet));
  });
}

formPasager.addEventListener("submit", function (evt) {
  evt.preventDefault();
  if (zborAles === null) {
    return;
  }

  const okNume = valideazaCamp(
    campNume,
    regexNume,
    "Scrie numele complet, fiecare cuvânt cu majusculă (ex: Ion Popescu).",
  );
  const okEmail = valideazaCamp(
    campEmail,
    regexEmail,
    "Email invalid (ex: ion@exemplu.ro).",
  );
  const okTelefon = valideazaCamp(
    campTelefon,
    regexTelefon,
    "Telefon invalid (ex: 0712345678 sau +40712345678).",
  );
  const okObservatii = valideazaCamp(
    campObservatii,
    regexObservatii,
    "Maximum 200 de caractere, fără < sau >.",
  );
  if (!(okNume && okEmail && okTelefon && okObservatii)) {
    return;
  }

  const bilet = {
    id: Date.now(),
    plecare: zborAles.plecare,
    sosire: zborAles.sosire,
    zi: ziAleasa,
    data: dataAleasaText,
    ora: zborAles.ora,
    companie: zborAles.companie,
    pret: zborAles.pret,
    nume: campNume.value.trim(),
    email: campEmail.value.trim(),
    telefon: campTelefon.value.trim(),
    observatii: campObservatii.value.trim(),
  };

  const lista = citesteBilete();
  lista.push(bilet);
  scrieBilete(lista);

  formPasager.reset();
  const campuri = [campNume, campEmail, campTelefon, campObservatii];
  campuri.forEach(function (camp) {
    camp.style.borderColor = "";
  });
  sectiunePasager.classList.add("ascuns");
  zborAles = null;

  const carduri = document.querySelectorAll(".card-zbor");
  carduri.forEach(function (card) {
    card.classList.remove("selectat");
  });

  afiseazaBilete();
  arataMesaj("Bilet cumpărat cu succes. Cod: GH-" + String(bilet.id).slice(-6));
});

configureazaCalendar();
incarcaZboruri();
afiseazaBilete();
