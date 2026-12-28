// ── MODAL ──────────────────────────────────────────────────────────────────
function openModal(type, record) {
  currentModal = type;
  editingId = record ? record.id : null;
  uploadedFotoUrl = record ? (record.foto_url || null) : null;
  document.getElementById('btn-save').innerHTML = '<i class="ti ti-check"></i> Guardar';
  const titles = {
    general: record ? 'Editar caja' : 'Nueva caja — Archivo general',
    bodega_primavera: record ? 'Editar caja — Bodega Primavera' : 'Nueva caja — Bodega Primavera',
    gestion: record ? 'Editar registro' : 'Nuevo registro — Gestión humana',
    gestion_activos: record ? 'Editar personal activo' : 'Nuevo personal activo',
    gestion_inactivos: record ? 'Editar personal inactivo' : 'Nuevo personal inactivo',
    presidencia: record ? 'Editar documento' : 'Nuevo documento — Presidencia',
    radicados: record ? 'Editar radicado' : 'Nuevo radicado',
    iron_carpetas: record ? 'Editar carpeta Iron Mountain' : 'Nueva carpeta Iron Mountain',
    iron_cajas: record ? 'Editar caja Iron Mountain' : 'Nueva caja Iron Mountain',
    prestamo: 'Registrar préstamo',
    destruccion: record ? 'Editar registro de destrucción' : 'Nuevo registro de destrucción',
    destruccion_envio: 'Enviar caja a destrucción'
  };
  document.getElementById('modal-title').textContent = titles[type] || type;
  const r = record || {};
  const yearOpts = Array.from({length:30},(_,i)=>2000+i).map(y=>`<option value="${y}" ${r.año==y?'selected':y===new Date().getFullYear()?'selected':''}>${y}</option>`).join('');
  const mesOpts = MESES.map((m,i)=>`<option value="${i+1}" ${r.mes==i+1?'selected':''}>${m}</option>`).join('');
  const mesOptsOpcional = '<option value="">Sin especificar</option>' + mesOpts;
  const diaOpts = Array.from({length:31},(_,i)=>`<option value="${i+1}" ${r.dia==i+1?'selected':''}>${i+1}</option>`).join('');
  const estadoOpts = '<option value="">Sin especificar</option>' + ['Disponible','Prestado','En revisión'].map(s=>`<option value="${s}" ${r.estado===s?'selected':''}>${s}</option>`).join('');
  const archOpts = Object.keys(PRESTAMO_FUENTES).map(a=>`<option>${a}</option>`).join('');

  const fotoBlock = (tipo) => `
    <div class="form-field full">
      <label>Foto (opcional)</label>
      <div style="display:flex;align-items:center;gap:12px">
        ${uploadedFotoUrl ? `<img src="${uploadedFotoUrl}" class="foto-preview" id="foto-prev">` : `<div class="avatar" id="foto-prev" style="width:50px;height:50px;font-size:18px">?</div>`}
        <div>
          <div class="foto-zone" onclick="document.getElementById('foto-input-${tipo}').click()" style="padding:0.6rem 1rem;text-align:left;display:inline-flex;align-items:center;gap:6px">
            <i class="ti ti-upload" style="font-size:15px"></i><span style="font-size:12px">Subir foto</span>
          </div>
          <input type="file" id="foto-input-${tipo}" accept="image/*" style="display:none" onchange="uploadFoto(event,'foto-prev')">
        </div>
      </div>
    </div>`;

  let body = '';
  if(type === 'general' || type === 'bodega_primavera') {
    body = `<div class="form-grid">
      <div class="form-field"><label>Año(s)</label><input id="f-año" value="${r.año||''}" placeholder="Ej: 2020 o 2018-2022"></div>
      <div class="form-field"><label>Número de caja</label><input id="f-numero_caja" value="${r.numero_caja||''}" placeholder="Ej: 12"></div>
      <div class="form-field"><label>Ubicación</label><input id="f-ubicacion" value="${r.ubicacion||''}" placeholder="Ej: Estantería A - Fila 3"></div>
      <div class="form-field"><label>Mes</label><select id="f-mes">${mesOptsOpcional}</select></div>
      <div class="form-field full"><label>Área</label><input id="f-area" value="${r.area||''}" placeholder="Ej: Contabilidad"></div>
      <div class="form-field full"><label>Contenido</label><textarea id="f-contenido">${r.contenido||''}</textarea></div>
      <div class="form-field"><label>Estado</label><select id="f-estado">${estadoOpts}</select></div>
    </div>`;
  } else if(type === 'gestion' || type === 'gestion_activos') {
    const t = (type === 'gestion') ? gestionTab : 'activos';
    if(t === 'activos') {
      body = `<div class="form-grid">
        <div class="form-field full"><label>Nombre completo</label><input id="f-nombre" value="${r.nombre||''}" placeholder="Apellidos y nombres"></div>
        <div class="form-field full"><label>Cédula</label><input id="f-cedula" value="${r.cedula||''}" placeholder="Número de documento"></div>
        <div class="form-field"><label>Año</label><select id="f-año">${yearOpts}</select></div>
        <div class="form-field"><label>Mes</label><select id="f-mes">${mesOpts}</select></div>
        <div class="form-field"><label>Día</label><select id="f-dia">${diaOpts}</select></div>
        ${fotoBlock('activo')}
      </div>`;
      currentModal = 'gestion_activos';
    } else {
      body = `<div class="form-grid">
        <div class="form-field full"><label>Nombre completo</label><input id="f-nombre" value="${r.nombre||''}" placeholder="Apellidos y nombres"></div>
        <div class="form-field full"><label>Cédula</label><input id="f-cedula" value="${r.cedula||''}" placeholder="Número de documento"></div>
        <div class="form-field"><label>Fecha de inicio</label><input type="date" id="f-fecha_inicio" value="${r.fecha_inicio||''}"></div>
        <div class="form-field"><label>Fecha final</label><input type="date" id="f-fecha_final" value="${r.fecha_final||''}"></div>
        <div class="form-field full"><label>Ubicación (caja)</label><input id="f-ubicacion" value="${r.ubicacion||''}" placeholder="Ej: G-01"></div>
        ${fotoBlock('inactivo')}
      </div>`;
      currentModal = 'gestion_inactivos';
    }
  } else if(type === 'gestion_inactivos') {
    body = `<div class="form-grid">
      <div class="form-field full"><label>Nombre completo</label><input id="f-nombre" value="${r.nombre||''}" placeholder="Apellidos y nombres"></div>
      <div class="form-field full"><label>Cédula</label><input id="f-cedula" value="${r.cedula||''}" placeholder="Número de documento"></div>
      <div class="form-field"><label>Fecha de inicio</label><input type="date" id="f-fecha_inicio" value="${r.fecha_inicio||''}"></div>
      <div class="form-field"><label>Fecha final</label><input type="date" id="f-fecha_final" value="${r.fecha_final||''}"></div>
      <div class="form-field full"><label>Ubicación (caja)</label><input id="f-ubicacion" value="${r.ubicacion||''}" placeholder="Ej: G-01"></div>
      ${fotoBlock('inactivo2')}
    </div>`;
  } else if(type === 'presidencia') {
    body = `<div class="form-grid">
      <div class="form-field"><label>Estante</label><input id="f-estante" value="${r.estante||''}" placeholder="Ej: 1"></div>
      <div class="form-field"><label>Sección</label><input id="f-seccion" value="${r.seccion||''}" placeholder="Ej: A" maxlength="3" style="text-transform:uppercase"></div>
      <div class="form-field"><label>Módulo</label><input id="f-modulo" value="${r.modulo||''}" placeholder="Ej: 001"></div>
      <div class="form-field"><label>Tipo de documento</label><input id="f-tipo" value="${r.tipo||''}" placeholder="Ej: Contrato, Carpeta, Acta..."></div>
      <div class="form-field full"><label>Resumen (tema)</label><input id="f-resumen" value="${r.resumen||''}" placeholder="Ej: Junta Directiva"></div>
      <div class="form-field full"><label>Fecha</label><input id="f-fecha" value="${r.fecha||''}" placeholder="Ej: 2021-05-14, 2020, o un rango como 2018-2021"></div>
      <div class="form-field full"><label>Contenido</label><textarea id="f-contenido">${r.contenido||''}</textarea></div>
    </div>`;
  } else if(type === 'radicados') {
    const tipoOpts = ['','Personal','Corporativo'].map(t=>`<option value="${t}" ${r.tipo===t?'selected':''}>${t||'Sin especificar'}</option>`).join('');
    body = `<div class="form-grid">
      <div class="form-field"><label>Consecutivo</label><input id="f-consecutivo" value="${r.consecutivo||''}" placeholder="Ej: DAN-210104-0002"></div>
      <div class="form-field"><label>Fecha de recibido</label><input type="date" id="f-fecha_recibido" value="${r.fecha_recibido||''}"></div>
      <div class="form-field"><label>Hora de recibido</label><input id="f-hora_recibido" value="${r.hora_recibido||''}" placeholder="Ej: 8:36 a.m."></div>
      <div class="form-field"><label>Tipo</label><select id="f-tipo-radicado">${tipoOpts}</select></div>
      <div class="form-field full"><label>Documento</label><textarea id="f-documento" style="min-height:55px">${r.documento||''}</textarea></div>
      <div class="form-field"><label>Remitente</label><input id="f-remitente" value="${r.remitente||''}"></div>
      <div class="form-field"><label>Área</label><input id="f-area-radicado" value="${r.area||''}"></div>
      <div class="form-field"><label>Destinatario</label><input id="f-destinatario" value="${r.destinatario||''}"></div>
      <div class="form-field"><label>Responsable que recibe</label><input id="f-responsable_recibe" value="${r.responsable_recibe||''}"></div>
      <div class="form-field full"><label>Soporte / observaciones</label><input id="f-soporte" value="${r.soporte||''}"></div>
    </div>`;
  } else if(type === 'iron_carpetas') {
    body = `<div class="form-grid">
      <div class="form-field"><label>Carpeta *</label><input id="f-carpeta" value="${r.carpeta||''}"></div><div class="form-field"><label>Cliente</label><input id="f-cliente" value="${r.cliente||''}"></div>
      <div class="form-field"><label>Alterno</label><input id="f-alterno" value="${r.alterno||''}"></div><div class="form-field"><label>Registro inicial</label><input id="f-registro_inicial" value="${r.registro_inicial||''}"></div>
      <div class="form-field"><label>Estado</label><input id="f-estado-iron" value="${r.estado||''}"></div><div class="form-field"><label>Caja</label><input id="f-caja" value="${r.caja||''}"></div>
      <div class="form-field full"><label>Descripción</label><input id="f-descripcion" value="${r.descripcion||''}"></div><div class="form-field"><label>Campo usuario 1</label><input id="f-campo_usuario_1" value="${r.campo_usuario_1||''}"></div><div class="form-field"><label>Campo usuario 2</label><input id="f-campo_usuario_2" value="${r.campo_usuario_2||''}"></div>
      <div class="form-field"><label>Fecha desde</label><input id="f-fecha_desde" value="${r.fecha_desde||''}"></div><div class="form-field"><label>Fecha hasta</label><input id="f-fecha_hasta" value="${r.fecha_hasta||''}"></div>
      <div class="form-field"><label>Consecutivo desde</label><input id="f-consecutivo_desde" value="${r.consecutivo_desde||''}"></div><div class="form-field"><label>Consecutivo hasta</label><input id="f-consecutivo_hasta" value="${r.consecutivo_hasta||''}"></div>
      <div class="form-field"><label>Alterno contenedor</label><input id="f-alterno_contenedor" value="${r.alterno_contenedor||''}"></div><div class="form-field"><label>Sucursal</label><input id="f-sucursal" value="${r.sucursal||''}"></div>
    </div>`;
  } else if(type === 'iron_cajas') {
    body = `<div class="form-grid">
      <div class="form-field"><label>Caja *</label><input id="f-caja" value="${r.caja||''}"></div><div class="form-field"><label>Cliente</label><input id="f-cliente" value="${r.cliente||''}"></div>
      <div class="form-field"><label>Código alterno</label><input id="f-codigo_alterno" value="${r.codigo_alterno||''}"></div><div class="form-field"><label>Registro inicial</label><input id="f-registro_inicial" value="${r.registro_inicial||''}"></div>
      <div class="form-field"><label>Estado</label><input id="f-estado-iron" value="${r.estado||''}"></div><div class="form-field"><label>Sucursal</label><input id="f-sucursal" value="${r.sucursal||''}"></div>
      <div class="form-field full"><label>Descripción</label><textarea id="f-descripcion">${r.descripcion||''}</textarea></div>
    </div>`;
  } else if(type === 'prestamo') {
    body = `<div class="form-grid">
      <div class="form-field full"><label>Archivo</label><select id="f-archivo" onchange="resetPrestamoRegistro()">${archOpts}</select></div>
      <div class="form-field full">
        <label for="f-registro-buscar">Registro que se presta</label>
        <div class="loan-picker-selected" id="f-registro-seleccion" hidden><i class="ti ti-link"></i><span id="f-registro-seleccion-texto"></span><button type="button" class="btn btn-secondary btn-sm" onclick="resetPrestamoRegistro()">Cambiar</button></div>
        <input id="f-registro-buscar" autocomplete="off" placeholder="Buscar por caja, área, nombre, cédula o tema..." oninput="debounceSearch('prestamo-registro', buscarRegistroPrestamo)">
        <div class="loan-picker-results" id="f-registro-resultados"></div>
      </div>
      <div class="form-field full"><label>Documento solicitado</label><input id="f-documento" placeholder="Ej: Caja 2024 - Enero - Contabilidad"></div>
      <div class="form-field full"><label>Nombre del solicitante</label><input id="f-solicitante"></div>
      <div class="form-field"><label>Fecha de salida</label><input type="date" id="f-fecha_salida" value="${new Date().toISOString().slice(0,10)}"></div>
      <div class="form-field"><label>Fecha devolución esperada</label><input type="date" id="f-fecha_devolucion"></div>
      <div class="form-field full"><label>Observaciones</label><textarea id="f-observaciones" style="min-height:50px"></textarea></div>
    </div>`;
  }
  else if(type === 'destruccion') {
    const e = v => escapeHtml(v ?? '');
    const sel = (opts, cur) => opts.map(([v,l]) => `<option value="${v}" ${String(cur ?? '')===v?'selected':''}>${l}</option>`).join('');
    body = `<div class="form-grid">
      <div class="form-field"><label>Tipo *</label><select id="f-d-tipo">${sel([['caja','Caja'],['documento','Documento']], r.tipo || 'caja')}</select></div>
      <div class="form-field"><label>Número de caja</label><input id="f-d-numero_caja" value="${e(r.numero_caja)}" placeholder="Ej: 953"></div>
      <div class="form-field"><label>Año(s)</label><input id="f-d-año" value="${e(r.año)}" placeholder="Ej: 2018 o 2018-2022"></div>
      <div class="form-field"><label>Mes</label><select id="f-d-mes"><option value="">Sin especificar</option>${MESES.map((m,i)=>`<option value="${i+1}" ${r.mes==i+1?'selected':''}>${m}</option>`).join('')}</select></div>
      <div class="form-field"><label>Área</label><input id="f-d-area" value="${e(r.area)}" placeholder="Ej: Contabilidad"></div>
      <div class="form-field"><label>Ubicación de origen</label><input id="f-d-ubicacion" value="${e(r.ubicacion)}" placeholder="Ej: Estiba 6"></div>
      <div class="form-field full"><label>Contenido / descripción *</label><textarea id="f-d-contenido">${e(r.contenido)}</textarea></div>
      <div class="form-field full"><label>Motivo de destrucción</label><input id="f-d-motivo" value="${e(r.motivo)}" placeholder="Ej: Tiempo de retención cumplido (TRD)"></div>
      <div class="form-field"><label>Responsable</label><input id="f-d-responsable" value="${e(r.responsable)}"></div>
      <div class="form-field"><label>Número de acta</label><input id="f-d-numero_acta" value="${e(r.numero_acta)}" placeholder="Ej: ACTA-2026-001"></div>
      <div class="form-field"><label>Fecha de envío *</label><input type="date" id="f-d-fecha_envio" value="${e(r.fecha_envio || localDateValue())}"></div>
      <div class="form-field"><label>Estado</label><select id="f-d-estado">${sel([['pendiente','Pendiente de destrucción'],['destruido','Destruido']], r.estado || 'pendiente')}</select></div>
      <div class="form-field"><label>Fecha de destrucción</label><input type="date" id="f-d-fecha_destruccion" value="${e(r.fecha_destruccion)}"></div>
      <div class="form-field full"><label>Observaciones</label><textarea id="f-d-observaciones" style="min-height:55px">${e(r.observaciones)}</textarea></div>
    </div>`;
  } else if(type === 'destruccion_envio') {
    destruccionCajaId = r.id;
    editingId = null;
    const e = v => escapeHtml(v ?? '');
    body = `<div class="info-box destruccion-info">
        <strong>Caja ${e(r.numero_caja || 'sin número')}</strong> · ${e(r.area || 'Sin área')} · ${e(r.año || 'Sin año')}<br>${e(r.contenido || 'Sin contenido')}
        <div class="destruccion-sub" style="margin-top:6px">La caja saldrá de Documentación general y quedará en el historial de Destrucción documental.</div>
      </div>
      <div class="form-grid">
        <div class="form-field full"><label>Motivo de destrucción</label><input id="f-d-motivo" placeholder="Ej: Tiempo de retención cumplido (TRD)"></div>
        <div class="form-field"><label>Responsable</label><input id="f-d-responsable"></div>
        <div class="form-field"><label>Número de acta</label><input id="f-d-numero_acta" placeholder="Ej: ACTA-2026-001"></div>
        <div class="form-field"><label>Fecha de envío</label><input type="date" id="f-d-fecha_envio" value="${localDateValue()}"></div>
        <div class="form-field full"><label>Observaciones</label><textarea id="f-d-observaciones" style="min-height:55px"></textarea></div>
      </div>`;
    document.getElementById('btn-save').innerHTML = '<i class="ti ti-file-shredder"></i> Enviar a destrucción';
  }
  document.getElementById('modal-body').innerHTML = body;
  if(type === 'prestamo') prestamoRegistro = null;
  document.getElementById('modal-overlay').classList.add('open');
}

