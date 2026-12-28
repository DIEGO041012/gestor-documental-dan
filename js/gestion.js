// ── GESTIÓN HUMANA ─────────────────────────────────────────────────────────
function setGestionTab(tab) {
  gestionTab = tab;
  document.querySelectorAll('.tabs .tab').forEach((b,i) => b.classList.toggle('active', (i===0&&tab==='activos')||(i===1&&tab==='inactivos')));
  document.getElementById('table-gestion-wrap').innerHTML = skeletonTable(8);
  loadGestion();
}

async function loadGestion() {
  const q = document.getElementById('search-gestion').value.trim();
  const table = gestionTab === 'activos' ? 'personal_activo' : 'personal_inactivo';
  let query = sb.from(table).select('*').order('nombre');
  if(q) query = query.or(`nombre.ilike.%${q}%,cedula.ilike.%${q}%`);
  const [{ data, error }, loans] = await Promise.all([query, loadActiveLoans(table)]);
  const wrap = document.getElementById('table-gestion-wrap');
  if(error || !data || data.length === 0) {
    wrap.innerHTML = `<div class="empty"><i class="ti ti-users"></i><p>Sin registros.</p></div>`;
    return;
  }
  const thead = gestionTab === 'activos'
    ? `<tr><th>#</th><th>Foto</th><th>Nombre completo</th><th>Cédula</th><th>Año</th><th>Mes</th><th>Día</th><th>Acciones</th></tr>`
    : `<tr><th>#</th><th>Foto</th><th>Nombre completo</th><th>Cédula</th><th>Fecha inicio</th><th>Fecha final</th><th>Ubicación</th><th>Acciones</th></tr>`;
  const tbody = data.map((r,i) => {
    const loan = loans.get(String(r.id));
    const nombre = escapeHtml(r.nombre) + (loan ? `<div class="loan-notice">${loanNotice(loan)}</div>` : '');
    const foto = r.foto_url ? `<img src="${escapeHtml(r.foto_url)}" class="foto-preview" style="width:30px;height:30px" alt="">` : `<div class="avatar">${escapeHtml((r.nombre||'?').charAt(0))}</div>`;
    const dbTable = gestionTab === 'activos' ? 'personal_activo' : 'personal_inactivo';
    const editType = gestionTab === 'activos' ? 'gestion_activos' : 'gestion_inactivos';
    const actions = rowActions([
      {label:'Editar', icon:'edit', onclick:`editRecord('${editType}','${r.id}')`},
      ...loanMenuItems(gestionTab === 'activos' ? 'Gestión humana — Activos' : 'Gestión humana — Inactivos', r.id, loan),
      ...(loan ? [] : [
        ...(gestionTab === 'activos' ? [{label:'Dar de baja', icon:'user-x', onclick:`openBajaModal('${r.id}')`}] : [{label:'Reintegrar', icon:'user-check', onclick:`openReintegroModal('${r.id}')`}]),
        {separator:true},
        {label:'Eliminar', icon:'trash', danger:true, onclick:`deleteRecord('${dbTable}','${r.id}','gestion',${jsArg(r.nombre)})`}
      ])
    ]);
    if(gestionTab === 'activos') {
      return `<tr><td>${i+1}</td><td>${foto}</td><td>${nombre}</td><td><span class="mono">${escapeHtml(r.cedula)}</span></td><td><span class="mono">${escapeHtml(r.año)}</span></td><td>${MESES[r.mes-1]||escapeHtml(r.mes)}</td><td><span class="mono">${escapeHtml(r.dia)}</span></td><td>${actions}</td></tr>`;
    } else {
      return `<tr><td>${i+1}</td><td>${foto}</td><td>${nombre}</td><td><span class="mono">${escapeHtml(r.cedula)}</span></td><td><span class="mono">${escapeHtml(r.fecha_inicio)}</span></td><td><span class="mono">${escapeHtml(r.fecha_final||'-')}</span></td><td><span class="mono">${escapeHtml(r.ubicacion||'-')}</span></td><td>${actions}</td></tr>`;
    }
  }).join('');
  wrap.innerHTML = `<div class="table-wrap"><table><thead>${thead}</thead><tbody>${tbody}</tbody></table></div>`;
}

