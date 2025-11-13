// ============================================
// CONFIGURACIÓN DE LA API
// ============================================

// Mostrar modal para agregar reseña desde una card
function mostrarModalAgregarResenaDesdeCard(e) {
  // Detectar sección y título
  const card = e.target.closest('.card');
  if (!card) return;
  const section = card.closest('.cards-grid').id.replace('cards-grid-', '');
  const nombre = card.querySelector('h3')?.textContent || '';
  let labelNombre = 'Nombre';
  let placeholder = '';
  let categorias = '';
  if (section === 'Videojuegos') {
    labelNombre = 'Nombre del Videojuego:';
    placeholder = 'Ej: Minecraft';
    categorias = `<option value="rpg">RPG</option><option value="accion">Acción</option><option value="aventura">Aventura</option><option value="estrategia">Estrategia</option><option value="deportes">Deportes</option><option value="terror">Terror</option>`;
  } else if (section === 'Anime') {
    labelNombre = 'Nombre del Anime:';
    placeholder = 'Ej: Tonikawa';
    categorias = `<option value="Slice-of-Life">Slice of Life</option><option value="Comedia">Comedia</option><option value="Romance">Romance</option><option value="Musica">Musica</option><option value="Drama">Drama</option><option value="Shounen">Shounen</option><option value="Ciencia Ficción">Ciencia Ficcion</option><option value="accion">Acción</option><option value="aventura">Aventura</option><option value="isekai">Isekai</option><option value="deportes">Deportes</option><option value="terror">Terror</option>`;
  } else if (section === 'Peliculas') {
    labelNombre = 'Nombre de la película:';
    placeholder = 'Ej: Sonic';
    categorias = `<option value="drama">Drama</option><option value="accion">Acción</option><option value="mafia">Mafia</option><option value="crimen">Crimen</option><option value="policial">Policial</option><option value="aventura">Aventura</option><option value="psicologicas">Psicológicas</option><option value="deportes">Deportes</option><option value="terror">Terror</option>`;
  }
  const contenido = `
    <h3 style='color:#194485; margin-bottom:1rem;'> Agregar Nueva Reseña</h3>
    <form class="review-form-modal" autocomplete="off">
      <div class="form-group">
        <label>${labelNombre}</label>
        <!-- Input con datalist: sugiere títulos existentes pero permite escribir otros -->
        <input type="text" list="titulos-recomendados-modal" value="${nombre}" required style="width:100%;padding:0.8rem;background:rgba(15,52,96,0.6);border:2px solid rgba(233,69,96,0.3);border-radius:5px;color:#e0e0e0;" placeholder="${placeholder}">
        <datalist id="titulos-recomendados-modal"></datalist>
      </div>
      <div class="form-group">
        <label>Categoría:</label>
        <select id="categoria-reseña-modal" required style="width:100%;padding:0.8rem;background:rgba(15,52,96,0.6);border:2px solid rgba(233,69,96,0.3);border-radius:5px;color:#e0e0e0;">
          <option value="">Selecciona una categoría</option>
          ${categorias}
        </select>
      </div>
      <div class="form-group">
        <label>Tu Puntuación:</label>
        <div class="star-rating">
          <input type="radio" id="star5" name="rating" value="5"><label for="star5">★</label>
          <input type="radio" id="star4" name="rating" value="4"><label for="star4">★</label>
          <input type="radio" id="star3" name="rating" value="3"><label for="star3">★</label>
          <input type="radio" id="star2" name="rating" value="2"><label for="star2">★</label>
          <input type="radio" id="star1" name="rating" value="1"><label for="star1">★</label>
        </div>
      </div>
      <div class="form-group">
        <label>Tu Reseña:</label>
        <textarea rows="5" required style="width:100%;padding:0.8rem;background:rgba(15,52,96,0.6);border:2px solid rgba(233,69,96,0.3);border-radius:5px;color:#e0e0e0;" placeholder="Comparte tu opinión..."></textarea>
      </div>
      <button type="submit" class="btn btn-submit" style="width:100%;margin-top:1rem;">Publicar Reseña</button>
    </form>
  `;
  mostrarModal('Agregar Reseña', contenido);
  setTimeout(() => {
    const form = document.querySelector('.review-form-modal');
    if (form) {
      // Poblar datalist con títulos de las página para sugerencias (pero se puede escribir cualquier otro)
      try {
        const datalist = document.getElementById('titulos-recomendados-modal');
        if (datalist) {
          // Recolectar títulos únicos de todas las cards
          const titlesSet = new Set();
          document.querySelectorAll('.cards-grid .card h3').forEach(h3 => {
            const t = h3.textContent.trim();
            if (t) titlesSet.add(t);
          });
          // Limpiar y añadir opciones
          datalist.innerHTML = '';
          Array.from(titlesSet).forEach(t => {
            const opt = document.createElement('option');
            opt.value = t;
            datalist.appendChild(opt);
          });
        }
      } catch (err) {
        console.warn('No se pudo poblar datalist de títulos:', err);
      }
      
      // Seleccionar automáticamente la primera categoría disponible
      try {
        const selectCategoria = document.getElementById('categoria-reseña-modal');
        if (selectCategoria) {
          // Obtener todas las opciones (excepto la primera que dice "Selecciona una categoría")
          const opciones = selectCategoria.querySelectorAll('option');
          if (opciones.length > 1) {
            // Seleccionar la segunda opción (índice 1), que es la primera categoría real
            selectCategoria.selectedIndex = 1;
          }
        }
      } catch (err) {
        console.warn('No se pudo seleccionar categoría automáticamente:', err);
      }
      
      form.addEventListener('submit', async function(ev) {
        ev.preventDefault();
        // Recoger datos
        const nombre = form.querySelector('input[type="text"]').value;
        const categoria = document.getElementById('categoria-reseña-modal').value;
        const puntuacion = form.querySelector('input[name="rating"]:checked')?.value;
        const texto = form.querySelector('textarea').value;
        if (!nombre.trim() || !categoria || !puntuacion || !texto.trim()) {
          mostrarNotificacion('⚠️ Completa todos los campos', 'warning');
          return;
        }
        const nuevaReseña = {
          nombreJuego: nombre.trim(),
          categoria: categoria,
          puntuacion: parseInt(puntuacion),
          texto: texto.trim(),
          fecha: new Date().toLocaleDateString('es-ES'),
          autor: usuarioActual ? usuarioActual.nombre : 'Anónimo',
          likes: 0,
          tipo: section
        };
        database.reseñas.push(nuevaReseña);
        const guardado = await guardarReseña(nuevaReseña);
        if (guardado) {
          mostrarNotificacion('✅ ¡Reseña publicada en la base de datos!', 'success');
          await cargarReseñas();
        } else {
          mostrarNotificacion('⚠️ Reseña publicada localmente, error al sincronizar', 'warning');
        }
        cerrarModal();
      });
    }
  }, 100);
}
// URL del backend (cambia esto cuando deploys tu servidor)
const API_URL = 'http://localhost:5000/api';
const USUARIO_ID = 'default-user'; // Puedes cambiarlo por un ID único de usuario

