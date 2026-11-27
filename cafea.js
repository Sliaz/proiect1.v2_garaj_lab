const formular = document.getElementById("form-cafea");
const butonPrepara = document.getElementById("btn-prepara");
const butonAleator = document.getElementById("btn-aleator");
const campCantitate = document.getElementById("cantitate");
const campTemperatura = document.getElementById("temperatura");
const campZahar = document.getElementById("zahar");
const campExtraShot = document.getElementById("extra-shot");
const valTemperatura = document.getElementById("val-temperatura");
const valZahar = document.getElementById("val-zahar");
const mesajForm = document.getElementById("mesaj-form");
const ecran = document.querySelector(".ecran-terminal");
const titluEcran = document.getElementById("titlu-ecran");
const textStatus = document.getElementById("text-status");
const bara = document.getElementById("bara-umplere");
const procent = document.getElementById("procent");
const detalii = document.getElementsByClassName("detalii-sistem")[0];
const randuriDetalii = detalii.getElementsByTagName("p");

const clasePasi = ["pas-macinare", "pas-incalzire", "pas-extractie"];
const titluriPasi = ["MĂCINARE BOABE", "ÎNCĂLZIRE APĂ", "EXTRACȚIE CAFEA"];
const textePasi = [
  "Măcinare boabe...",
  "Încălzire apă...",
  "Extracție cafea...",
];
const starePasi = ["MĂCINARE", "ÎNCĂLZIRE", "EXTRACȚIE"];
const presiunePasi = ["1 BAR", "3 BAR", "9 BAR"];

let cronometru = null;
let timeoutRevenire = null;
let pasCurent = -1;

function citesteComanda() {
  const tip = document.querySelector('input[name="tip"]:checked');
  const intensitate = document.querySelector('input[name="intensitate"]:checked');
  const boabe = document.getElementById("boabe");
  const marime = document.getElementById("marime");
  return {
    tip: tip.parentNode.textContent.trim(),
    intensitate: intensitate.parentNode.textContent.trim(),
    boabe: boabe.options[boabe.selectedIndex].text,
    marime: marime.options[marime.selectedIndex].text,
    cantitate: parseInt(campCantitate.value, 10),
    temperatura: parseInt(campTemperatura.value, 10),
    zahar: parseInt(campZahar.value, 10),
    extraShot: campExtraShot.checked,
  };
}

function seteazaPas(index, comanda) {
  for (let i = 0; i < clasePasi.length; i++) {
    ecran.classList.remove(clasePasi[i]);
  }
  ecran.classList.add(clasePasi[index]);

  let temperaturaAfisata = 25;
  if (index === 1) {
    temperaturaAfisata = Math.round((25 + comanda.temperatura) / 2);
  } else if (index === 2) {
    temperaturaAfisata = comanda.temperatura;
  }

  titluEcran.textContent = "ETAPA " + (index + 1) + "/3: " + titluriPasi[index];
  textStatus.textContent = textePasi[index];
  randuriDetalii[0].textContent = "STARE: " + starePasi[index];
  randuriDetalii[1].textContent = "PRESIUNE: " + presiunePasi[index];
  randuriDetalii[2].textContent = "TEMPERATURĂ: " + temperaturaAfisata + "°C";
}

function reseteazaEcran() {
  for (let i = 0; i < clasePasi.length; i++) {
    ecran.classList.remove(clasePasi[i]);
  }
  ecran.classList.remove("lucreaza");
  ecran.classList.remove("gata");
  document.body.classList.remove("in-lucru");

  titluEcran.textContent = "SYSTEM READY";
  textStatus.textContent = "Așteptare comandă operator...";
  randuriDetalii[0].textContent = "STARE: ONLINE";
  randuriDetalii[1].textContent = "PRESIUNE: 9 BAR";
  randuriDetalii[2].textContent = "TEMPERATURĂ: 92°C";
  bara.style.width = "0%";
  procent.textContent = "";

  butonPrepara.disabled = false;
  butonAleator.disabled = false;
}

