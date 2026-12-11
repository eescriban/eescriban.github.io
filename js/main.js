/* main.js - JavaScript de la web
   1. menu del mobil  2. imatge ampliada de la galeria  3. formulari */

// 1. Menu del mobil: el boto mostra/amaga la llista
var boto = document.querySelector('.nav-toggle');
var llista = document.getElementById('menu-llista');
if (boto) {
  boto.addEventListener('click', function () {
    llista.classList.toggle('open');
    boto.setAttribute('aria-expanded', llista.classList.contains('open'));
  });
}

// 2. Galeria: en fer clic a una imatge s'obre en gran
var visor = document.getElementById('visor');
if (visor) {
  var botons = document.querySelectorAll('.gallery__btn');
  for (var i = 0; i < botons.length; i++) {
    botons[i].addEventListener('click', function () {
      var img = this.querySelector('img');
      visor.querySelector('img').src = img.src;
      visor.querySelector('img').alt = img.alt;
      visor.querySelector('figcaption').textContent = img.alt;
      visor.showModal();
    });
  }
  // tancar amb el boto o clicant fora
  visor.addEventListener('click', function (e) {
    if (e.target === visor || e.target.classList.contains('viewer__close')) {
      visor.close();
    }
  });
}

// 3. Formulari (demostratiu: no s'envia res)
var form = document.getElementById('form-contacte');
if (form) {
  var estat = document.getElementById('form-estat');
  var missatge = document.getElementById('missatge');
  var comptador = document.getElementById('comptador');

  missatge.addEventListener('input', function () {
    comptador.textContent = missatge.value.length + ' / 500';
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    estat.textContent = 'Dades correctes! (Formulari demostratiu: el missatge no s\'ha enviat de veritat.)';
    form.reset();
    comptador.textContent = '0 / 500';
  });
}