// ============================================
// VARIABLES GLOBALES
// ============================================

let database = {
  usuarios: [
    { id: 1, nombre: "Nicolas", email: "NGamesTracker@gmail.com", password: "1234" }
  ],
  reseñas: [],
  biblioteca: {
    videojuegos: [],
    anime: [],
    peliculas: []
  }
};

let usuarioActual = null;

// Local storage key for biblioteca persistence
const LOCAL_BIB_KEY = 'ngametracker_biblioteca_v1';

function saveBibliotecaLocal() {
  try {
    localStorage.setItem(LOCAL_BIB_KEY, JSON.stringify(database.biblioteca));
    console.log('✅ Biblioteca guardada en localStorage');
    return true;
  } catch (err) {
    console.warn('❌ Error guardando biblioteca en localStorage', err);
    return false;
  }
}

function cargarBibliotecaDesdeLocal() {
  try {
    const raw = localStorage.getItem(LOCAL_BIB_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data) return false;
    database.biblioteca = {
      videojuegos: data.videojuegos || [],
      anime: data.anime || [],
      peliculas: data.peliculas || []
    };
    console.log('✅ Biblioteca cargada desde localStorage');
    actualizarEstadisticasBiblioteca();
    return true;
  } catch (err) {
    console.warn('❌ Error cargando biblioteca desde localStorage', err);
    return false;
  }
}

// ============================================
// FUNCIONES DE API (BACKEND)
// ============================================

// Cargar reseñas desde el backend
async function cargarReseñas() {
  try {
    const response = await fetch(`${API_URL}/resenas`);
    const data = await response.json();
    
    if (data.success) {
      database.reseñas = data.data;
      console.log('✅ Reseñas cargadas desde MongoDB:', database.reseñas.length);
    }
  } catch (error) {
    console.error('❌ Error al cargar reseñas:', error);
  }
}

// Guardar reseña en el backend
async function guardarReseña(reseña) {
  try {
    const response = await fetch(`${API_URL}/resenas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(reseña)
    });
    
    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Reseña guardada en MongoDB');
      return true;
    }
    return false;
  } catch (error) {
    console.error('❌ Error al guardar reseña:', error);
    return false;
  }
}

// Cargar biblioteca desde el backend
async function cargarBiblioteca() {
  try {
    const response = await fetch(`${API_URL}/biblioteca/${USUARIO_ID}`);
    const data = await response.json();
    
    if (data.success) {
      database.biblioteca = {
        videojuegos: data.data.videojuegos || [],
        anime: data.data.anime || [],
        peliculas: data.data.peliculas || []
      };
      console.log('✅ Biblioteca cargada desde MongoDB');
      actualizarEstadisticasBiblioteca();
    }
  } catch (error) {
    console.error('❌ Error al cargar biblioteca:', error);
  }
}

// Guardar biblioteca en el backend
async function guardarBiblioteca() {
  try {
    const response = await fetch(`${API_URL}/biblioteca/${USUARIO_ID}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(database.biblioteca)
    });
    
    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Biblioteca guardada en MongoDB');
      return true;
    }
    return false;
  } catch (error) {
    console.error('❌ Error al guardar biblioteca:', error);
    return false;
  }
}

// ============================================
// FUNCIONES DE INICIO
// ============================================

document.addEventListener('DOMContentLoaded', function() {
  inicializarApp();
});

async function inicializarApp() {
  // Mostrar mensaje de carga
  console.log('⏳ Cargando datos desde MongoDB...');

  // Cargar datos desde el backend
  await cargarReseñas();
  await cargarBiblioteca();

  // Si la carga desde el backend no trajo items, intentar cargar desde localStorage
  const totalItems = ['videojuegos', 'anime', 'peliculas'].reduce((acc, cat) => acc + (database.biblioteca[cat]?.length || 0), 0);
  if (totalItems === 0) {
    cargarBibliotecaDesdeLocal();
  }

  // Inicializar eventos de formularios
  const formsReseña = document.querySelectorAll('.review-form');
  formsReseña.forEach((form, index) => {
    hacerIDsUnicos(form, index);
    form.addEventListener('submit', manejarEnvioReseña);
  });

  // Inicializar botones "Ver Reseñas"
  const botonesVerReseñas = document.querySelectorAll('.btn-primary');
  botonesVerReseñas.forEach(boton => {
    if (boton.textContent === 'Ver Reseñas') {
      boton.addEventListener('click', mostrarModalReseñas);
    }
  });

  // Inicializar botones de biblioteca
  const btnAgregar = document.querySelector('.biblioteca-actions .btn-primary');
  const btnVerTodo = document.querySelector('.biblioteca-actions .btn-secondary');
  
  if (btnAgregar) {
    btnAgregar.addEventListener('click', mostrarModalAgregar);
  }
  
  if (btnVerTodo) {
    btnVerTodo.addEventListener('click', mostrarBibliotecaCompleta);
  }

  // Desplazamiento suave para navegación
  document.querySelectorAll('nav a').forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const targetId = this.getAttribute('href').substring(1);
      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Inicializar navegación de cartas con flechas
  inicializarNavegacionCartas();

  console.log('🎮 NGamesTracker iniciado correctamente');
  mostrarNotificacion('✅ Conectado a la base de datos', 'success');
}

