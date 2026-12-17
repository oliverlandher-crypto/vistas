// Menú móvil, año del pie y visor de la galería. Sin dependencias.
(function () {
  var boton = document.getElementById('menu-boton');
  var nav = document.getElementById('menu');
  if (boton && nav) {
    boton.addEventListener('click', function () {
      var abierto = nav.classList.toggle('abierto');
      boton.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('abierto');
        boton.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Visor: sin JavaScript cada foto abre su archivo; con JavaScript se amplía en un cuadro de diálogo.
  var visor = document.getElementById('visor');
  if (!visor || typeof visor.showModal !== 'function') return;
  var fotos = [].slice.call(document.querySelectorAll('.galeria__item'));
  var contenedor = document.getElementById('visor-imagen');
  var pie = document.getElementById('visor-pie');
  var actual = 0;

  function mostrar(i) {
    actual = (i + fotos.length) % fotos.length;
    var miniatura = fotos[actual].querySelector('img');
    var grande = document.createElement('img');
    grande.src = fotos[actual].getAttribute('href');
    grande.alt = miniatura.alt;
    grande.width = miniatura.getAttribute('width');
    grande.height = miniatura.getAttribute('height');
    contenedor.textContent = '';
    contenedor.appendChild(grande);
    pie.textContent = miniatura.alt + ' (' + (actual + 1) + ' de ' + fotos.length + ')';
  }

  fotos.forEach(function (foto, i) {
    foto.addEventListener('click', function (e) {
      e.preventDefault();
      mostrar(i);
      visor.showModal();
    });
  });
  document.getElementById('visor-cerrar').addEventListener('click', function () { visor.close(); });
  document.getElementById('visor-anterior').addEventListener('click', function () { mostrar(actual - 1); });
  document.getElementById('visor-siguiente').addEventListener('click', function () { mostrar(actual + 1); });
  visor.addEventListener('click', function (e) { if (e.target === visor) visor.close(); });
  visor.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') mostrar(actual - 1);
    if (e.key === 'ArrowRight') mostrar(actual + 1);
  });
})();

(function () {
  var anio = document.getElementById('anio');
  if (anio) anio.textContent = new Date().getFullYear();
})();

// Formulario breve antes de abrir WhatsApp: el mensaje llega completo a la clínica.
(function () {
  var TEL = '524411009302';
  var SERV = ['Consulta general', 'Consulta de especialidad', 'Laboratorio / análisis clínicos', 'Estudios de imagen (ultrasonido, rayos X, electrocardiograma)', 'Control de embarazo', 'Hospitalización, parto o cirugía', 'Otro'];
  var PISTA = { 'consulta general': 'Consulta general', 'laboratorio': 'Laboratorio / análisis clínicos', 'imagen': 'Estudios de imagen (ultrasonido, rayos X, electrocardiograma)', 'hospitalización': 'Hospitalización, parto o cirugía' };
  var d = document.createElement('dialog');
  d.className = 'cita-form';
  d.setAttribute('aria-labelledby', 'cf-titulo');
  d.innerHTML =
    '<form method="dialog" novalidate>' +
    '<div class="cf-cabeza"><h2 id="cf-titulo">Agendar por WhatsApp</h2><button type="button" class="cf-cerrar" aria-label="Cerrar">✕</button></div>' +
    '<p class="cf-intro">Llene estos datos y se abrirá WhatsApp con su mensaje listo. Solo tiene que enviarlo.</p>' +
    '<p class="cf-urgencia">¿Es una urgencia? No llene esto: <a href="tel:+524411009302">llame al 441 100 9302</a>.</p>' +
    '<label>Nombre del paciente<input name="nombre" autocomplete="name" required maxlength="80"></label>' +
    '<label>¿Para qué es la cita?<select name="servicio">' + SERV.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></label>' +
    '<label class="cf-esp"><b>Especialidad o médico <span>(opcional)</span></b><input name="especialidad" maxlength="80" placeholder="Ej.: pediatría, ginecología"></label>' +
    '<fieldset><legend>Sucursal</legend><div class="cf-opciones">' +
    '<label><input type="radio" name="sucursal" value="Tequisquiapan" checked> Tequisquiapan</label>' +
    '<label><input type="radio" name="sucursal" value="Cadereyta"> Cadereyta</label>' +
    '<label><input type="radio" name="sucursal" value="Cualquiera, la que tenga lugar primero"> Cualquiera</label></div></fieldset>' +
    '<div class="cf-fila"><label>Día que le acomoda<input type="date" name="dia"></label>' +
    '<label>Horario<select name="horario"><option>Cualquier hora</option><option>Mañana</option><option>Tarde</option><option>Noche</option></select></label></div>' +
    '<label><b>Comentario <span>(opcional)</span></b><textarea name="comentario" rows="2" maxlength="200" placeholder="Algo que deba saber la clínica"></textarea></label>' +
    '<p class="cf-error" role="alert" hidden>Escriba el nombre del paciente.</p>' +
    '<button type="submit" class="boton boton--wa cf-enviar">Continuar en WhatsApp</button>' +
    '<p class="cf-nota">La clínica le confirma la hora por WhatsApp.</p>' +
    '</form>';
  document.body.appendChild(d);
  if (typeof d.showModal !== 'function') return;
  var f = d.querySelector('form'), E = f.elements, err = d.querySelector('.cf-error'), tit = d.querySelector('#cf-titulo');
  var hoy = new Date(); hoy.setMinutes(hoy.getMinutes() - hoy.getTimezoneOffset()); E.dia.min = hoy.toISOString().slice(0, 10);
  var modo = 'cita', promo = '';
  function abrir(a) {
    var txt = (a.textContent || '').toLowerCase(), raw = decodeURIComponent((a.getAttribute('href').split('text=')[1] || ''));
    f.reset(); err.hidden = true; modo = 'cita'; tit.textContent = 'Agendar por WhatsApp';
    Object.keys(PISTA).forEach(function (k) { if (txt.indexOf('agendar') > -1 && txt.indexOf(k) > -1) E.servicio.value = PISTA[k]; });
    if (a.dataset.servicio) E.servicio.value = a.dataset.servicio;
    promo = a.dataset.promo || '';
    if (/especialista/i.test(raw)) { modo = 'especialista'; tit.textContent = 'Preguntar por un especialista'; E.servicio.value = 'Consulta de especialidad'; }
    d.showModal();
    (modo === 'especialista' ? E.especialidad : E.nombre).focus();
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://wa.me/' + TEL + '"]');
    if (!a || a.hasAttribute('data-directo')) return;
    e.preventDefault(); abrir(a);
  });
  d.querySelector('.cf-cerrar').addEventListener('click', function () { d.close(); });
  d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var nombre = E.nombre.value.trim();
    if (!nombre) { err.hidden = false; E.nombre.focus(); return; }
    var dia = '';
    if (E.dia.value) { var p = E.dia.value.split('-'); dia = new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }); }
    var l = [modo === 'especialista' ? 'Hola, quisiera saber qué día atiende un especialista y agendar una cita.' : 'Hola, vi su página y quisiera agendar una cita.',
      'Paciente: ' + nombre,
      'Servicio: ' + E.servicio.value + (E.especialidad.value.trim() ? ' (' + E.especialidad.value.trim() + ')' : ''),
      'Sucursal: ' + f.querySelector('input[name=sucursal]:checked').value,
      'Día: ' + (dia || 'el que tengan disponible') + ', ' + E.horario.value.toLowerCase()];
    if (promo) l.splice(1, 0, 'Promoción: ' + promo);
    if (E.comentario.value.trim()) l.push('Comentario: ' + E.comentario.value.trim());
    window.open('https://wa.me/' + TEL + '?text=' + encodeURIComponent(l.join('\n')), '_blank', 'noopener');
    d.close();
  });
})();
