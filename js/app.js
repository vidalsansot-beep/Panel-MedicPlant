/* ==========================================================
   app.js - Logica del Panel de control MedicPlant (jQuery)
   Secciones:
     1. Utilidades de formato
     2. Animacion de contadores (efecto jQuery animate)
     3. Navegacion entre vistas (fadeOut / fadeIn)
     4. Vista Ventas (grafica, filtros, eventos de mouse)
     5. Vista Inventario (busqueda keyup, orden, exportar)
     6. Vista Empleados (busqueda keyup, detalle)
     7. Eventos de teclado globales (keydown)
     8. Menu movil (slideToggle) e inicializacion
   ========================================================== */

$(document).ready(function () {

  /* ---------------------------------------------------------
     1. UTILIDADES DE FORMATO
     --------------------------------------------------------- */
  function dinero(n) {
    return Number(n).toLocaleString('es-MX', {
      style: 'currency', currency: 'MXN', maximumFractionDigits: 0
    });
  }
  function numero(n) { return Math.round(n).toLocaleString('es-MX'); }

  function formatear(valor, tipo) {
    if (tipo === 'dinero') { return dinero(valor); }
    if (tipo === 'porcentaje') { return valor.toFixed(1) + '%'; }
    return numero(valor);
  }

  /* ---------------------------------------------------------
     2. ANIMACION DE CONTADORES
     Cuenta desde 0 hasta el valor final con $.animate()
     --------------------------------------------------------- */
  function animarContador($el, final) {
    var tipo = $el.data('tipo');
    $({ n: 0 }).animate({ n: final }, {
      duration: 900,
      step: function () { $el.text(formatear(this.n, tipo)); },
      complete: function () { $el.text(formatear(final, tipo)); }
    });
  }

  /* Tooltip compartido: eventos mouseenter / mousemove / mouseleave */
  var $tooltip = $('#tooltip');
  function activarTooltip($elementos, textoFn) {
    $elementos
      .on('mouseenter', function () {
        $tooltip.html(textoFn($(this))).stop(true, true).fadeIn(120);
      })
      .on('mousemove', function (e) {
        $tooltip.css({ top: e.pageY - 40, left: e.pageX + 12 });
      })
      .on('mouseleave', function () {
        $tooltip.stop(true, true).fadeOut(100);
      });
  }

  /* Fecha en la barra superior */
  $('#fecha').text(new Date().toLocaleDateString('es-MX', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  }));

  /* ---------------------------------------------------------
     3. NAVEGACION ENTRE VISTAS
     Transicion: fadeOut de la vista actual y fadeIn de la nueva
     --------------------------------------------------------- */
  var vistaActual = 'ventas';
  var renderizar = {};   // se llena mas abajo: renderizar.ventas(), etc.

  function cambiarVista(nombre) {
    if (nombre === vistaActual) { return; }
    $('.nav-btn').removeClass('activo');
    $('.nav-btn[data-vista="' + nombre + '"]').addClass('activo');

    $('.vista:visible').stop(true, true).fadeOut(200, function () {
      $('#vista-' + nombre).removeClass('oculto').hide().fadeIn(400);
      renderizar[nombre]();
    });
    vistaActual = nombre;

    // En movil se cierra el menu despues de elegir
    if ($(window).width() <= 768) { $('#menu').slideUp(200); }
  }

  // Evento click en el menu
  $('.nav-btn').on('click', function () {
    cambiarVista($(this).data('vista'));
  });

  /* ---------------------------------------------------------
     4. VISTA VENTAS
     --------------------------------------------------------- */
  var mesSeleccionado = null;

  function datosVentas() {
    var meses = parseInt($('#filtro-periodo').val(), 10);
    var canal = $('#filtro-canal').val();
    var porMes = DATOS.ventas.slice(-meses).map(function (m) {
      var total = canal === 'Todos' ? m.Consultorio + m.Tienda + m.Online : m[canal];
      // Los pedidos se reparten segun la participacion de el canal
      var parte = total / (m.Consultorio + m.Tienda + m.Online);
      return { mes: m.mes, total: total, pedidos: Math.round(m.pedidos * parte), orig: m };
    });
    return porMes;
  }

  function renderVentas() {
    var datos = datosVentas();
    var total = 0, pedidos = 0;
    datos.forEach(function (d) { total += d.total; pedidos += d.pedidos; });

    // Crecimiento: ultimo mes contra el primero del periodo
    var crec = ((datos[datos.length - 1].total / datos[0].total) - 1) * 100;

    animarContador($('#kpi-total'), total);
    animarContador($('#kpi-pedidos'), pedidos);
    animarContador($('#kpi-ticket'), total / pedidos);
    animarContador($('#kpi-crec'), crec);

    // ----- Grafica de barras -----
    var max = Math.max.apply(null, datos.map(function (d) { return d.total; }));
    var $g = $('#grafica-ventas').empty();
    datos.forEach(function (d, i) {
      var $col = $('<div class="col"></div>').data('indice', i);
      $col.append('<div class="barra"></div>');
      $col.append('<span class="etiqueta">' + d.mes + '</span>');
      $g.append($col);
      // Animacion al cargar: la barra crece con animate()
      $col.find('.barra').delay(i * 60).animate({ height: (d.total / max * 210) + 'px' }, 600);
    });

    // Eventos de mouse: hover (tooltip) y click (detalle)
    var $cols = $g.find('.col');
    activarTooltip($cols, function ($c) {
      var d = datos[$c.data('indice')];
      return '<b>' + d.mes + '</b>: ' + dinero(d.total);
    });
    $cols.on('click', function () {
      var d = datos[$(this).data('indice')];
      $cols.removeClass('seleccionada');
      $(this).addClass('seleccionada');
      mostrarDetalleVentas(d);
    });

    // ----- Categorías -----
    var $c = $('#grafica-categorias').empty();
    DATOS.categorias.forEach(function (cat) {
      var monto = total * cat.parte;
      var $f = $('<div class="fila"></div>').data('texto',
        '<b>' + cat.nombre + '</b>: ' + dinero(monto) + ' (' + Math.round(cat.parte * 100) + '%)');
      $f.append('<div class="fila-texto"><span>' + cat.nombre + '</span><span>' + dinero(monto) + '</span></div>');
      $f.append('<div class="pista"><div class="relleno"></div></div>');
      $c.append($f);
      $f.find('.relleno').animate({ width: (cat.parte * 100 / 0.4 * 1) + '%' }, 700);
    });
    activarTooltip($c.find('.fila'), function ($f) { return $f.data('texto'); });

    $('#detalle-ventas').hide();
    mesSeleccionado = null;
  }

  function mostrarDetalleVentas(d) {
    var o = d.orig;
    var html = '<h4>Detalle de ' + d.mes + '</h4><ul>' +
      '<li>Consultorio: <b>' + dinero(o.Consultorio) + '</b></li>' +
      '<li>Tienda: <b>' + dinero(o.Tienda) + '</b></li>' +
      '<li>En línea: <b>' + dinero(o.Online) + '</b></li>' +
      '<li>Ventas del mes: <b>' + numero(o.pedidos) + '</b></li></ul>';
    var $d = $('#detalle-ventas');
    // slideUp / slideDown para refrescar el contenido con efecto
    if ($d.is(':visible')) {
      $d.stop(true, true).slideUp(150, function () { $d.html(html).slideDown(250); });
    } else {
      $d.html(html).slideDown(300);
    }
  }
  renderizar.ventas = renderVentas;

  // Panel de filtros: slideToggle
  $('#btn-filtros').on('click', function () { $('#panel-filtros').stop(true, true).slideToggle(250); });
  $('#filtro-periodo, #filtro-canal').on('change', renderVentas);

  /* ---------------------------------------------------------
     5. VISTA INVENTARIO
     --------------------------------------------------------- */
  var orden = { col: 'id', asc: true };

  function estadoProducto(p) {
    if (p.stock === 0) { return 'agotado'; }
    if (p.stock < p.minimo) { return 'bajo'; }
    return 'ok';
  }
  var textoEstado = { ok: 'Disponible', bajo: 'Bajo stock', agotado: 'Agotado' };

  function inventarioFiltrado() {
    var q = $('#buscar-inv').val().toLowerCase().trim();
    var est = $('#filtro-estado').val();
    var lista = DATOS.inventario.filter(function (p) {
      var coincide = (p.producto + ' ' + p.categoria + ' ' + p.id).toLowerCase().indexOf(q) !== -1;
      var okEstado = est === 'todos' || estadoProducto(p) === est;
      return coincide && okEstado;
    });
    lista.sort(function (a, b) {
      var x = orden.col === 'estado' ? estadoProducto(a) : a[orden.col];
      var y = orden.col === 'estado' ? estadoProducto(b) : b[orden.col];
      if (x < y) { return orden.asc ? -1 : 1; }
      if (x > y) { return orden.asc ? 1 : -1; }
      return 0;
    });
    return lista;
  }

  function pintarTablaInventario() {
    var lista = inventarioFiltrado();
    var $tb = $('#tabla-inv tbody').empty();
    lista.forEach(function (p) {
      var e = estadoProducto(p);
      $tb.append(
        '<tr data-id="' + p.id + '"><td>' + p.id + '</td><td>' + p.producto + '</td><td>' + p.categoria +
        '</td><td>' + p.stock + '</td><td>' + dinero(p.precio) +
        '</td><td><span class="etiqueta-estado estado-' + e + '">' + textoEstado[e] + '</span></td></tr>'
      );
    });
    $('#sin-resultados-inv').toggleClass('oculto', lista.length > 0);
    $('#detalle-inv').hide();
  }

  function renderInventario() {
    var inv = DATOS.inventario;
    var valor = 0, bajos = 0;
    inv.forEach(function (p) {
      valor += p.stock * p.precio;
      if (estadoProducto(p) !== 'ok') { bajos++; }
    });
    animarContador($('#kpi-productos'), inv.length);
    animarContador($('#kpi-valor'), valor);
    animarContador($('#kpi-bajo'), bajos);

    // Alerta automatica de productos por reabastecer
    var nombres = inv.filter(function (p) { return estadoProducto(p) !== 'ok'; })
      .map(function (p) { return p.producto; });
    if (nombres.length) {
      $('#alerta-stock')
        .html('<b>Atención:</b> ' + nombres.length + ' productos requieren reabastecimiento: ' + nombres.join(', ') + '.')
        .hide().removeClass('oculto').fadeIn(600);
    }
    pintarTablaInventario();
  }
  renderizar.inventario = renderInventario;

  // Evento keyup: filtra mientras se escribe
  $('#buscar-inv').on('keyup', pintarTablaInventario);
  $('#filtro-estado').on('change', pintarTablaInventario);

  // Ordenar al hacer clic en el encabezado
  $('#tabla-inv th').on('click', function () {
    var col = $(this).data('col');
    orden.asc = (orden.col === col) ? !orden.asc : true;
    orden.col = col;
    $('#tabla-inv th').removeClass('asc desc');
    $(this).addClass(orden.asc ? 'asc' : 'desc');
    pintarTablaInventario();
  });

  // Click en una fila: muestra detalle con fadeIn
  $('#tabla-inv tbody').on('click', 'tr', function () {
    var id = $(this).data('id');
    var p = DATOS.inventario.filter(function (x) { return x.id === id; })[0];
    $('#tabla-inv tr').removeClass('seleccionada');
    $(this).addClass('seleccionada');
    $('#detalle-inv').hide().html(
      '<h4>' + p.producto + ' (' + p.id + ')</h4><ul>' +
      '<li>Stock actual: <b>' + p.stock + '</b></li>' +
      '<li>Stock mínimo: <b>' + p.minimo + '</b></li>' +
      '<li>Valor en bodega: <b>' + dinero(p.stock * p.precio) + '</b></li>' +
      '<li>Estado: <b>' + textoEstado[estadoProducto(p)] + '</b></li></ul>'
    ).fadeIn(400);
  });

  // Exportar la tabla filtrada a CSV
  $('#btn-exportar').on('click', function () {
    var filas = [['ID', 'Producto', 'Categoría', 'Stock', 'Precio', 'Estado']];
    inventarioFiltrado().forEach(function (p) {
      filas.push([p.id, p.producto, p.categoria, p.stock, p.precio, textoEstado[estadoProducto(p)]]);
    });
    var csv = filas.map(function (f) { return f.join(','); }).join('\n');
    var blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'inventario.csv';
    a.click();
  });

  /* ---------------------------------------------------------
     6. VISTA EMPLEADOS
     --------------------------------------------------------- */
  function colorRend(r) { return r >= 90 ? '#16a34a' : (r >= 75 ? '#1d4ed8' : '#d97706'); }

  function pintarEmpleados() {
    var q = $('#buscar-emp').val().toLowerCase().trim();
    var lista = DATOS.empleados.filter(function (e) {
      return (e.nombre + ' ' + e.area).toLowerCase().indexOf(q) !== -1;
    }).sort(function (a, b) { return b.rendimiento - a.rendimiento; });

    var $l = $('#lista-empleados').empty();
    lista.forEach(function (e) {
      var $f = $('<div class="emp"></div>').data('id', e.id);
      $f.append('<span><b>' + e.nombre + '</b></span><span class="area">' + e.area + '</span>');
      $f.append('<div class="pista"><div class="relleno" style="background:' + colorRend(e.rendimiento) + '"></div></div>');
      $f.append('<span class="num">' + e.rendimiento + '%</span>');
      $l.append($f);
      $f.find('.relleno').animate({ width: e.rendimiento + '%' }, 700);
    });
    $('#sin-resultados-emp').toggleClass('oculto', lista.length > 0);
    $('#detalle-emp').hide();

    activarTooltip($l.find('.emp'), function ($f) {
      var e = buscarEmpleado($f.data('id'));
      return '<b>' + e.nombre + '</b> · Meta: ' + e.meta + '%';
    });
  }

  function buscarEmpleado(id) {
    return DATOS.empleados.filter(function (e) { return e.id === id; })[0];
  }

  function renderEmpleados() {
    var emp = DATOS.empleados, r = 0, a = 0, mejor = emp[0];
    emp.forEach(function (e) {
      r += e.rendimiento; a += e.asistencia;
      if (e.rendimiento > mejor.rendimiento) { mejor = e; }
    });
    animarContador($('#kpi-rend'), r / emp.length);
    animarContador($('#kpi-asist'), a / emp.length);
    $('#kpi-mejor').hide().text(mejor.nombre).fadeIn(900);
    pintarEmpleados();
  }
  renderizar.empleados = renderEmpleados;

  $('#buscar-emp').on('keyup', pintarEmpleados);

  $('#lista-empleados').on('click', '.emp', function () {
    var e = buscarEmpleado($(this).data('id'));
    $('.emp').removeClass('seleccionada');
    $(this).addClass('seleccionada');
    $('#detalle-emp').hide().html(
      '<h4>' + e.nombre + ' - ' + e.area + '</h4><ul>' +
      '<li>Rendimiento: <b>' + e.rendimiento + '%</b></li>' +
      '<li>Cumplimiento de meta: <b>' + e.meta + '%</b></li>' +
      '<li>Asistencia: <b>' + e.asistencia + '%</b></li>' +
      '<li>Atenciones del mes: <b>' + e.proyectos + '</b></li></ul>'
    ).slideDown(300);
  });

  /* ---------------------------------------------------------
     7. EVENTOS DE TECLADO GLOBALES
     keydown: atajos (1, 2, 3, /, F, Esc)
     keyup  : filtrado de busquedas (ver secciones 5 y 6)
     --------------------------------------------------------- */
  var vistas = { '1': 'ventas', '2': 'inventario', '3': 'empleados' };

  $(document).on('keydown', function (e) {
    var escribiendo = $(e.target).is('input, select, textarea');

    if (e.key === 'Escape') {
      $('.detalle:visible').slideUp(200);
      $('.seleccionada').removeClass('seleccionada');
      $('.buscar').blur();
      return;
    }
    if (escribiendo) { return; }          // no activar atajos al escribir

    if (vistas[e.key]) { cambiarVista(vistas[e.key]); }

    if (e.key === '/') {
      e.preventDefault();
      $('#vista-' + vistaActual + ' .buscar').first().focus();
    }
    if (e.key === 'f' || e.key === 'F') {
      if (vistaActual === 'ventas') { $('#panel-filtros').slideToggle(250); }
    }
  });

  /* ---------------------------------------------------------
     8. MENU MOVIL E INICIALIZACION
     --------------------------------------------------------- */
  $('#btn-menu').on('click', function () { $('#menu').slideToggle(250); });

  // Al ampliar la ventana el menu vuelve a mostrarse
  $(window).on('resize', function () {
    if ($(window).width() > 768) { $('#menu').show(); }
  });

  renderVentas();   // carga inicial con animacion
});