// Hacer únicos los IDs de los formularios
function hacerIDsUnicos(form, index) {
  const elementos = form.querySelectorAll('[id]');
  elementos.forEach(elemento => {
    const idOriginal = elemento.id;
    const nuevoId = `${idOriginal}-${index}`;
    elemento.id = nuevoId;
    
    const label = form.querySelector(`label[for="${idOriginal}"]`);
    if (label) {
      label.setAttribute('for', nuevoId);
    }
  });
  
  const radioButtons = form.querySelectorAll('input[type="radio"]');
  radioButtons.forEach(radio => {
    const nameOriginal = radio.name;
    radio.name = `${nameOriginal}-${index}`;
  });
}

// ============================================
// SISTEMA DE RESEÑAS
// ============================================

async function manejarEnvioReseña(e) {
  e.preventDefault();
  
  const form = e.target;
  const seccion = form.closest('section').id;
  
  const inputNombre = form.querySelector('input[type="text"]');
  const selectCategoria = form.querySelector('select');
  const puntuacion = form.querySelector('input[name^="rating"]:checked');
  const textoReseña = form.querySelector('textarea');

  if (!inputNombre || !inputNombre.value.trim()) {
    mostrarNotificacion('⚠️ Por favor ingresa el nombre', 'warning');
    return;
  }

  if (!selectCategoria || !selectCategoria.value) {
    mostrarNotificacion('⚠️ Por favor selecciona una categoría', 'warning');
    return;
  }

  if (!puntuacion) {
    mostrarNotificacion('⚠️ Por favor selecciona una puntuación', 'warning');
    return;
  }

  if (!textoReseña || !textoReseña.value.trim()) {
    mostrarNotificacion('⚠️ Por favor escribe tu reseña', 'warning');
    return;
  }

  const nuevaReseña = {
    nombreJuego: inputNombre.value.trim(),
    categoria: selectCategoria.value,
    puntuacion: parseInt(puntuacion.value),
    texto: textoReseña.value.trim(),
    fecha: new Date().toLocaleDateString('es-ES'),
    autor: usuarioActual ? usuarioActual.nombre : 'Anónimo',
    likes: 0,
    tipo: seccion
  };

  // Guardar localmente
  database.reseñas.push(nuevaReseña);

  // Guardar en MongoDB
  const guardado = await guardarReseña(nuevaReseña);
  
  if (guardado) {
    mostrarNotificacion('✅ ¡Reseña publicada en la base de datos!', 'success');
    // Recargar reseñas para obtener el ID de MongoDB
    await cargarReseñas();
  } else {
    mostrarNotificacion('⚠️ Reseña publicada localmente, error al sincronizar', 'warning');
  }

  form.reset();
  console.log('Nueva reseña agregada:', nuevaReseña);
}

function mostrarModalReseñas(e) {
  const card = e.target.closest('.card');
  const titulo = card.querySelector('h3').textContent;
  
  const reseñasDelItem = database.reseñas.filter(r => 
    r.nombreJuego.toLowerCase() === titulo.toLowerCase()
  );

  let contenidoReseñas = '';
  
  if (reseñasDelItem.length === 0) {
    contenidoReseñas = '<p style="text-align: center; color: #b0b0b0;">Todavía no hay reseñas para este título. ¡Puedes ser el primero en opinar!</p>';
  } else {
    reseñasDelItem.forEach(reseña => {
      const estrellas = '★'.repeat(reseña.puntuacion) + '☆'.repeat(5 - reseña.puntuacion);
      contenidoReseñas += `
        <div style="background: rgba(22, 33, 62, 0.6); padding: 1rem; margin-bottom: 1rem; border-radius: 8px; border-left: 3px solid #10366e;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
            <strong style="color: #10366e;">${reseña.autor}</strong>
            <span style="color: #ffd700; font-size: 1.2rem;">${estrellas}</span>
          </div>
          <p style="color: #c0c0c0; margin-bottom: 0.5rem;">${reseña.texto}</p>
          <small style="color: #808080;">${reseña.fecha} • ${reseña.likes} me gusta</small>
        </div>
      `;
    });
  }

  mostrarModal(`Reseñas de ${titulo}`, contenidoReseñas);
}

// ============================================
// SISTEMA DE BIBLIOTECA
// ============================================