async function uploadFoto(event, previewId) {
  const file = event.target.files[0];
  if(!file) return;
  const fd = new FormData();
  fd.append('file', file);
  fd.append('upload_preset', UPLOAD_PRESET);
  fd.append('folder', 'gestor_documental');
  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { method:'POST', body:fd });
    const data = await res.json();
    uploadedFotoUrl = data.secure_url;
    const prev = document.getElementById(previewId);
    prev.outerHTML = `<img src="${uploadedFotoUrl}" class="foto-preview" id="${previewId}" style="width:50px;height:50px">`;
    toast('Foto cargada');
  } catch(e) { toast('Error al subir la foto', 'error'); }
}


async function saveRecord() {
  const type = currentModal;

  if(type === 'baja_activo') {
    const fechaFinal = val('f-baja-fecha_final');
    if(!fechaFinal) { toast('Ingresa la fecha de salida', 'error'); return; }
    const r = bajaRecordData;
    if(!r) { toast('No se encontró el registro de origen', 'error'); return; }
    const fechaInicio = `${r.año}-${String(r.mes).padStart(2,'0')}-${String(r.dia).padStart(2,'0')}`;
    const nuevoInactivo = {
      nombre: r.nombre,
      cedula: r.cedula,
      fecha_inicio: fechaInicio,
      fecha_final: fechaFinal,
      ubicacion: val('f-baja-ubicacion') || null,
      foto_url: r.foto_url || null
    };
    const { error: insErr } = await sb.from('personal_inactivo').insert([nuevoInactivo]);
    if(insErr) { toast('Error al mover el registro: ' + insErr.message, 'error'); return; }
    const { error: delErr } = await sb.from('personal_activo').delete().eq('id', r.id);
    if(delErr) {
      toast('Se creó en inactivos pero no se pudo quitar de activos: ' + delErr.message, 'error');
      closeModal(); loadGestion(); loadDashboard(); return;
    }
    toast(`${r.nombre} se movió a Personal inactivo`);
    closeModal();
    loadGestion();
    loadDashboard();
    return;
  }

  if(type === 'numeracion') return usarNumeracion();
  if(type === 'reintegro_inactivo') return confirmarReintegro();

  if(type === 'destruccion_envio') {
    const btn = document.getElementById('btn-save');
    btn.disabled = true;
    const { error } = await sb.rpc('enviar_caja_a_destruccion', {
      p_caja_id: destruccionCajaId,
      p_motivo: val('f-d-motivo') || null,
      p_responsable: val('f-d-responsable') || null,
      p_numero_acta: val('f-d-numero_acta') || null,
      p_fecha_envio: val('f-d-fecha_envio') || null,
      p_observaciones: val('f-d-observaciones') || null
    });
    btn.disabled = false;
    if(error) { toast('No se envió a destrucción: ' + error.message, 'error'); return; }
    toast('Caja enviada a Destrucción documental');
    closeModal();
    loadGeneral();
    loadDashboard();
    return;
  }

  let data = {};
  let table = '';

  if(type === 'general' || type === 'bodega_primavera') {
    data = { año: val('f-año')||null, numero_caja: val('f-numero_caja')||null, ubicacion: val('f-ubicacion')||null, mes: val('f-mes')?parseInt(val('f-mes')):null, area: val('f-area')||null, contenido: val('f-contenido')||null, estado: val('f-estado')||null };
    table = type === 'general' ? 'archivo_general' : 'bodega_primavera';
  } else if(type === 'gestion_activos') {
    if(!val('f-nombre') || !val('f-cedula')) { toast('Completa nombre y cédula', 'error'); return; }
    data = { nombre: val('f-nombre'), cedula: val('f-cedula'), año: parseInt(val('f-año')), mes: parseInt(val('f-mes')), dia: parseInt(val('f-dia')), foto_url: uploadedFotoUrl };
    table = 'personal_activo';
  } else if(type === 'gestion_inactivos') {
    if(!val('f-nombre') || !val('f-cedula') || !val('f-fecha_inicio')) { toast('Completa nombre, cédula y fecha de inicio', 'error'); return; }
    data = { nombre: val('f-nombre'), cedula: val('f-cedula'), fecha_inicio: val('f-fecha_inicio'), fecha_final: val('f-fecha_final')||null, ubicacion: val('f-ubicacion'), foto_url: uploadedFotoUrl };
    table = 'personal_inactivo';
  } else if(type === 'presidencia') {
    if(!val('f-estante') || !val('f-seccion') || !val('f-modulo') || !val('f-resumen')) { toast('Completa estante, sección, módulo y resumen', 'error'); return; }
    data = { estante: val('f-estante'), seccion: val('f-seccion').toUpperCase(), modulo: val('f-modulo'), resumen: val('f-resumen'), tipo: val('f-tipo')||null, fecha: val('f-fecha')||null, contenido: val('f-contenido')||null };
    table = 'presidencia';
  } else if(type === 'radicados') {
    data = { consecutivo: val('f-consecutivo')||null, fecha_recibido: val('f-fecha_recibido')||null, hora_recibido: val('f-hora_recibido')||null, tipo: val('f-tipo-radicado')||null, documento: val('f-documento')||null, remitente: val('f-remitente')||null, area: val('f-area-radicado')||null, destinatario: val('f-destinatario')||null, responsable_recibe: val('f-responsable_recibe')||null, soporte: val('f-soporte')||null };
    table = 'radicados';
  } else if(type === 'iron_carpetas') {
    if(!val('f-carpeta')) { toast('Ingresa el código de la carpeta', 'error'); return; }
    data = {carpeta:val('f-carpeta'),cliente:val('f-cliente')||null,alterno:val('f-alterno')||null,registro_inicial:val('f-registro_inicial')||null,estado:val('f-estado-iron')||null,caja:val('f-caja')||null,descripcion:val('f-descripcion')||null,campo_usuario_1:val('f-campo_usuario_1')||null,campo_usuario_2:val('f-campo_usuario_2')||null,fecha_desde:val('f-fecha_desde')||null,fecha_hasta:val('f-fecha_hasta')||null,consecutivo_desde:val('f-consecutivo_desde')||null,consecutivo_hasta:val('f-consecutivo_hasta')||null,alterno_contenedor:val('f-alterno_contenedor')||null,sucursal:val('f-sucursal')||null};
    table = 'iron_mountain_carpetas';
  } else if(type === 'iron_cajas') {
    if(!val('f-caja')) { toast('Ingresa el código de la caja', 'error'); return; }
    data = {caja:val('f-caja'),cliente:val('f-cliente')||null,codigo_alterno:val('f-codigo_alterno')||null,registro_inicial:val('f-registro_inicial')||null,estado:val('f-estado-iron')||null,descripcion:val('f-descripcion')||null,sucursal:val('f-sucursal')||null};
    table = 'iron_mountain_cajas';
  } else if(type === 'prestamo') {
    if(!val('f-documento') || !val('f-solicitante') || !val('f-fecha_devolucion')) { toast('Completa los campos obligatorios', 'error'); return; }
    if(!prestamoRegistro && !await confirmDialog({
      title: '¿Guardar sin vincular un registro?',
      description: 'No seleccionaste la caja, persona o documento que se presta, así que ningún registro mostrará el aviso de "Prestado".',
      confirmLabel: 'Guardar sin vincular'
    })) return;
    data = { archivo: val('f-archivo'), documento: val('f-documento'), solicitante: val('f-solicitante'), fecha_salida: val('f-fecha_salida'), fecha_devolucion: val('f-fecha_devolucion'), observaciones: val('f-observaciones'), estado: 'activo' };
    if(prestamoRegistro) { data.registro_tabla = prestamoRegistro.tabla; data.registro_id = prestamoRegistro.id; }
    table = 'prestamos';
  } else if(type === 'destruccion') {
    if(!val('f-d-contenido') || !val('f-d-fecha_envio')) { toast('Completa el contenido y la fecha de envío', 'error'); return; }
    const estado = val('f-d-estado');
    data = { tipo: val('f-d-tipo'), numero_caja: val('f-d-numero_caja')||null, año: val('f-d-año')||null, mes: val('f-d-mes')?parseInt(val('f-d-mes')):null, area: val('f-d-area')||null, ubicacion: val('f-d-ubicacion')||null, contenido: val('f-d-contenido'), motivo: val('f-d-motivo')||null, responsable: val('f-d-responsable')||null, numero_acta: val('f-d-numero_acta')||null, fecha_envio: val('f-d-fecha_envio'), estado, fecha_destruccion: val('f-d-fecha_destruccion') || (estado==='destruido' ? localDateValue() : null), observaciones: val('f-d-observaciones')||null };
    table = 'destruccion_documental';
  }

  let error;
  if(editingId) {
    ({ error } = await sb.from(table).update(data).eq('id', editingId));
  } else {
    ({ error } = await sb.from(table).insert([data]));
  }

  if(error) {
    toast(type==='prestamo' && error.code==='23505' ? 'Ese registro ya tiene un préstamo activo' : 'Error al guardar: ' + error.message, 'error');
    return;
  }
  toast(editingId ? 'Registro actualizado' : 'Registro guardado');
  closeModal();
  if(type==='general') loadGeneral();
  else if(type==='bodega_primavera') loadBodegaPrimavera();
  else if(type==='gestion_activos'||type==='gestion_inactivos') loadGestion();
  else if(type==='presidencia') loadPresidencia();
  else if(type==='radicados') { loadRadicados(); populateRadicadosFilters(); loadDashboard(); }
  else if(type==='iron_carpetas'||type==='iron_cajas') loadIronMountain();
  else if(type==='prestamo') refreshLoanViews();
  else if(type==='destruccion') loadDestruccion();
}