function terminaPreparare(comanda) {
  for (let i = 0; i < clasePasi.length; i++) {
    ecran.classList.remove(clasePasi[i]);
  }
  ecran.classList.remove("lucreaza");
  ecran.classList.add("gata");

  let descriere =
    comanda.cantitate + " x " + comanda.tip + " (" + comanda.marime + ")";
  if (comanda.extraShot) {
    descriere += " cu extra shot";
  }
  descriere += ", zahăr: " + comanda.zahar;

  titluEcran.textContent = "BĂUTURA ESTE GATA";
  textStatus.textContent = descriere + ". Servește-te!";
  randuriDetalii[0].textContent = "STARE: GATA";
  randuriDetalii[1].textContent = "PRESIUNE: 0 BAR";
  randuriDetalii[2].textContent = "TEMPERATURĂ: " + comanda.temperatura + "°C";

  timeoutRevenire = setTimeout(reseteazaEcran, 5000);
}

function pornestePreparare(comanda) {
  clearTimeout(timeoutRevenire);
  butonPrepara.disabled = true;
  butonAleator.disabled = true;
  document.body.classList.add("in-lucru");
  ecran.classList.remove("gata");
  ecran.classList.add("lucreaza");

  const crestere = Math.max(1, 4 - comanda.cantitate);
  let progres = 0;
  pasCurent = -1;
  bara.style.width = "0%";
  procent.textContent = "0%";

  cronometru = setInterval(function () {
    progres = progres + crestere;
    if (progres > 100) {
      progres = 100;
    }
    bara.style.width = progres + "%";
    procent.textContent = progres + "%";

    let pas = 2;
    if (progres < 34) {
      pas = 0;
    } else if (progres < 67) {
      pas = 1;
    }
    if (pas !== pasCurent) {
      pasCurent = pas;
      seteazaPas(pas, comanda);
    }

    if (progres === 100) {
      clearInterval(cronometru);
      terminaPreparare(comanda);
    }
  }, 100);
}

function comandaAleatoare() {
  const tipuri = document.getElementsByName("tip");
  tipuri[Math.floor(Math.random() * tipuri.length)].checked = true;

  const intensitati = document.getElementsByName("intensitate");
  intensitati[Math.floor(Math.random() * intensitati.length)].checked = true;

  const boabe = document.getElementById("boabe");
  boabe.selectedIndex = Math.floor(Math.random() * boabe.options.length);

  const marime = document.getElementById("marime");
  marime.selectedIndex = Math.floor(Math.random() * marime.options.length);

  campCantitate.value = Math.floor(Math.random() * 5) + 1;
  campTemperatura.value = Math.floor(Math.random() * 31) + 70;
  campZahar.value = Math.floor(Math.random() * 6);
  campExtraShot.checked = Math.random() > 0.5;

  valTemperatura.textContent = campTemperatura.value;
  valZahar.textContent = campZahar.value;
}

formular.addEventListener("submit", function (evt) {
  evt.preventDefault();
  mesajForm.textContent = "";
  const comanda = citesteComanda();
  if (isNaN(comanda.cantitate) || comanda.cantitate < 1 || comanda.cantitate > 5) {
    mesajForm.textContent = "Cantitatea trebuie să fie între 1 și 5 pahare.";
    campCantitate.style.borderColor = "#ff6b6b";
    return;
  }
  campCantitate.style.borderColor = "";
  pornestePreparare(comanda);
});

butonAleator.addEventListener("click", comandaAleatoare);

campTemperatura.addEventListener("input", function (evt) {
  valTemperatura.textContent = evt.target.value;
});

campZahar.addEventListener("input", function (evt) {
  valZahar.textContent = evt.target.value;
});

campCantitate.addEventListener("keydown", function (evt) {
  const interzise = ["e", "E", "+", "-", "."];
  if (interzise.includes(evt.key)) {
    evt.preventDefault();
  }
});

const grupuri = document.querySelectorAll(".grup-optiune");
grupuri.forEach(function (grup) {
  grup.addEventListener("mouseover", function (evt) {
    evt.currentTarget.style.borderColor = "var(--verde)";
  });
  grup.addEventListener("mouseout", function (evt) {
    evt.currentTarget.style.borderColor = "";
  });
});