function mostrarModalAgregar() {
  const contenido = `
    <form id="form-agregar-biblioteca" style="display: flex; flex-direction: column; gap: 1rem;">
      <div>
        <label style="color: #e0e0e0; display: block; margin-bottom: 0.5rem;">Tipo de contenido:</label>
        <select id="tipo-contenido-modal" style="width: 100%; padding: 0.8rem; background: rgba(15, 52, 96, 0.6); border: 2px solid rgba(233, 69, 96, 0.3); border-radius: 5px; color: #e0e0e0;">
          <option value="videojuegos">Videojuego</option>
          <option value="anime">Anime</option>
          <option value="peliculas">Película</option>
        </select>
      </div>
      <div style="display:flex; gap:0.75rem; align-items:center;">
        <div style="flex: 0 0 64px;">
          <img id="preview-nombre-modal" src="" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:6px;display:none;border:2px solid rgba(233,69,96,0.2);">
        </div>
        <div style="flex:1;">
          <label style="color: #e0e0e0; display: block; margin-bottom: 0.5rem;">Nombre:</label>
          <!-- Input con datalist: permite escribir cualquier título y sugiere los existentes -->
          <input id="nombre-item-modal" list="nombre-item-datalist" style="width: 100%; padding: 0.8rem; background: rgba(15, 52, 96, 0.6); border: 2px solid rgba(233, 69, 96, 0.3); border-radius: 5px; color: #e0e0e0;" required>
          <datalist id="nombre-item-datalist"></datalist>
        </div>
      </div>
      <div id="campo-horas-modal" style="display: none;">
        <label style="color: #e0e0e0; display: block; margin-bottom: 0.5rem;">Horas jugadas:</label>
        <input type="number" id="horas-jugadas-modal" placeholder="Ej: 50" min="0" style="width: 100%; padding: 0.8rem; background: rgba(15, 52, 96, 0.6); border: 2px solid rgba(233, 69, 96, 0.3); border-radius: 5px; color: #e0e0e0;">
      </div>
      <div>
        <label style="color: #e0e0e0; display: block; margin-bottom: 0.5rem;">Estado:</label>
        <select id="estado-item-modal" style="width: 100%; padding: 0.8rem; background: rgba(15, 52, 96, 0.6); border: 2px solid rgba(233, 69, 96, 0.3); border-radius: 5px; color: #e0e0e0;">
          <option value="completado">Completado</option>
          <option value="jugando">Jugando/Viendo</option>
          <option value="pendiente">Pendiente</option>
          <option value="abandonado">Abandonado</option>
        </select>
      </div>
      <button type="submit" style="padding: 1rem; background: #10366e; color: white; border: none; border-radius: 5px; font-weight: bold; cursor: pointer;">
        Agregar a Biblioteca
      </button>
    </form>
  `;

  mostrarModal('📖 Agregar a Mi Biblioteca', contenido);

  setTimeout(() => {
  const form = document.getElementById('form-agregar-biblioteca');
  const tipoSelect = document.getElementById('tipo-contenido-modal');
  const campoHoras = document.getElementById('campo-horas-modal');
  const nombreInput = document.getElementById('nombre-item-modal');
  const nombreDatalist = document.getElementById('nombre-item-datalist');

    // Usar helpers globales para obtener títulos e imágenes (definidos abajo)

    // Poblar el select de nombres según el tipo seleccionado
    function poblarNombres(tipo) {
      if (!nombreInput || !nombreDatalist) return;
      // Limpiar datalist
      nombreDatalist.innerHTML = '';
      const titulos = obtenerTitulosDePaginaGlobal(tipo);
      titulos.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t;
        nombreDatalist.appendChild(opt);
      });
      // Limpiar preview si input actual no coincide
      actualizarPreviewImagen(tipo, '');
    }

    // Actualiza la imagen de preview según el título seleccionado
    function actualizarPreviewImagen(tipo, titulo) {
      const preview = document.getElementById('preview-nombre-modal');
      if (!preview) return;
      if (!titulo) {
        preview.style.display = 'none';
        preview.src = '';
        return;
      }
      const src = obtenerImagenDeTituloGlobal(tipo, titulo);
      if (src) {
        preview.src = src;
        preview.style.display = 'block';
      } else {
        preview.style.display = 'none';
        preview.src = '';
      }
    }

  if (form && tipoSelect && campoHoras && nombreInput) {
      // Inicial poblado
      poblarNombres(tipoSelect.value);

      tipoSelect.addEventListener('change', function() {
        const tipo = this.value;
        // Mostrar/hide horas solo para videojuegos
        if (tipo === 'videojuegos') {
          campoHoras.style.display = 'block';
        } else {
          campoHoras.style.display = 'none';
        }
        poblarNombres(tipo);
      });

      // Mostrar preview cuando el usuario escriba o seleccione un título (input permite ambos)
      nombreInput.addEventListener('input', function() {
        actualizarPreviewImagen(tipoSelect.value, this.value);
      });

      // Si al abrir hay un valor por defecto, mostrar su imagen
      setTimeout(() => {
        const val = nombreInput.value;
        if (val) actualizarPreviewImagen(tipoSelect.value, val);
      }, 120);

      form.addEventListener('submit', function(e) {
        e.preventDefault();
        agregarABiblioteca();
      });
    }
  }, 100);
}

// ---------- Helpers globales para títulos e imágenes (reutilizables) ----------
function obtenerTitulosDePaginaGlobal(tipo) {
  const mapa = {
    videojuegos: 'cards-grid-Videojuegos',
    anime: 'cards-grid-Anime',
    peliculas: 'cards-grid-Peliculas'
  };
  const gridId = mapa[tipo];
  const resultados = [];
  if (!gridId) return resultados;
  const grid = document.getElementById(gridId);
  if (!grid) return resultados;
  grid.querySelectorAll('.card h3').forEach(h3 => {
    const texto = h3.textContent.trim();
    if (texto) resultados.push(texto);
  });
  return resultados;
}

function obtenerImagenDeTituloGlobal(tipo, titulo) {
  const mapa = {
    videojuegos: 'cards-grid-Videojuegos',
    anime: 'cards-grid-Anime',
    peliculas: 'cards-grid-Peliculas'
  };
  const gridId = mapa[tipo];
  if (!gridId) return null;
  const grid = document.getElementById(gridId);
  if (!grid) return null;
  const cards = grid.querySelectorAll('.card');
  for (const card of cards) {
    const h3 = card.querySelector('h3');
    if (!h3) continue;
    if (h3.textContent.trim().toLowerCase() === titulo.trim().toLowerCase()) {
      const img = card.querySelector('.card-image img') || card.querySelector('img');
      return img ? img.src : null;
    }
  }
  return null;
}


async function agregarABiblioteca() {
  const tipo = document.getElementById('tipo-contenido-modal').value;
  const nombre = document.getElementById('nombre-item-modal').value;
  const estado = document.getElementById('estado-item-modal').value;
  const horas = document.getElementById('horas-jugadas-modal')?.value || null;

  if (!nombre.trim()) {
    mostrarNotificacion('⚠️ Por favor ingresa un nombre', 'warning');
    return;
  }

  const nuevoItem = {
    nombre: nombre.trim(),
    estado: estado,
    fechaAgregado: new Date().toLocaleDateString('es-ES'),
    ...(tipo === 'videojuegos' && horas ? { horasJugadas: parseInt(horas) } : {})
  };

  database.biblioteca[tipo].push(nuevoItem);
  // Persistir inmediatamente en localStorage como respaldo
  try { saveBibliotecaLocal(); } catch (err) { console.warn('No se pudo guardar localmente inmediatamente', err); }
  
  const guardado = await guardarBiblioteca();
  
  if (guardado) {
    mostrarNotificacion(`✅ ${nombre} guardado en MongoDB!`, 'success');
    // También asegurar persistencia local tras sincronizar
    saveBibliotecaLocal();
  } else {
    mostrarNotificacion(`⚠️ ${nombre} agregado localmente, error al sincronizar`, 'warning');
  }
  
  cerrarModal();
  actualizarEstadisticasBiblioteca();
  console.log('Item agregado:', nuevoItem);
}

