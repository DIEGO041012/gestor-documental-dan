// ── NÚMEROS Y UBICACIONES LIBRES (Documentación general) ────────────────────
// Los códigos se agrupan por serie según el texto que va antes del último
// número: "12" → serie sin prefijo, "G-01" → serie "G-". Los huecos se buscan
// entre 1 y el número más alto usado en cada serie.
let numeracionSeleccion = {numero:'', ubicacion:''};
const NUMERACION_MAX_BOTONES = 30;

function parseCodigo(value) {
  const text = String(value ?? '').trim().replace(/\s+/g, ' ');
  const m = text.match(/^(.*?)(\d{1,9})$/);
  if(!m) return null;
  return {prefix:m[1], serie:m[1].toLowerCase(), num:Number(m[2]), digits:m[2]};
}

// usados: códigos del archivo general. ocupados: códigos de cajas que ya
// salieron del archivo; no crean series, pero sus números no se ofrecen.
function calcularNumeracion(usados, ocupados = []) {
  const series = new Map();
  let sinNumero = 0;
  usados.forEach(value => {
    const c = parseCodigo(value);
    if(!c) { sinNumero++; return; }
    if(!series.has(c.serie)) series.set(c.serie, {prefix:c.prefix, width:0, usos:new Map(), fuera:new Set()});
    const s = series.get(c.serie);
    if(c.digits.startsWith('0')) s.width = Math.max(s.width, c.digits.length);
    s.usos.set(c.num, (s.usos.get(c.num) || 0) + 1);
  });
  ocupados.forEach(value => {
    const c = parseCodigo(value);
    const s = c && series.get(c.serie);
    if(s && !s.usos.has(c.num)) s.fuera.add(c.num);
  });
  const resultado = [...series.values()].map(s => {
    const max = [...s.usos.keys()].reduce((a,b) => Math.max(a,b), 0);
    const tomados = [...s.usos.keys(), ...[...s.fuera].filter(n => n < max)].sort((a,b) => a-b);
    const huecos = [];
    let esperado = 1;
    tomados.forEach(n => {
      if(n > esperado) huecos.push([esperado, n-1]);
      esperado = Math.max(esperado, n+1);
    });
    let siguiente = max + 1;
    while(s.fuera.has(siguiente)) siguiente++;
    return {
      prefix:s.prefix, width:s.width, max, huecos, siguiente,
      registros:[...s.usos.values()].reduce((a,b) => a+b, 0),
      faltan:huecos.reduce((t,[a,b]) => t+b-a+1, 0),
      fuera:[...s.fuera].filter(n => n < max).length,
      repetidos:[...s.usos].filter(([,n]) => n > 1).sort((a,b) => a[0]-b[0])
    };
  }).sort((a,b) => b.registros-a.registros);
  return {series:resultado, sinNumero};
}

function formatCodigo(serie, num) {
  return serie.prefix + String(num).padStart(serie.width, '0');
}

// Supabase entrega máximo 1000 filas por consulta
async function fetchCodigos(table, columns) {
  const rows = [];
  for(let from = 0; ; from += 1000) {
    const { data, error } = await sb.from(table).select(columns).order('id', {ascending:true}).range(from, from + 999);
    if(error) throw error;
    rows.push(...(data || []));
    if(!data || data.length < 1000) return rows;
  }
}

