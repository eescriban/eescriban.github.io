/* ==========================================================
   jocs.js - versions en JavaScript dels meus jocs de consola
   Joc de caixes: traduccio del projecte Prova_Objectes de Java a JavaScript

   Equivalencies Java -> JS que he fet servir:
     Scanner.nextLine()   ->  <input> o botons
     System.out.println() ->  escriure al DOM (textContent)
     Random.nextInt(n)    ->  Math.floor(Math.random() * n)
     KeyListener          ->  addEventListener('keydown')
     int[][]              ->  array d'arrays
     Thread.sleep()       ->  setTimeout()
   ========================================================== */

var AUTOR = 'Enrique Escribano';   // surt al titol i als credits del joc de caixes

// Funcio per crear elements HTML de forma curta
function crea(etiqueta, classe, text) {
  var e = document.createElement(etiqueta);
  if (classe) { e.className = classe; }
  if (text !== undefined) { e.textContent = text; }
  return e;
}

function boto(text, classe, alClicar) {
  var b = crea('button', classe, text);
  b.type = 'button';
  b.addEventListener('click', alClicar);
  return b;
}


/* ==========================================================
   JOC DE CAIXES (traduccio del projecte Prova_Objectes)
   Empeny les caixes (#) fins als botons (@) per obrir la porta.
   Tot el que era a les classes Java (Pantalla, Jugador, Caixa, Forat)
   ho he posat aqui en objectes i funcions.
   ========================================================== */
var FILES = 15;   // maxF de la classe Pantalla
var COLS = 20;    // maxC

// Cada nivell: parets (les mateixes condicions que a pantallaNivellN),
// posicio inicial del jugador, caixes i forats, cel·les de la porta
// i condicio per acabar el nivell. Les posicions son [fila, columna].
var NIVELLS = [
  { // NIVELL 1
    paret: function (i, j) {
      return (i == 3 && (j < 5 || j > 9)) || (i < 3 && (j == 4 || j == 10 || j == 14)) || (i == 9 && j < 6)
        || (i > 9 && (j == 2 || j == 5)) || ((i == 10 && j > 12) || (i == 11 && j > 8 && j < 14))
        || (i > 10 && (j == 9 || j == 13));
    },
    jugador: [6, 4], caixes: [[6, 8]], forats: [[2, 6]],
    porta: [[5, 19], [6, 19], [7, 19], [8, 19]],
    fi: function (f, c) { return c == COLS - 1; }
  },
  { // NIVELL 2
    paret: function (i, j) {
      return ((i == 3 || i == 4) && (j > 2 && j < 10 && j != 6)) || ((i == 6 || i == 7) && (j > 2 && j < 6))
        || ((i == 11 || i == 12) && (j > 8 && j < 12)) || ((i == 11 && (j < 5 || j > 12)) || (j == 4 && i > 10))
        || ((j == 13 && i > 6) || (j == 14 && i < 4) || (j == 15 && (i > 3 && i < 7)))
        || ((i == 3 && j > 14) || (i == 7 && j > 12));
    },
    jugador: [9, 6], caixes: [[3, 6]], forats: [[5, 4]],
    porta: [[0, 10], [0, 11], [0, 12], [0, 13]],
    fi: function (f, c) { return f == 0; }
  },
  { // NIVELL 3
    paret: function (i, j) {
      return (j == 3) || (i == 3 && j < 14) || ((j == 6 && i < 7) || (i == 6 && j < 7))
        || (i == 10 && (j < 5 || j > 14)) || (i < 4 && (j == 9 || j == 13)) || (j == 17 && i < 11)
        || (i == 12 && j > 11) || (i == 13 && j == 12) || (i == 11 && j == 15)
        || (i == 4 && (j > 12 && j != 15));
    },
    jugador: [8, 12], caixes: [[4, 15], [6, 8]], forats: [[3, 16], [9, 4]],
    porta: [[14, 6], [14, 7], [14, 8], [14, 9]],
    fi: function (f, c) { return f == FILES - 1; }
  },
  { // NIVELL 4
    paret: function (i, j) {
      return (i == 11) || (i == 8 && (j < 6 || j > 9) && j != 12) || (i > 7 && (j == 5 || j == 10 || j == 15))
        || (j == 3 && i < 8) || (i < 4 && (j == 6 || j == 15)) || (i == 3 && (j < 7 || j > 14))
        || (i == 2 && j > 6 && j < 15);
    },
    jugador: [5, 7], caixes: [[5, 12], [5, 11]], forats: [[10, 11], [10, 14]],
    porta: [[4, 19], [5, 19], [6, 19], [7, 19]],
    fi: function (f, c) { return c == COLS - 1; }
  },
  { // NIVELL 5
    paret: function (i, j) {
      return (i == 10) || (i > 6 && (j == 4 || j == 9)) || (j == 14 && (i < 6 || i > 9))
        || (i == 7 && (j < 10 && j != 8 && j != 5)) || (i == 5 && (j > 5 && j != 8 && j != 13))
        || (i == 3 && j < 7) || (j == 6 && i < 6);
    },
    jugador: [5, 2], caixes: [[6, 8], [6, 9]], forats: [[3, 12], [9, 8]],
    porta: [[6, 19], [7, 19], [8, 19], [9, 19]],
    fi: function (f, c) { return c == COLS - 1; }
  }
];