function mostrarBibliotecaCompleta() {
  let contenido = '<div style="display: flex; flex-direction: column; gap: 1.5rem;">';

  ['videojuegos', 'anime', 'peliculas'].forEach(categoria => {
    const items = database.biblioteca[categoria];
    const categoriaCapitalizada = categoria.charAt(0).toUpperCase() + categoria.slice(1);
    
    contenido += `
      <div>
        <h3 style="color:rgb(255, 255, 255); margin-bottom: 1rem; border-bottom: 2px solid rgba(250, 250, 250, 0.3); padding-bottom: 0.5rem;">
          ${categoriaCapitalizada} (${items.length})
        </h3>
    `;

    if (items.length === 0) {
      contenido += '<p style="color: #808080;">No tienes ningún item en esta categoría.</p>';
    } else {
      items.forEach((item, index) => {
        const iconoEstado = {
          'completado': 'Completado',
          'jugando': 'Jugando',
          'pendiente': 'Pendiente',
          'abandonado': 'Abandonado'
        };

        const infoHoras = item.horasJugadas ? 
          `<br><small style="color: #ffd700;">⏱️ ${item.horasJugadas} horas</small>` : '';

        contenido += `
          <div style="background: rgba(22, 33, 62, 0.6); padding: 1rem; margin-bottom: 0.8rem; border-radius: 8px; display: flex; justify-content: space-between; align-items: center;">
            <div style="flex: 1;">
              <strong style="color: #e0e0e0;">${item.nombre}</strong>
              <br>
              <small style="color: #808080;">Agregado: ${item.fechaAgregado}</small>
              ${infoHoras}
            </div>
            <div style="display: flex; gap: 0.5rem; align-items: center;">
              <span style="font-size: 1.5rem; margin-right: 0.5rem;">${iconoEstado[item.estado]}</span>
              <button onclick="editarItemBiblioteca('${categoria}', ${index})" style="background: #2196f3; color: white; border: none; padding: 0.5rem 0.8rem; border-radius: 5px; cursor: pointer; font-size: 0.9rem;">
                 Editar
              </button>
              <button onclick="eliminarItemBiblioteca('${categoria}', ${index})" style="background: #f44336; color: white; border: none; padding: 0.5rem 0.8rem; border-radius: 5px; cursor: pointer; font-size: 0.9rem;">
                Eliminar
              </button>
            </div>
          </div>
        `;
      });
    }

    contenido += '</div>';
  });

  contenido += '</div>';
  mostrarModal('📖 Mi Biblioteca Personal', contenido);
}

// Eliminar item de la biblioteca
async function eliminarItemBiblioteca(categoria, index) {
  const item = database.biblioteca[categoria][index];
  
  if (confirm(`¿Estás seguro de eliminar "${item.nombre}"?`)) {
    database.biblioteca[categoria].splice(index, 1);
    // Guardar cambios localmente antes de intentar sincronizar
    try { saveBibliotecaLocal(); } catch (err) { console.warn('Error guardando local tras eliminar', err); }

    const guardado = await guardarBiblioteca();
    
    if (guardado) {
      mostrarNotificacion('✅ Item eliminado correctamente', 'success');
      // Asegurar persistencia local tras sincronizar
      saveBibliotecaLocal();
    } else {
      mostrarNotificacion('⚠️ Error al eliminar de la base de datos', 'warning');
    }
    
    actualizarEstadisticasBiblioteca();
    cerrarModal();
    
    // Reabrir el modal actualizado
    setTimeout(() => mostrarBibliotecaCompleta(), 300);
  }
}