async function editRecord(type, id) {
  const tableMap = { general:'archivo_general', bodega_primavera:'bodega_primavera', gestion_activos:'personal_activo', gestion_inactivos:'personal_inactivo', presidencia:'presidencia', radicados:'radicados', iron_carpetas:'iron_mountain_carpetas', iron_cajas:'iron_mountain_cajas', destruccion:'destruccion_documental' };
  const { data, error } = await sb.from(tableMap[type]).select('*').eq('id', id).single();
  if(error || !data) { toast('Error al cargar el registro', 'error'); return; }
  if(type==='gestion_activos') gestionTab='activos';
  if(type==='gestion_inactivos') gestionTab='inactivos';
  openModal(type, data);
}

async function deleteRecord(table, id, section, label) {
  const ok = await confirmDialog({
    title: '¿Eliminar este registro?',
    description: (label ? `Se eliminará «${label}». ` : '') + 'Esta acción no se puede deshacer.',
    confirmLabel: 'Eliminar',
    danger: true
  });
  if(!ok) return;
  const { error } = await sb.from(table).delete().eq('id', id);
  if(error) { toast('Error al eliminar', 'error'); return; }
  toast('Registro eliminado');
  if(section==='general') loadGeneral();
  else if(section==='bodega_primavera') loadBodegaPrimavera();
  else if(section==='gestion') loadGestion();
  else if(section==='presidencia') loadPresidencia();
  else if(section==='radicados') { loadRadicados(); populateRadicadosFilters(); loadDashboard(); }
  else if(section==='iron_mountain') loadIronMountain();
  else if(section==='prestamos') refreshLoanViews();
  else if(section==='destruccion') loadDestruccion();
}

function closeModal() { currentModal=null; document.getElementById('modal-overlay').classList.remove('open'); editingId=null; destruccionCajaId=null; uploadedFotoUrl=null; bajaRecordData=null; reintegroRecordData=null; document.getElementById('btn-save').innerHTML = '<i class="ti ti-check"></i> Guardar'; }
function closeModalOutside(e) { if(e.target===document.getElementById('modal-overlay')) closeModal(); }