// ── DAR DE BAJA (mover activo -> inactivo) ──────────────────────────────────
async function openBajaModal(id) {
  const { data, error } = await sb.from('personal_activo').select('*').eq('id', id).single();
  if(error || !data) { toast('Error al cargar el registro', 'error'); return; }
  currentModal = 'baja_activo';
  editingId = id;
  bajaRecordData = data;
  const fechaIngreso = `${data.año}-${String(data.mes).padStart(2,'0')}-${String(data.dia).padStart(2,'0')}`;
  const hoy = new Date().toISOString().slice(0,10);
  document.getElementById('modal-title').textContent = `Dar de baja: ${data.nombre}`;
  document.getElementById('modal-body').innerHTML = `<div class="form-grid">
    <div class="form-field full">
      <p style="font-size:13px;color:var(--text-2);line-height:1.5">Este registro se moverá de <strong>Personal activo</strong> a <strong>Personal inactivo</strong>. Puedes dejar la ubicación en blanco y agregarla después manualmente editando el registro inactivo.</p>
    </div>
    <div class="form-field"><label>Cédula</label><input value="${data.cedula}" disabled></div>
    <div class="form-field"><label>Fecha de ingreso</label><input value="${fechaIngreso}" disabled></div>
    <div class="form-field full"><label>Fecha de salida (renuncia)</label><input type="date" id="f-baja-fecha_final" value="${hoy}"></div>
    <div class="form-field full"><label>Ubicación (caja) — opcional</label><input id="f-baja-ubicacion" placeholder="Ej: G-01, la puedes agregar luego"></div>
  </div>`;
  document.getElementById('btn-save').innerHTML = '<i class="ti ti-check"></i> Confirmar baja';
  document.getElementById('modal-overlay').classList.add('open');
}

// ── REINTEGRAR (mover inactivo -> activo) ───────────────────────────────────
async function openReintegroModal(id) {
  const { data, error } = await sb.from('personal_inactivo').select('*').eq('id', id).single();
  if(error || !data) { toast('Error al cargar el registro', 'error'); return; }
  currentModal = 'reintegro_inactivo';
  editingId = id;
  reintegroRecordData = data;
  document.getElementById('modal-title').textContent = `Reintegrar: ${data.nombre}`;
  document.getElementById('modal-body').innerHTML = `<div class="form-grid">
    <div class="form-field full">
      <p style="font-size:13px;color:var(--text-2);line-height:1.5">Este registro volverá de <strong>Personal inactivo</strong> a <strong>Personal activo</strong>. La fecha de salida y la ubicación no se conservan, porque Personal activo no tiene esos datos.</p>
    </div>
    <div class="form-field"><label>Cédula</label><input value="${escapeHtml(data.cedula)}" disabled></div>
    <div class="form-field"><label>Fecha de salida</label><input value="${escapeHtml(data.fecha_final||'-')}" disabled></div>
    <div class="form-field full"><label>Ubicación (caja)</label><input value="${escapeHtml(data.ubicacion||'-')}" disabled></div>
    <div class="form-field full"><label>Fecha de ingreso</label><input type="date" id="f-reintegro-fecha" value="${escapeHtml(String(data.fecha_inicio||'').slice(0,10))}"><p style="font-size:12px;color:var(--text-2);margin-top:4px">Es la fecha de ingreso original. Cámbiala si la persona entra con un contrato nuevo.</p></div>
  </div>`;
  document.getElementById('btn-save').innerHTML = '<i class="ti ti-user-check"></i> Confirmar reintegro';
  document.getElementById('modal-overlay').classList.add('open');
}

async function confirmarReintegro() {
  const r = reintegroRecordData;
  if(!r) { toast('No se encontró el registro de origen', 'error'); return; }
  const fecha = val('f-reintegro-fecha');
  if(!fecha) { toast('Ingresa la fecha de ingreso', 'error'); return; }
  const [año, mes, dia] = fecha.split('-').map(Number);
  const btn = document.getElementById('btn-save');
  btn.disabled = true;
  try {
    const { data: existentes, error: exErr } = await sb.from('personal_activo').select('id').eq('cedula', r.cedula).limit(1);
    if(exErr) { toast('No se pudo verificar la cédula: ' + exErr.message, 'error'); return; }
    if(existentes.length) { toast(`Ya hay un registro activo con la cédula ${r.cedula}`, 'error'); return; }
    const { error: insErr } = await sb.from('personal_activo').insert([{ nombre: r.nombre, cedula: r.cedula, año, mes, dia, foto_url: r.foto_url || null }]);
    if(insErr) { toast('Error al reintegrar el registro: ' + insErr.message, 'error'); return; }
    const { error: delErr } = await sb.from('personal_inactivo').delete().eq('id', r.id);
    if(delErr) toast('Se creó en activos pero no se pudo quitar de inactivos: ' + delErr.message, 'error');
    else toast(`${r.nombre} volvió a Personal activo`);
    closeModal();
    loadGestion();
    loadDashboard();
  } finally {
    btn.disabled = false;
  }
}