// Editar item de la biblioteca
function editarItemBiblioteca(categoria, index) {
  const item = database.biblioteca[categoria][index];
  
  const mostrarCampoHoras = categoria === 'videojuegos';
  const campoHoras = mostrarCampoHoras ? `
    <div>
      <label style="color: #e0e0e0; display: block; margin-bottom: 0.5rem;">Horas jugadas:</label>
      <input type="number" id="horas-edit-modal" value="${item.horasJugadas || ''}" placeholder="Ej: 50" min="0" style="width: 100%; padding: 0.8rem; background: rgba(15, 52, 96, 0.6); border: 2px solid rgba(233, 69, 96, 0.3); border-radius: 5px; color: #e0e0e0;">
    </div>
  ` : '';
  
  const contenido = `
    <form id="form-editar-biblioteca" style="display: flex; flex-direction: column; gap: 1rem;">
      <div style="display:flex; gap:0.75rem; align-items:center;">
        <div style="flex: 0 0 64px;">
          <img id="preview-nombre-edit-modal" src="" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:6px;display:none;border:2px solid rgba(233,69,96,0.2);">
        </div>
        <div style="flex:1;">
          <label style="color: #e0e0e0; display: block; margin-bottom: 0.5rem;">Nombre:</label>
          <input id="nombre-edit-modal" list="nombre-edit-datalist" style="width: 100%; padding: 0.8rem; background: rgba(15, 52, 96, 0.6); border: 2px solid rgba(233, 69, 96, 0.3); border-radius: 5px; color: #e0e0e0;" required>
          <datalist id="nombre-edit-datalist"></datalist>
        </div>
      </div>
      ${campoHoras}
      <div>
        <label style="color: #e0e0e0; display: block; margin-bottom: 0.5rem;">Estado:</label>
        <select id="estado-edit-modal" style="width: 100%; padding: 0.8rem; background: rgba(15, 52, 96, 0.6); border: 2px solid rgba(233, 69, 96, 0.3); border-radius: 5px; color: #e0e0e0;">
          <option value="completado" ${item.estado === 'completado' ? 'selected' : ''}>Completado</option>
          <option value="jugando" ${item.estado === 'jugando' ? 'selected' : ''}>Jugando/Viendo</option>
          <option value="pendiente" ${item.estado === 'pendiente' ? 'selected' : ''}>Pendiente</option>
          <option value="abandonado" ${item.estado === 'abandonado' ? 'selected' : ''}>Abandonado</option>
        </select>
      </div>
      <div style="display: flex; gap: 1rem;">
        <button type="button" onclick="cerrarModal(); setTimeout(() => mostrarBibliotecaCompleta(), 300);" style="flex: 1; padding: 1rem; background: #808080; color: white; border: none; border-radius: 5px; font-weight: bold; cursor: pointer;">
          Cancelar
        </button>
        <button type="submit" style="flex: 1; padding: 1rem; background: #e94560; color: white; border: none; border-radius: 5px; font-weight: bold; cursor: pointer;">
          Guardar Cambios
        </button>
      </div>
    </form>
  `;
  
  mostrarModal(' Editar Biblioteca Personal', contenido);
  
  setTimeout(() => {
    const form = document.getElementById('form-editar-biblioteca');
    const nombreInput = document.getElementById('nombre-edit-modal');
    const nombreDatalist = document.getElementById('nombre-edit-datalist');
    const preview = document.getElementById('preview-nombre-edit-modal');
    if (nombreInput && nombreDatalist) {
      // Poblar datalist desde la página usando helper global
      const titulos = obtenerTitulosDePaginaGlobal(categoria);
      nombreDatalist.innerHTML = '';
      titulos.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t;
        nombreDatalist.appendChild(opt);
      });

      // Prellenar input con el nombre actual
      nombreInput.value = item.nombre || '';

      // Actualizar preview cuando el usuario escribe o selecciona
      nombreInput.addEventListener('input', function() {
        const src = obtenerImagenDeTituloGlobal(categoria, this.value);
        if (src) {
          preview.src = src;
          preview.style.display = 'block';
        } else {
          preview.style.display = 'none';
          preview.src = '';
        }
      });

      // Mostrar preview inicial si aplica
      const inicial = nombreInput.value || item.nombre;
      const srcIni = inicial ? obtenerImagenDeTituloGlobal(categoria, inicial) : null;
      if (srcIni) {
        preview.src = srcIni;
        preview.style.display = 'block';
      }
    }

    if (form) {
      form.addEventListener('submit', async function(e) {
        e.preventDefault();
        await guardarEdicionBiblioteca(categoria, index);
      });
    }
  }, 100);
}

// Guardar la edición del item
async function guardarEdicionBiblioteca(categoria, index) {
  const nombre = document.getElementById('nombre-edit-modal').value;
  const estado = document.getElementById('estado-edit-modal').value;
  const horasInput = document.getElementById('horas-edit-modal');
  const horas = horasInput ? horasInput.value : null;
  
  if (!nombre.trim()) {
    mostrarNotificacion('⚠️ Por favor ingresa un nombre', 'warning');
    return;
  }
  
  // Actualizar el item
  database.biblioteca[categoria][index].nombre = nombre.trim();
  database.biblioteca[categoria][index].estado = estado;
  
  if (categoria === 'videojuegos' && horas) {
    database.biblioteca[categoria][index].horasJugadas = parseInt(horas);
  }
  // Guardar cambio local inmediatamente
  try { saveBibliotecaLocal(); } catch (err) { console.warn('Error guardando local tras editar', err); }
  
  const guardado = await guardarBiblioteca();
  
  if (guardado) {
    mostrarNotificacion('✅ Cambios guardados en MongoDB!', 'success');
    // Asegurar persistencia local tras sincronizar
    saveBibliotecaLocal();
  } else {
    mostrarNotificacion('⚠️ Error al guardar en la base de datos', 'warning');
  }
  
  actualizarEstadisticasBiblioteca();
  cerrarModal();
  
  // Reabrir el modal actualizado
  setTimeout(() => mostrarBibliotecaCompleta(), 300);
}

function actualizarEstadisticasBiblioteca() {
  const statCards = document.querySelectorAll('.stat-card');
  const categorias = ['videojuegos', 'anime', 'peliculas'];

  let totalGeneral = 0;
  statCards.forEach((card, index) => {
    if (index < 3) {
      const cantidad = database.biblioteca[categorias[index]].length;
      card.querySelector('.stat-number').textContent = cantidad;
      totalGeneral += cantidad;
    } else if (index === 3) {
      // Última tarjeta es el Total General
      card.querySelector('.stat-number').textContent = totalGeneral;
    }
  });
}

// ============================================
// SISTEMA DE MODALES
// ============================================

function mostrarModal(titulo, contenido) {
  let overlay = document.getElementById('modal-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'modal-overlay';
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.8);
      z-index: 9999;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 1rem;
    `;
    document.body.appendChild(overlay);
  }

  overlay.innerHTML = `
    <div style="
      background: linear-gradient(135deg, #0f3460 0%, #16213e 100%);
      border-radius: 10px;
      max-width: 600px;
      width: 100%;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
      border: 2px solid #10366e;
    ">
      <div style="padding: 1.5rem; border-bottom: 2px solid rgba(129, 125, 126, 0.3); display: flex; justify-content: space-between; align-items: center;">
        <h2 style="color:rgb(255, 255, 255); margin: 0;">${titulo}</h2>
        <button onclick="cerrarModal()" style="
          background: transparent;
          border: none;
          color: #10366e;
          font-size: 2rem;
          cursor: pointer;
          padding: 0;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
        ">×</button>
      </div>
      <div style="padding: 1.5rem;">
        ${contenido}
      </div>
    </div>
  `;

  overlay.addEventListener('click', function(e) {
    if (e.target === overlay) {
      cerrarModal();
    }
  });
}

function cerrarModal() {
  const overlay = document.getElementById('modal-overlay');
  if (overlay) {
    overlay.remove();
  }
}

// ============================================
// SISTEMA DE NOTIFICACIONES
// ============================================

function mostrarNotificacion(mensaje, tipo = 'info') {
  const colores = {
    success: '#48ff00ff',
    warning: '#f7f30dff',
    error: '#ff1100ff',
    info: '#4d4d4dff'
  };

  const notificacion = document.createElement('div');
  notificacion.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${colores[tipo]};
    color: white;
    padding: 1rem 1.5rem;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    z-index: 10000;
    animation: slideIn 0.3s ease;
    max-width: 300px;
  `;
  notificacion.textContent = mensaje;

  document.body.appendChild(notificacion);

  setTimeout(() => {
    notificacion.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notificacion.remove(), 300);
  }, 3000);
}