async function openNumeracionModal() {
  currentModal = 'numeracion';
  editingId = null;
  numeracionSeleccion = {numero:'', ubicacion:''};
  const body = document.getElementById('modal-body');
  const btn = document.getElementById('btn-save');
  document.getElementById('modal-title').textContent = 'Números y ubicaciones libres';
  body.innerHTML = '<div class="loading"><i class="ti ti-loader"></i> Revisando la numeración...</div>';
  btn.innerHTML = '<i class="ti ti-plus"></i> Crear caja con la selección';
  document.getElementById('modal-overlay').classList.add('open');
  try {
    const [general, bodega, iron, destruccion] = await Promise.all([
      fetchCodigos('archivo_general', 'id,numero_caja,ubicacion'),
      fetchCodigos('bodega_primavera', 'id,numero_caja'),
      fetchCodigos('iron_mountain_cajas', 'id,caja'),
      fetchCodigos('destruccion_documental', 'id,numero_caja')
    ]);
    if(currentModal !== 'numeracion') return;
    const fuera = [...bodega.map(r => r.numero_caja), ...iron.map(r => r.caja), ...destruccion.map(r => r.numero_caja)];
    body.innerHTML =
      renderNumeracion('numero', 'Números de caja', calcularNumeracion(general.map(r => r.numero_caja), fuera)) +
      renderNumeracion('ubicacion', 'Ubicaciones', calcularNumeracion(general.map(r => r.ubicacion)));
  } catch(error) {
    if(currentModal !== 'numeracion') return;
    body.innerHTML = `<div class="empty"><i class="ti ti-alert-triangle"></i><p>No se pudo revisar la numeración: ${escapeHtml(error.message)}</p></div>`;
  }
}

function renderNumeracion(campo, titulo, {series, sinNumero}) {
  const boton = (codigo, texto) => `<button type="button" class="num-chip" data-campo="${campo}" data-codigo="${escapeHtml(codigo)}" aria-pressed="false" onclick="seleccionarNumeracion(this)">${escapeHtml(texto)}</button>`;
  const bloques = series.map(s => {
    const f = n => formatCodigo(s, n);
    const huecos = s.huecos.map(([a,b]) => b-a < NUMERACION_MAX_BOTONES
      ? Array.from({length:b-a+1}, (_,i) => boton(f(a+i), f(a+i))).join('')
      : boton(f(a), `${f(a)} a ${f(b)} (${b-a+1})`)).join('');
    return `<div class="num-serie">
      <p class="num-resumen"><strong>${s.prefix ? `Serie «${escapeHtml(s.prefix.trim())}»` : 'Solo números'}</strong> · ${s.registros} registro${s.registros===1?'':'s'} · el más alto es ${escapeHtml(f(s.max))} · ${s.faltan ? `${s.faltan} libre${s.faltan===1?'':'s'}` : 'no falta ninguno'}</p>
      <div class="num-chips">${huecos}${boton(f(s.siguiente), `Siguiente: ${f(s.siguiente)}`)}</div>
      ${s.fuera ? `<p class="num-nota">${s.fuera} no se ofrece${s.fuera===1?'':'n'} porque ya está${s.fuera===1?'':'n'} en Bodega Primavera, Iron Mountain o Destrucción.</p>` : ''}
      ${s.repetidos.length ? `<details class="num-nota"><summary>${s.repetidos.length} usado${s.repetidos.length===1?'':'s'} en más de un registro</summary>${s.repetidos.map(([n,c]) => `${escapeHtml(f(n))} (${c} veces)`).join(', ')}</details>` : ''}
    </div>`;
  }).join('');
  return `<section class="num-seccion"><h4>${titulo}</h4>
    ${bloques || '<p class="num-nota">Todavía no hay registros con numeración.</p>'}
    ${sinNumero ? `<p class="num-nota">${sinNumero} registro${sinNumero===1?'':'s'} sin un número al final; no se tiene${sinNumero===1?'':'n'} en cuenta.</p>` : ''}
  </section>`;
}

function seleccionarNumeracion(btn) {
  const {campo, codigo} = btn.dataset;
  const activo = btn.getAttribute('aria-pressed') === 'true';
  document.querySelectorAll(`.num-chip[data-campo="${campo}"]`).forEach(b => b.setAttribute('aria-pressed', 'false'));
  btn.setAttribute('aria-pressed', String(!activo));
  numeracionSeleccion[campo] = activo ? '' : codigo;
}

function usarNumeracion() {
  const {numero, ubicacion} = numeracionSeleccion;
  if(!numero && !ubicacion) { toast('Selecciona un número o una ubicación', 'error'); return; }
  openModal('general');
  document.getElementById('f-numero_caja').value = numero;
  document.getElementById('f-ubicacion').value = ubicacion;
}