function jocCaixes(escenari) {
  escenari.textContent = '';

  // ----- variables del joc (les "static" del Main.java) -----
  var estat = 'inici';          // 'inici', 'joc' o 'credits'
  var nivell = 0;               // 0 = nivell 1
  var jug, caixes, mapa, portaOberta;
  var moviments = 0;
  var movTotals = 0;
  var reinicis = 0;
  var bloquejat = false;        // true mentre es veu el missatge de "nivell superat"
  var cels = [];
  var hud, avis;

  var pantalla = crea('div', 'caixes');
  escenari.appendChild(pantalla);

  // ----- pantalla d'inici (msgInici) -----
  function mostrarInici() {
    estat = 'inici';
    pantalla.textContent = '';
    var tutorial = crea('div', 'caixes-text');
    tutorial.appendChild(crea('h3', '', 'Benvingut al meu increïble joc'));
    tutorial.appendChild(crea('p', '', 'Tutorial del joc:'));
    var llista = crea('ul', 'caixes-llegenda');
    llista.innerHTML = '<li><b class="cel-p">0</b>: Aquest ets tu, et pots moure amb WASD o amb les fletxes.</li>'
      + '<li><b class="cel-c">#</b>: Això són caixes, les pots moure col·lisionant amb elles.</li>'
      + '<li><b class="cel-h">@</b>: Això són botons, només es poden activar si tenen una caixa a sobre.</li>';
    tutorial.appendChild(llista);
    tutorial.appendChild(crea('p', '', 'Posa totes les caixes en els botons per obrir la porta que et permeti passar de nivell. Bona sort!'));
    tutorial.appendChild(boto('Comença (Enter)', 'btn', començar));
    pantalla.appendChild(tutorial);
  }

  function començar() {
    nivell = 0;
    movTotals = 0;
    reinicis = 0;
    construirPantalla();
    carregarNivell();
  }

  // ----- construir el tauler HTML -----
  function construirPantalla() {
    estat = 'joc';
    pantalla.textContent = '';
    var titol = crea('p', 'caixes-titol', 'Joc ' + AUTOR);
    var tauler = crea('div', 'caixes-board');
    tauler.style.gridTemplateColumns = 'repeat(' + COLS + ', 1fr)';
    cels = [];
    for (var i = 0; i < FILES * COLS; i++) {
      var c = crea('span');
      cels.push(c);
      tauler.appendChild(c);
    }
    hud = crea('p', 'caixes-hud');
    avis = crea('p', 'stage-msg');

    // botons per jugar des del mobil
    var pad = crea('div', 'pad');
    pad.append(
      boto('▲', 'pad-amunt', function () { moure(-1, 0); }),
      boto('◀', 'pad-esq', function () { moure(0, -1); }),
      boto('▼', 'pad-avall', function () { moure(1, 0); }),
      boto('▶', 'pad-dreta', function () { moure(0, 1); })
    );
    var reiniciar = boto('Reinicia el nivell (R)', 'btn btn--ghost', reiniciarNivell);
    pantalla.append(titol, tauler, hud, avis, pad, reiniciar);
  }

  // ----- carregar un nivell (posicions inicials) -----
  function carregarNivell() {
    var n = NIVELLS[nivell];
    jug = { f: n.jugador[0], c: n.jugador[1] };
    caixes = n.caixes.map(function (p) { return { f: p[0], c: p[1] }; });
    mapa = [];
    for (var i = 0; i < FILES; i++) {
      mapa[i] = [];
      for (var j = 0; j < COLS; j++) {
        var vora = (i == 0 || i == FILES - 1 || j == 0 || j == COLS - 1);
        mapa[i][j] = (vora || n.paret(i, j)) ? -1 : 0;
      }
    }
    moviments = 0;
    portaOberta = false;
    bloquejat = false;
    avis.textContent = '';
    pintar();
    escenari.focus();
  }

  function reiniciarNivell() {
    if (estat !== 'joc' || bloquejat) { return; }
    reinicis++;
    carregarNivell();
  }

  // ----- col·lisions -----
  function enPorta(f, c) {
    return NIVELLS[nivell].porta.some(function (p) { return p[0] === f && p[1] === c; });
  }

  function esParet(f, c) {
    if (f < 0 || f >= FILES || c < 0 || c >= COLS) { return true; }
    if (portaOberta && enPorta(f, c)) { return false; }
    return mapa[f][c] === -1;
  }

  function caixaA(f, c) {
    for (var i = 0; i < caixes.length; i++) {
      if (caixes[i].f === f && caixes[i].c === c) { return caixes[i]; }
    }
    return null;
  }

  function sobreForat(f, c) {
    return NIVELLS[nivell].forats.some(function (h) { return h[0] === f && h[1] === c; });
  }

  // ----- moure el jugador (moureJugador + colisioCaixa) -----
  function moure(df, dc) {
    if (estat !== 'joc' || bloquejat) { return; }
    var nf = jug.f + df;
    var nc = jug.c + dc;
    if (esParet(nf, nc)) { return; }

    var caixa = caixaA(nf, nc);
    if (caixa) {
      var bf = nf + df;
      var bc = nc + dc;
      // la caixa no es pot empenyar contra una paret ni contra l'altra caixa
      if (esParet(bf, bc) || caixaA(bf, bc)) { return; }
      caixa.f = bf;
      caixa.c = bc;
    }
    jug.f = nf;
    jug.c = nc;
    moviments++;

    // la porta s'obre quan totes les caixes estan sobre un forat
    portaOberta = caixes.every(function (cx) { return sobreForat(cx.f, cx.c); });
    pintar();

    if (NIVELLS[nivell].fi(jug.f, jug.c)) { acabarNivell(); }
  }

  // ----- dibuixar (imprimirPantalla) -----
  function pintar() {
    for (var i = 0; i < FILES; i++) {
      for (var j = 0; j < COLS; j++) {
        var cel = cels[i * COLS + j];
        var text = '·';
        var classe = 'cel-v';
        var caixa = caixaA(i, j);
        if (jug.f === i && jug.c === j) { text = '0'; classe = 'cel-p'; }
        else if (caixa) { text = '#'; classe = sobreForat(i, j) ? 'cel-cv' : 'cel-c'; }
        else if (sobreForat(i, j)) { text = '@'; classe = 'cel-h'; }
        else if (esParet(i, j)) { text = '#'; classe = 'cel-w'; }
        else if (i == 0 || i == FILES - 1 || j == 0 || j == COLS - 1) { classe = 'cel-vv'; }
        cel.textContent = text;
        cel.className = classe;
      }
    }
    hud.innerHTML = 'Moviments: <b class="' + (moviments > 50 ? 'molts' : '') + '">' + moviments
      + '</b> &nbsp; Nivell actual: <b>' + (nivell + 1) + '</b> &nbsp; <span class="hint">R per reiniciar</span>';
  }

  // ----- passar de nivell -----
  function acabarNivell() {
    movTotals += moviments;
    if (nivell === NIVELLS.length - 1) {
      mostrarCredits();
      return;
    }
    bloquejat = true;
    avis.textContent = 'ENHORABONA!! T\'has passat el nivell ' + (nivell + 1) + '! Començant el nivell ' + (nivell + 2) + '...';
    setTimeout(function () {
      nivell++;
      carregarNivell();
    }, 1800);
  }

  // ----- credits (credits()) -----
  function mostrarCredits() {
    estat = 'credits';
    pantalla.textContent = '';
    var c = crea('div', 'caixes-text');
    c.appendChild(crea('h3', '', 'ENHORABONA!! T\'has passat el joc!!'));
    c.appendChild(crea('p', '', 'Espero que t\'hagi agradat.'));
    var llista = crea('ul', 'caixes-llegenda');
    llista.innerHTML = '<li><b>Programador:</b> ' + AUTOR + '</li>'
      + '<li><b>Artista:</b> ' + AUTOR + '</li>'
      + '<li><b>Moviments totals realitzats:</b> ' + movTotals + '</li>'
      + '<li><b>Reintents utilitzats:</b> ' + reinicis + '</li>';
    c.appendChild(llista);
    c.appendChild(crea('p', '', 'Gràcies per jugar!'));
    c.appendChild(boto('Torna a jugar', 'btn', mostrarInici));
    pantalla.appendChild(c);
  }

  // ----- teclat (el KeyListener de Java) -----
  escenari.onkeydown = function (e) {
    var k = e.key;
    var tecles = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'];
    if (estat === 'joc' && tecles.indexOf(k) >= 0) { e.preventDefault(); }   // que no faci scroll

    if (estat === 'inici') {
      if (k === 'Enter' && e.target === escenari) { començar(); }
      return;
    }
    if (estat !== 'joc') { return; }

    if (k === 'w' || k === 'W' || k === 'ArrowUp') { moure(-1, 0); }
    else if (k === 's' || k === 'S' || k === 'ArrowDown') { moure(1, 0); }
    else if (k === 'a' || k === 'A' || k === 'ArrowLeft') { moure(0, -1); }
    else if (k === 'd' || k === 'D' || k === 'ArrowRight') { moure(0, 1); }
    else if (k === 'r' || k === 'R') { reiniciarNivell(); }
    else if (k === 'y' || k === 'Y') { if (!bloquejat) { acabarNivell(); } }   // tecla de proves (com a Java)
  };

  escenari.tabIndex = 0;
  mostrarInici();
  escenari.focus();
}


/* ==========================================================
   Botons "Jugar": obren l'escenari i arrenquen el joc
   ========================================================== */
var JOCS = {
  caixes: jocCaixes
};

document.querySelectorAll('[data-joc]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var id = btn.dataset.joc;
    var escenari = document.getElementById('escenari-' + id);
    escenari.hidden = false;
    JOCS[id](escenari);
    escenari.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    btn.textContent = 'Reinicia el joc';
  });
});