// Animaciones CSS y Estilos de las cards
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }

  .hover-card-flotante {
    position: absolute;
    z-index: 9999;
    width: 440px;
    max-width: 95vw;
    background: linear-gradient(135deg, #0f3460 0%, #16213e 100%);
    border-radius: 18px;
    box-shadow: 0 10px 40px rgba(0,0,0,0.7);
    border: 2px solid #10366e;
    overflow: hidden;
    animation: slideIn 0.2s;
    display: flex;
    flex-direction: column;
  }
  .hover-card-img-wrap {
    position: relative;
    width: 100%;
    height: 220px;
    overflow: hidden;
  }
  .hover-card-img-wrap img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .hover-card-categoria {
    position: absolute;
    top: 12px;
    right: 12px;
    background: #194485;
    color: #fff;
    padding: 4px 14px;
    border-radius: 12px;
    font-size: 0.95rem;
    font-weight: 600;
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  }
  .hover-card-content {
    padding: 1.2rem 1.5rem 1.2rem 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .hover-card-content h3 {
    color: #fff;
    margin: 0 0 0.3rem 0;
    font-size: 1.4rem;
  }
  .hover-card-content .rating {
    margin-bottom: 0.5rem;
  }
  .hover-card-content .card-description {
    color: #b0b0b0;
    font-size: 1rem;
    margin-bottom: 0.7rem;
  }
  .hover-card-content .card-stats {
    color: #808080;
    font-size: 0.95rem;
    margin-top: auto;
  }

  .card {
    width: 1000px !important;
    height: 600px !important;
    flex: 0 0 auto !important;
    display: flex !important;
    flex-direction: column !important;
    overflow: hidden !important;
    background: rgb(16, 23, 41) !important;
    border-radius: 10px !important;
    position: relative !important;
    transition: transform 0.3s ease !important;
  }

  .card:hover {
    transform: translateY(-5px) !important;
  }

  .card img {
    width: 100% !important;
    height: 300px !important;
    object-fit: cover !important;
    border-radius: 10px 10px 0 0 !important;
  }

  /* asegurar que la categoría no afecte el flujo y quede como badge sobre la imagen */
  .card .card-image {
    position: relative !important;
    overflow: hidden !important;
  }

  .card .card-category {
    position: absolute !important;
    top: 12px !important;
    right: 12px !important;
    background: rgba(25,68,133,0.95) !important;
    color: #fff !important;
    padding: 6px 12px !important;
    border-radius: 14px !important;
    font-size: 0.85rem !important;
    font-weight: 600 !important;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3) !important;
    z-index: 5 !important;
  }

  .card-content {
    padding: 15px !important;
    flex: 1 !important;
    display: flex !important;
    flex-direction: column !important;
  }

  .card h3 {
    color: white !important;
    margin: 0 0 10px 0 !important;
    font-size: 1.2rem !important;
  }

  .card .rating {
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
    margin: 6px 0 12px 0 !important;
    line-height: 1 !important;
  }

  .card .rating .stars {
    color: #ffd700 !important;
    font-size: 1.05rem !important;
    display: inline-block !important;
    line-height: 1 !important;
    vertical-align: middle !important;
    transform: translateY(1px) !important;
  }

  .card .rating-number {
    color: #ffffff !important;
    font-size: 0.95rem !important;
    margin-left: 6px !important;
    vertical-align: middle !important;
  }

  .card .card-description {
    color: #d1d7dc !important;
    font-size: 0.95rem !important;
    margin-bottom: 15px !important;
    flex: 1 !important;
    line-height: 1.45 !important;
  }

  .card .card-stats {
    color: rgba(255,255,255,0.7) !important;
    font-size: 0.88rem !important;
    margin-top: 8px !important;
  }

  .card .btn-primary {
    background: #10366e !important;
    color: white !important;
    border: none !important;
    padding: 16px 36px !important;
    border-radius: 5px !important;
    cursor: pointer !important;
    transition: background 0.3s ease !important;
    width: 100% !important;
    margin-top: 10px !important;
  }

  .card .btn-primary:hover {
    background: #194485 !important;
  }

  .cards-grid {
    display: flex !important;
    gap: 100px !important;
    overflow-x: auto !important;
    scroll-snap-type: x mandatory !important;
    padding: 80px !important;
    -webkit-overflow-scrolling: touch !important;
  }

  .cards-grid::-webkit-scrollbar {
    display: none !important;
  }

  .cards-container {
    position: relative !important;
    padding: 0 40px !important;
  }
`;
document.head.appendChild(style);

// ============================================
// SISTEMA DE NAVEGACIÓN DE CARTAS (FLECHAS)
// ============================================

/**
 * Función para navegar entre cartas con flechas
 * @param {string} section - Nombre de la sección (Videojuegos, Anime, Peliculas)
 * @param {number} direction - Dirección del scroll (1 para derecha, -1 para izquierda)
 */
function scrollCards(section, direction) {
  const cardsGrid = document.getElementById(`cards-grid-${section}`);
  if (!cardsGrid) return;

  // Obtener el ancho de una tarjeta incluyendo el gap
  const card = cardsGrid.querySelector('.card');
  if (!card) return;

  const cardStyle = window.getComputedStyle(card);
  const cardWidth = card.offsetWidth;
  const gap = parseInt(window.getComputedStyle(cardsGrid).gap) || 16;
  const scrollAmount = cardWidth + gap;

  // Realizar el scroll suave
  cardsGrid.scrollBy({
    left: scrollAmount * direction,
    behavior: 'smooth'
  });

  // Actualizar visibilidad de flechas después del scroll
  setTimeout(() => {
    updateArrowVisibility(section);
  }, 300);
}

/**
 * Actualizar la visibilidad de las flechas según la posición del scroll
 * @param {string} section - Nombre de la sección
 */
function updateArrowVisibility(section) {
  const cardsGrid = document.getElementById(`cards-grid-${section}`);
  if (!cardsGrid) return;

  const container = cardsGrid.closest('.cards-container');
  const leftArrow = container.querySelector('.nav-arrow-left');
  const rightArrow = container.querySelector('.nav-arrow-right');

  if (!leftArrow || !rightArrow) return;

  // Mostrar/ocultar flecha izquierda
  if (cardsGrid.scrollLeft <= 10) {
    leftArrow.style.opacity = '0.3';
    leftArrow.style.pointerEvents = 'none';
  } else {
    leftArrow.style.opacity = '1';
    leftArrow.style.pointerEvents = 'auto';
  }

  // Mostrar/ocultar flecha derecha
  const maxScroll = cardsGrid.scrollWidth - cardsGrid.clientWidth;
  if (cardsGrid.scrollLeft >= maxScroll - 10) {
    rightArrow.style.opacity = '0.3';
    rightArrow.style.pointerEvents = 'none';
  } else {
    rightArrow.style.opacity = '1';
    rightArrow.style.pointerEvents = 'auto';
  }
}

/**
 * Inicializar la navegación de cartas para todas las secciones
 */
function inicializarNavegacionCartas() {
  const sections = ['Videojuegos', 'Anime', 'Peliculas'];
  sections.forEach(section => {
    const grid = document.getElementById(`cards-grid-${section}`);
    if (!grid) return;
    // Agregar botón "Agregar Reseña" a cada card si no existe
    grid.querySelectorAll('.card').forEach(card => {
      if (!card.querySelector('.btn-add-review')) {
        const btn = document.createElement('button');
        btn.className = 'btn btn-secondary btn-add-review';
        btn.textContent = 'Agregar Reseña';
        btn.style.marginTop = '10px';
        btn.style.width = '100%';
        btn.onclick = mostrarModalAgregarResenaDesdeCard;
        // Insertar después del botón Ver Reseñas
        const btnVer = card.querySelector('.btn-primary');
        if (btnVer && btnVer.parentNode) {
          btnVer.parentNode.insertBefore(btn, btnVer.nextSibling);
        } else {
          card.appendChild(btn);
        }
      }
      // Hover card listeners
      card.addEventListener('mouseenter', mostrarHoverCard);
      card.addEventListener('mouseleave', ocultarHoverCard);
    });
    // Flechas
    const container = grid.closest('.cards-container');
    if (!container) return;
    const leftArrow = container.querySelector('.nav-arrow-left');
    const rightArrow = container.querySelector('.nav-arrow-right');
    if (leftArrow) {
      leftArrow.onclick = () => scrollCards(section, -1);
    }
    if (rightArrow) {
      rightArrow.onclick = () => scrollCards(section, 1);
    }
    // Actualizar visibilidad de flechas
    grid.addEventListener('scroll', () => updateArrowVisibility(section));
    updateArrowVisibility(section);
  });
  // Soporte para arrastre (drag) en dispositivos móviles
  sections.forEach(section => {
    const cardsGrid = document.getElementById(`cards-grid-${section}`);
    if (!cardsGrid) return;

    // Actualizar visibilidad inicial
    updateArrowVisibility(section);

    // Actualizar visibilidad cuando se hace scroll con el mouse/touch
    cardsGrid.addEventListener('scroll', () => {
      updateArrowVisibility(section);
    });

    let isDown = false;
    let startX;
    let scrollLeft;

    cardsGrid.addEventListener('mousedown', (e) => {
      isDown = true;
      cardsGrid.style.cursor = 'grabbing';
      startX = e.pageX - cardsGrid.offsetLeft;
      scrollLeft = cardsGrid.scrollLeft;
    });

    cardsGrid.addEventListener('mouseleave', () => {
      isDown = false;
      cardsGrid.style.cursor = 'grab';
    });

    cardsGrid.addEventListener('mouseup', () => {
      isDown = false;
      cardsGrid.style.cursor = 'grab';
    });

    cardsGrid.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - cardsGrid.offsetLeft;
      const walk = (x - startX) * 2;
      cardsGrid.scrollLeft = scrollLeft - walk;
    });
  });
}

// ============================================
// HOVER CARD (CUADRO FLOTANTE AL PASAR EL MOUSE)
// ============================================

let hoverCardTimeout = null;
let hoverCardElement = null;

function crearHoverCard(card) {
  if (hoverCardElement) hoverCardElement.remove();
  const rect = card.getBoundingClientRect();
  const imgSrc = card.querySelector('img')?.src || '';
  const titulo = card.querySelector('h3')?.textContent || '';
  const categoria = card.querySelector('.card-category')?.textContent || '';
  const descripcion = card.querySelector('.card-description')?.textContent || '';
  const rating = card.querySelector('.rating')?.innerHTML || '';
  const stats = card.querySelector('.card-stats')?.innerHTML || '';

  hoverCardElement = document.createElement('div');
  hoverCardElement.className = 'hover-card-flotante';
  hoverCardElement.innerHTML = `
    <div class="hover-card-img-wrap">
      <img src="${imgSrc}" alt="${titulo}" />
      <span class="hover-card-categoria">${categoria}</span>
    </div>
    <div class="hover-card-content">
      <h3>${titulo}</h3>
      <div class="rating">${rating}</div>
      <p class="card-description">${descripcion}</p>
      <div class="card-stats">${stats}</div>
    </div>
  `;
  document.body.appendChild(hoverCardElement);
  // Posicionar el hover card cerca de la carta
  const top = window.scrollY + rect.top - 80;
  const left = window.scrollX + rect.left + rect.width/2 - 220;
  hoverCardElement.style.top = `${Math.max(top, 20)}px`;
  hoverCardElement.style.left = `${Math.max(left, 10)}px`;
}

function mostrarHoverCard(e) {
  const card = e.currentTarget;
  hoverCardTimeout = setTimeout(() => crearHoverCard(card), 300);
}

function ocultarHoverCard() {
  clearTimeout(hoverCardTimeout);
  if (hoverCardElement) {
    hoverCardElement.remove();
    hoverCardElement = null;
  }
}