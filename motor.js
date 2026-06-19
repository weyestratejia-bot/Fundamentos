// ==================================================
// motor.js
// MMA ARENA - Lógica de acceso y UX mejorada
// Transiciones suaves, validación y experiencia fluida
// ==================================================

document.addEventListener('DOMContentLoaded', () => {
    // ====== ELEMENTOS DEL DOM ======
    const loginScreen = document.getElementById('pantalla-login');
    const webContent = document.getElementById('contenido-web');
    const loginForm = document.getElementById('formAcceso');
    const errorMsg = document.getElementById('error-msg');
    const nombreInput = document.getElementById('nombre');
    const passInput = document.getElementById('pass');

    // elementos donde se muestra el nombre del guerrero
    const nombreSpanNav = document.getElementById('nombreGuerreroNav');
    const nombreSpanMain = document.getElementById('nombreGuerreroSpan'); // (dentro del main dinamico agregado)
    
    // Verificamos que existan los elementos requeridos
    if (!loginForm || !loginScreen || !webContent) {
        console.warn('⚠️ Elementos críticos no encontrados');
        return;
    }

    // Función para actualizar el nombre en UI (header nav y main)
    function actualizarNombreUI(username) {
        // Actualizar en navbar
        if (nombreSpanNav) {
            nombreSpanNav.innerText = username;
        }
        // También actualizar dentro del main (si existe el elemento)
        const posibleSpanMain = document.getElementById('nombreGuerreroSpan');
        if (posibleSpanMain) {
            posibleSpanMain.innerText = username;
        } else {
            // Podría no existir aún, pero lo creamos por si acaso
            const mainFight = document.querySelector('.main-fight');
            if (mainFight && !document.getElementById('nombreGuerreroSpan')) {
                const newSpan = document.createElement('span');
                newSpan.id = 'nombreGuerreroSpan';
                newSpan.style.display = 'none';
                newSpan.innerText = username;
                mainFight.appendChild(newSpan);
            }
        }
    }

    // Función que ejecuta el acceso exitoso
    function realizarAcceso(username) {
        // Añadir clase para ocultar login con elegancia
        loginScreen.classList.add('ocultar-login');
        // Mostrar el contenido principal
        webContent.classList.add('mostrar-web');
        
        // Actualizar nombre en toda la interfaz
        actualizarNombreUI(username);
        
        // Limpiar mensajes de error
        if (errorMsg) errorMsg.innerText = '';
        
        // Guardar autenticación en sessionStorage para persistencia (no pedir login al recargar)
        sessionStorage.setItem('mma_auth', 'true');
        sessionStorage.setItem('mma_username', username);
        
        // Agregar un pequeño efecto visual al contenido
        document.body.style.overflow = 'auto';
        
        // Log consola
        console.log(`✅ ACCESO AUTORIZADO: ${username} — BIENVENIDO AL OCTÁGONO`);
        
        // Disparar evento de bienvenida sutil
        mostrarNotificacionBienvenida(username);
    }
    
    // Notificación pequeña estilo toast (opcional pero elegante)
    function mostrarNotificacionBienvenida(username) {
        // Creamos un div flotante temporal que se desvanece
        const toast = document.createElement('div');
        toast.innerHTML = `🥊 BIENVENIDO, ${username.toUpperCase()} 🥊`;
        toast.style.position = 'fixed';
        toast.style.bottom = '30px';
        toast.style.left = '50%';
        toast.style.transform = 'translateX(-50%)';
        toast.style.backgroundColor = '#b91c1c';
        toast.style.color = 'white';
        toast.style.padding = '12px 24px';
        toast.style.borderRadius = '60px';
        toast.style.fontWeight = 'bold';
        toast.style.zIndex = '9999';
        toast.style.fontFamily = "'Inter', sans-serif";
        toast.style.boxShadow = '0 0 20px rgba(185, 28, 28, 0.6)';
        toast.style.backdropFilter = 'blur(8px)';
        toast.style.letterSpacing = '1px';
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 800);
        }, 2500);
    }
    
    // Validar credenciales (sistema seguro)
    function validarCredenciales(usuario, pass) {
        // Credencial oficial requerida
        const credencialValida = (usuario === "guerrero" && pass === "fight123");
        
        // Se puede expandir en el futuro, pero mantenemos la base
        return credencialValida;
    }
    
    // Manejador de submit del login
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const usuario = nombreInput.value.trim();
        const password = passInput.value.trim();
        
        // Validación campos vacíos
        if (!usuario || !password) {
            if (errorMsg) {
                errorMsg.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Completa tu nombre y código de combate';
                errorMsg.style.color = '#f87171';
                errorMsg.style.fontSize = '0.75rem';
            }
            // efecto de vibración en el input vacío
            const emptyInput = !usuario ? nombreInput : passInput;
            emptyInput.style.borderColor = '#ef4444';
            setTimeout(() => emptyInput.style.borderColor = '#262626', 500);
            return;
        }
        
        // Comprobar credenciales
        if (validarCredenciales(usuario, password)) {
            realizarAcceso(usuario);
        } else {
            // error de acceso denegado con estilo
            if (errorMsg) {
                errorMsg.innerHTML = '<i class="fas fa-skull-crossbones"></i> ACCESO DENEGADO. Credenciales inválidas.';
                errorMsg.style.color = '#ff6b6b';
                errorMsg.style.fontWeight = '600';
            }
            // animar card login
            const loginCard = document.querySelector('.login-card');
            if (loginCard) {
                loginCard.style.animation = 'shake 0.4s ease-in-out 0s 1';
                setTimeout(() => { if(loginCard) loginCard.style.animation = ''; }, 400);
            }
            // limpiar campo contraseña por seguridad
            passInput.value = '';
            passInput.focus();
            
            // Eliminar mensaje después de 3 segundos para limpieza
            setTimeout(() => {
                if (errorMsg && errorMsg.innerText.includes('DENEGADO')) {
                    errorMsg.innerText = '';
                }
            }, 3000);
        }
    });
    
    // Efecto de limpiar error cuando el usuario escribe
    const clearErrorOnInput = () => {
        if (errorMsg) errorMsg.innerText = '';
        // restaurar borde normal
        nombreInput.style.borderColor = '#262626';
        passInput.style.borderColor = '#262626';
    };
    nombreInput.addEventListener('input', clearErrorOnInput);
    passInput.addEventListener('input', clearErrorOnInput);
    
    // VERIFICAR SESIÓN ACTIVA (al cargar si ya estaba logueado)
    const alreadyAuthenticated = sessionStorage.getItem('mma_auth');
    const savedUsername = sessionStorage.getItem('mma_username');
    
    if (alreadyAuthenticated === 'true' && savedUsername) {
        // Evitar recargar pidiendo login nuevamente
        if (loginScreen && webContent) {
            realizarAcceso(savedUsername);
        }
    }
    
    // Agregar animación personalizada para el login shake
    const styleShake = document.createElement('style');
    styleShake.textContent = `
        @keyframes shake {
            0% { transform: translateX(0px); }
            25% { transform: translateX(-8px); }
            75% { transform: translateX(8px); }
            100% { transform: translateX(0); }
        }
    `;
    document.head.appendChild(styleShake);
    
    // Mejora UX: si el usuario ya está autenticado pero el contenido no se muestra (por si acaso)
    if (alreadyAuthenticated === 'true' && webContent && !webContent.classList.contains('mostrar-web')) {
        realizarAcceso(savedUsername || 'LuisSolis');
    }
    
    // Prevenir zoom excesivo en inputs en móvil
    const allInputs = document.querySelectorAll('input');
    allInputs.forEach(input => {
        input.addEventListener('touchstart', () => {
            input.style.fontSize = '16px';
        });
    });
    
    // efecto hover elegante a los botones interactivos (solo visual)
    console.log('MMA ARENA — Interfaz cargada, listo para la guerra 🔥');
});

const boton = document.getElementById("cambio");

boton.addEventListener("click", () => {
  boton.textContent = "ASIENTO RESERVADO";
  boton.style.backgroundColor = "#11ff00";
  boton.style.color = "white";
  boton.style.fontWeight = "bold";
  boton.style.boxShadow = "0 0 20px rgba(17, 255, 0, 0.8)";
});



// ============================================
// VIDEOS.JS - Funcionalidades para la página de videos
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    
    // Mostrar nombre del usuario si está logueado
    const savedUser = sessionStorage.getItem('mma_username');
    const nombreNav = document.getElementById('nombreGuerreroNav');
    if (savedUser && nombreNav) {
        nombreNav.innerText = savedUser;
    }

    // Función para notificaciones
    function showToast(message, icon = 'fa-check-circle', color = '#22c55e') {
        const toast = document.createElement('div');
        toast.style.position = 'fixed';
        toast.style.bottom = '30px';
        toast.style.right = '30px';
        toast.style.backgroundColor = '#1a1a1a';
        toast.style.borderLeft = `4px solid ${color}`;
        toast.style.color = '#f5f5f5';
        toast.style.padding = '12px 20px';
        toast.style.borderRadius = '12px';
        toast.style.fontWeight = '500';
        toast.style.zIndex = '9999';
        toast.style.fontFamily = "'Inter', sans-serif'";
        toast.style.boxShadow = '0 4px 12px rgba(0,0,0,0.5)';
        toast.style.display = 'flex';
        toast.style.alignItems = 'center';
        toast.style.gap = '10px';
        toast.innerHTML = `<i class="fas ${icon}" style="color: ${color}"></i> ${message}`;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s';
            setTimeout(() => toast.remove(), 300);
        }, 2500);
    }

    // ===== FUNCIÓN PARA CARGAR VIDEO =====
    window.cargarVideo = function(titulo, videoSrc) {
        console.log("Cargando video:", titulo, videoSrc); // <-- PARA VER SI FUNCIONA
        
        const featuredTitle = document.getElementById('videoTitle');
        if (featuredTitle) {
            featuredTitle.innerHTML = titulo;
        }
        
        const videoPlayer = document.getElementById('mainVideo');
        if (videoPlayer) {
            videoPlayer.src = videoSrc;
            videoPlayer.load();
            showToast(`🎬 Reproduciendo: ${titulo}`, 'fa-play', '#3b82f6');
            
            videoPlayer.addEventListener('canplay', function() {
                videoPlayer.play();
            }, { once: true });
        } else {
            console.error("No se encontró el reproductor");
            showToast('Error al cargar el video', 'fa-exclamation-triangle', '#ef4444');
        }
    };

    // Botón Me gusta
    document.querySelectorAll('.like-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            showToast('¡Gracias por tu like! 🥊', 'fa-thumbs-up', '#ef4444');
        });
    });

    // Botón Compartir
    document.querySelectorAll('.share-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            navigator.clipboard.writeText(window.location.href);
            showToast('¡Enlace copiado!', 'fa-share', '#3b82f6');
        });
    });

    console.log('✅ videos.js cargado correctamente');
});





// ============================================
// PELEADORES.JS - Galería interactiva de luchadores
// ============================================

const fightersData = [
    {
        id: 1,
        name: "Ilia Topuria",
        nickname: "El Matador",
        record: "15-0",
        style: "Striker / Sumisiones",
        bio: "Ilia Topuria es un prodigio georgiano-español con un récord perfecto. Su pegada es cirugía y su suelo es letal. Campeón indiscutible peso pluma, ha noqueado a leyendas y sometido a invictos.",
        image: "https://via.placeholder.com/400x400/2a1a1a/ef4444?text=TOPURIA",
        champion: true,
        height: "1.70 m",
        weight: "66 kg",
        winsByKO: 10,
        winsBySub: 5
    },
    {
        id: 2,
        name: "Islam Makhachev",
        nickname: "El Águila",
        record: "25-1",
        style: "Sambo / Grappling",
        bio: "Discípulo de Khabib, Islam es un depredador en el suelo. Su dominio en el clinch y transiciones son de otro nivel. Campeón mundial de peso ligero.",
        image: "https://via.placeholder.com/400x400/2a1a1a/b91c1c?text=MAKHACHEV",
        champion: true,
        height: "1.78 m",
        weight: "70 kg",
        winsByKO: 5,
        winsBySub: 12
    },
    {
        id: 3,
        name: "Alex Pereira",
        nickname: "Poatan",
        record: "9-2",
        style: "Kickboxing élite",
        bio: "Ex campeón de dos divisiones en kickboxing. Su poder en manos y piernas es aterrador. Posee una precisión milimétrica.",
        image: "https://via.placeholder.com/400x400/1f1a1a/ef4444?text=PEREIRA",
        champion: false,
        height: "1.93 m",
        weight: "84 kg",
        winsByKO: 8,
        winsBySub: 0
    },
    {
        id: 4,
        name: "Leon Edwards",
        nickname: "Rocky",
        record: "22-3",
        style: "Striker preciso",
        bio: "Campeón wélter con una patada legendaria que cambió la historia. Su inteligencia en el octágono y cardio infinito lo han llevado a la cima.",
        image: "https://via.placeholder.com/400x400/2a1a1a/facc15?text=EDWARDS",
        champion: false,
        height: "1.83 m",
        weight: "77 kg",
        winsByKO: 8,
        winsBySub: 3
    },
    {
        id: 5,
        name: "Sean O'Malley",
        nickname: "Suga",
        record: "17-1",
        style: "Boxeo / Movimientos",
        bio: "Artista del KO, estilo extravagante pero efectivo. Campeón gallo con reflejos sobrenaturales y precisión de francotirador.",
        image: "https://via.placeholder.com/400x400/1a1a1a/b91c1c?text=OMALLEY",
        champion: false,
        height: "1.80 m",
        weight: "61 kg",
        winsByKO: 12,
        winsBySub: 1
    },
    {
        id: 6,
        name: "Justin Gaethje",
        nickname: "The Highlight",
        record: "25-4",
        style: "MMA agresivo",
        bio: "Sin miedo, siempre hacia adelante. Posee una de las mandíbulas más duras y combinaciones explosivas. Leyenda del espectáculo.",
        image: "https://via.placeholder.com/400x400/2a1e1e/ef4444?text=GAETHJE",
        champion: false,
        height: "1.80 m",
        weight: "70 kg",
        winsByKO: 20,
        winsBySub: 1
    }
];

function showToast(message, isChampion = false) {
    const toast = document.createElement('div');
    toast.style.position = 'fixed';
    toast.style.bottom = '30px';
    toast.style.left = '50%';
    toast.style.transform = 'translateX(-50%)';
    toast.style.backgroundColor = isChampion ? '#facc15' : '#b91c1c';
    toast.style.color = isChampion ? '#1a1a1a' : '#ffffff';
    toast.style.padding = '10px 24px';
    toast.style.borderRadius = '50px';
    toast.style.fontWeight = 'bold';
    toast.style.zIndex = '10000';
    toast.style.fontSize = '0.85rem';
    toast.style.boxShadow = '0 0 15px rgba(0,0,0,0.5)';
    toast.style.fontFamily = "'Inter', sans-serif";
    toast.innerHTML = isChampion ? `<i class="fas fa-crown"></i> ${message}` : `<i class="fas fa-fist-raised"></i> ${message}`;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s';
        setTimeout(() => toast.remove(), 400);
    }, 2200);
}

function renderFighters() {
    const grid = document.getElementById('fightersGrid');
    const totalSpan = document.getElementById('totalFighters');
    const championsSpan = document.getElementById('totalChampions');
    
    if (!grid) return;
    
    const champions = fightersData.filter(f => f.champion).length;
    if (totalSpan) totalSpan.textContent = fightersData.length;
    if (championsSpan) championsSpan.textContent = champions;
    
    grid.innerHTML = '';
    
    fightersData.forEach(fighter => {
        const card = document.createElement('div');
        card.className = `fighter-card ${fighter.champion ? 'champion-card' : ''}`;
        card.setAttribute('data-id', fighter.id);
        
        card.innerHTML = `
            <div class="fighter-img-container">
                <img class="fighter-img" src="${fighter.image}" alt="${fighter.name}" onerror="this.src='https://via.placeholder.com/400x400/111/ef4444?text=${fighter.name.charAt(0)}'">
                ${fighter.champion ? `<div class="champion-badge-corner"><i class="fas fa-crown"></i> CAMPEÓN</div>` : ''}
                <div class="fighter-overlay">
                    <span class="fighter-record">${fighter.record}</span>
                </div>
            </div>
            <div class="fighter-info">
                <div class="fighter-name">
                    ${fighter.name} ${fighter.champion ? '<i class="fas fa-trophy" style="color:#facc15; font-size:1.1rem;"></i>' : ''}
                </div>
                <div class="fighter-nick">"${fighter.nickname}"</div>
                <div class="fighter-style">
                    <i class="fas fa-fist-raised"></i> ${fighter.style}
                </div>
            </div>
        `;
        
        card.addEventListener('click', () => {
            showFighterDetail(fighter.id);
            const panel = document.getElementById('fighterDetailPanel');
            if (panel) {
                panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            if (fighter.champion) {
                showToast(`${fighter.name} es CAMPEÓN, aura dorada 👑`, true);
            } else {
                showToast(`${fighter.name} - Perfil cargado`, false);
            }
        });
        
        grid.appendChild(card);
    });
}

function showFighterDetail(id) {
    const fighter = fightersData.find(f => f.id === id);
    const panel = document.getElementById('fighterDetailPanel');
    
    if (!fighter || !panel) return;
    
    const isChampion = fighter.champion;
    const championGlowClass = isChampion ? 'champion-glow' : '';
    
    panel.innerHTML = `
        <div class="detail-inner">
            <div class="detail-avatar">
                <img src="${fighter.image}" alt="${fighter.name}" class="${championGlowClass}" onerror="this.src='https://via.placeholder.com/280x280/111/facc15?text=CHAMP'">
            </div>
            <div class="detail-info">
                <div class="detail-name">
                    ${fighter.name} ${isChampion ? '<i class="fas fa-crown" style="color:#facc15; margin-left:8px;"></i>' : ''}
                </div>
                <div class="detail-nick">"${fighter.nickname}"</div>
                <div class="detail-stats">
                    <div class="stat-box"><div class="stat-number">${fighter.record}</div><div class="stat-label">RÉCORD</div></div>
                    <div class="stat-box"><div class="stat-number">${fighter.winsByKO || 0}</div><div class="stat-label">KO's</div></div>
                    <div class="stat-box"><div class="stat-number">${fighter.winsBySub || 0}</div><div class="stat-label">SUMISIONES</div></div>
                    <div class="stat-box"><div class="stat-number">${fighter.height || 'N/A'}</div><div class="stat-label">ALTURA</div></div>
                    <div class="stat-box"><div class="stat-number">${fighter.weight || 'N/A'}</div><div class="stat-label">PESO</div></div>
                </div>
                <div class="detail-style-badge">
                    <i class="fas fa-tachometer-alt"></i> ESTILO: ${fighter.style}
                </div>
                <div class="detail-bio">
                    <strong><i class="fas fa-skull"></i> HISTORIAL DE GUERRA</strong><br>
                    ${fighter.bio}
                </div>
                ${isChampion ? `<div class="champion-banner"><i class="fas fa-trophy" style="color:#facc15;"></i> CAMPEÓN DEFENSOR DEL CINTURÓN — RESPETO ABSOLUTO</div>` : ''}
            </div>
        </div>
    `;
}

function loadUserFromSession() {
    const savedUser = sessionStorage.getItem('mma_username');
    const nombreSpan = document.getElementById('nombreGuerreroNav');
    if (savedUser && nombreSpan) {
        nombreSpan.innerText = savedUser;
    } else if (nombreSpan) {
        nombreSpan.innerText = "Luchador";
    }
}

document.addEventListener('DOMContentLoaded', () => {
    renderFighters();
    loadUserFromSession();
});




// ============================================
// RANKING.JS - Tabla de clasificación
// ============================================

const rankingsData = {
    pluma: [
        { pos: 1, name: "Ilia Topuria", record: "15-0", champion: true, country: "España", wins: 15, losses: 0 },
        { pos: 2, name: "Alexander Volkanovski", record: "26-4", champion: false, country: "Australia", wins: 26, losses: 4 },
        { pos: 3, name: "Max Holloway", record: "25-7", champion: false, country: "USA", wins: 25, losses: 7 },
        { pos: 4, name: "Yair Rodriguez", record: "16-4", champion: false, country: "México", wins: 16, losses: 4 },
        { pos: 5, name: "Brian Ortega", record: "16-3", champion: false, country: "USA", wins: 16, losses: 3 },
        { pos: 6, name: "Josh Emmett", record: "18-4", champion: false, country: "USA", wins: 18, losses: 4 },
        { pos: 7, name: "Calvin Kattar", record: "23-7", champion: false, country: "USA", wins: 23, losses: 7 },
        { pos: 8, name: "Arnold Allen", record: "19-2", champion: false, country: "Inglaterra", wins: 19, losses: 2 },
        { pos: 9, name: "Giga Chikadze", record: "15-3", champion: false, country: "Georgia", wins: 15, losses: 3 },
        { pos: 10, name: "Bryce Mitchell", record: "16-2", champion: false, country: "USA", wins: 16, losses: 2 }
    ],
    ligero: [
        { pos: 1, name: "Islam Makhachev", record: "25-1", champion: true, country: "Rusia", wins: 25, losses: 1 },
        { pos: 2, name: "Charles Oliveira", record: "34-9", champion: false, country: "Brasil", wins: 34, losses: 9 },
        { pos: 3, name: "Justin Gaethje", record: "25-4", champion: false, country: "USA", wins: 25, losses: 4 },
        { pos: 4, name: "Dustin Poirier", record: "29-8", champion: false, country: "USA", wins: 29, losses: 8 },
        { pos: 5, name: "Arman Tsarukyan", record: "21-3", champion: false, country: "Armenia", wins: 21, losses: 3 },
        { pos: 6, name: "Michael Chandler", record: "23-8", champion: false, country: "USA", wins: 23, losses: 8 },
        { pos: 7, name: "Beneil Dariush", record: "22-5-1", champion: false, country: "USA", wins: 22, losses: 5 },
        { pos: 8, name: "Mateusz Gamrot", record: "23-2", champion: false, country: "Polonia", wins: 23, losses: 2 },
        { pos: 9, name: "Rafael Fiziev", record: "12-3", champion: false, country: "Azerbaiyán", wins: 12, losses: 3 },
        { pos: 10, name: "Dan Hooker", record: "23-12", champion: false, country: "Nueva Zelanda", wins: 23, losses: 12 }
    ],
    welter: [
        { pos: 1, name: "Leon Edwards", record: "22-3", champion: true, country: "Inglaterra", wins: 22, losses: 3 },
        { pos: 2, name: "Kamaru Usman", record: "20-3", champion: false, country: "Nigeria", wins: 20, losses: 3 },
        { pos: 3, name: "Colby Covington", record: "17-4", champion: false, country: "USA", wins: 17, losses: 4 },
        { pos: 4, name: "Shavkat Rakhmonov", record: "18-0", champion: false, country: "Kazajistán", wins: 18, losses: 0 },
        { pos: 5, name: "Belal Muhammad", record: "23-3", champion: false, country: "USA", wins: 23, losses: 3 },
        { pos: 6, name: "Gilbert Burns", record: "22-6", champion: false, country: "Brasil", wins: 22, losses: 6 },
        { pos: 7, name: "Stephen Thompson", record: "17-6-1", champion: false, country: "USA", wins: 17, losses: 6 },
        { pos: 8, name: "Geoff Neal", record: "15-5", champion: false, country: "USA", wins: 15, losses: 5 },
        { pos: 9, name: "Sean Brady", record: "16-1", champion: false, country: "USA", wins: 16, losses: 1 },
        { pos: 10, name: "Vicente Luque", record: "22-9-1", champion: false, country: "Brasil", wins: 22, losses: 9 }
    ],
    medio: [
        { pos: 1, name: "Dricus Du Plessis", record: "21-2", champion: true, country: "Sudáfrica", wins: 21, losses: 2 },
        { pos: 2, name: "Sean Strickland", record: "28-5", champion: false, country: "USA", wins: 28, losses: 5 },
        { pos: 3, name: "Robert Whittaker", record: "25-7", champion: false, country: "Australia", wins: 25, losses: 7 },
        { pos: 4, name: "Jared Cannonier", record: "17-6", champion: false, country: "USA", wins: 17, losses: 6 },
        { pos: 5, name: "Marvin Vettori", record: "19-6-1", champion: false, country: "Italia", wins: 19, losses: 6 },
        { pos: 6, name: "Paulo Costa", record: "14-2", champion: false, country: "Brasil", wins: 14, losses: 2 },
        { pos: 7, name: "Roman Dolidze", record: "12-3", champion: false, country: "Georgia", wins: 12, losses: 3 },
        { pos: 8, name: "Brendan Allen", record: "23-5", champion: false, country: "USA", wins: 23, losses: 5 },
        { pos: 9, name: "Jack Hermansson", record: "23-8", champion: false, country: "Suecia", wins: 23, losses: 8 },
        { pos: 10, name: "Nassourdine Imavov", record: "13-4", champion: false, country: "Francia", wins: 13, losses: 4 }
    ]
};

function renderRanking(category) {
    const container = document.getElementById('rankingContainer');
    const data = rankingsData[category];
    if (!data) return;

    let html = `
        <div class="ranking-header">
            <div class="ranking-category-title">
                <i class="fas fa-trophy"></i> Categoría: ${getCategoryName(category)}
            </div>
        </div>
        <table class="ranking-table">
            <thead>
                <tr>
                    <th>#</th>
                    <th>Peleador</th>
                    <th>País</th>
                    <th>Récord</th>
                    <th>Victorias</th>
                    <th>Derrotas</th>
                    <th>Estado</th>
                </tr>
            </thead>
            <tbody>
    `;

    data.forEach(f => {
        html += `
            <tr class="${f.champion ? 'champion-row' : ''}">
                <td class="rank-number">${f.pos}</td>
                <td class="fighter-name-cell">
                    <strong>${f.name}</strong>
                    ${f.nickname ? `<span class="fighter-nick-small">"${f.nickname}"</span>` : ''}
                </td>
                <td><i class="fas fa-flag"></i> ${f.country}</td>
                <td class="record-cell">${f.record}</td>
                <td class="wins-cell">${f.wins}</td>
                <td class="losses-cell">${f.losses}</td>
                <td>${f.champion ? '<span class="champion-badge-table"><i class="fas fa-crown"></i> CAMPEÓN</span>' : '<span class="contender-badge">Contendiente</span>'}</td>
            </tr>
        `;
    });

    html += `</tbody></table>`;
    container.innerHTML = html;
}

function getCategoryName(cat) {
    const names = {
        pluma: "Peso Pluma (66 kg)",
        ligero: "Peso Ligero (70 kg)",
        welter: "Peso Wélter (77 kg)",
        medio: "Peso Medio (84 kg)"
    };
    return names[cat] || cat;
}

function showToast(message, isChampion = false) {
    const toast = document.createElement('div');
    toast.style.position = 'fixed';
    toast.style.bottom = '30px';
    toast.style.left = '50%';
    toast.style.transform = 'translateX(-50%)';
    toast.style.backgroundColor = isChampion ? '#facc15' : '#b91c1c';
    toast.style.color = isChampion ? '#1a1a1a' : '#ffffff';
    toast.style.padding = '10px 24px';
    toast.style.borderRadius = '50px';
    toast.style.fontWeight = 'bold';
    toast.style.zIndex = '10000';
    toast.style.fontSize = '0.85rem';
    toast.style.fontFamily = "'Inter', sans-serif";
    toast.innerHTML = isChampion ? `<i class="fas fa-crown"></i> ${message}` : `<i class="fas fa-fist-raised"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s';
        setTimeout(() => toast.remove(), 400);
    }, 2000);
}

function loadUserFromSession() {
    const savedUser = sessionStorage.getItem('mma_username');
    const nombreSpan = document.getElementById('nombreGuerreroNav');
    if (savedUser && nombreSpan) {
        nombreSpan.innerText = savedUser;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    renderRanking('pluma');
    loadUserFromSession();

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const category = btn.dataset.cat;
            renderRanking(category);
            showToast(`Mostrando ranking ${btn.textContent}`, false);
        });
    });
});



// ============================================
// DATOS DE LOS EVENTOS
// ============================================
const eventsData = [
    {
        id: 1,
        name: "UFC 330: Topuria vs Gaethje",
        date: "2026-06-15T00:00:00",
        location: "T-Mobile Arena, Las Vegas",
        mainEvent: "Ilia Topuria (c) vs Justin Gaethje",
        card: [
            "🏆 Ilia Topuria vs Justin Gaethje - Título Peso Pluma",
            "💪 Alex Pereira vs Jamahal Hill - Peso Semipesado",
            "⚡ Sean O'Malley vs Merab Dvalishvili - Peso Gallo",
            "🔥 Dustin Poirier vs Beneil Dariush - Peso Ligero",
            "🎯 Bo Nickal vs Cody Brundage - Peso Medio"
        ],
        price: "$250 - $1500",
        ticketsAvailable: true
    },
    {
        id: 2,
        name: "Fight Night: Edwards vs Covington",
        date: "2026-06-28T00:00:00",
        location: "The O2, Londres",
        mainEvent: "Leon Edwards (c) vs Colby Covington",
        card: [
            "🏆 Leon Edwards vs Colby Covington - Título Peso Wélter",
            "🇬🇧 Tom Aspinall vs Marcin Tybura - Peso Pesado",
            "🥊 Molly McCann vs Juliana Miller - Peso Mosca",
            "👊 Paddy Pimblett vs Jared Gordon - Peso Ligero",
            "🔪 Arnold Allen vs Giga Chikadze - Peso Pluma"
        ],
        price: "$150 - $800",
        ticketsAvailable: true
    },
    {
        id: 3,
        name: "Noche de Eliminatorias",
        date: "2026-07-12T00:00:00",
        location: "Arena CDMX, México",
        mainEvent: "Yair Rodriguez vs Brian Ortega 2",
        card: [
            "🇲🇽 Yair Rodriguez vs Brian Ortega - Peso Pluma",
            "🇲🇽 Brandon Moreno vs Amir Albazi - Peso Mosca",
            "🇲🇽 Manuel Torres vs Ignacio Bahamondes - Peso Ligero",
            "🇲🇽 Loopy Godinez vs Yazmin Jauregui - Peso Paja",
            "🇺🇸 Drew Dober vs Rafael Alves - Peso Ligero"
        ],
        price: "$80 - $500",
        ticketsAvailable: true
    },
    {
        id: 4,
        name: "UFC 331: Makhachev vs Oliveira 2",
        date: "2026-08-20T00:00:00",
        location: "Etihad Arena, Abu Dhabi",
        mainEvent: "Islam Makhachev (c) vs Charles Oliveira",
        card: [
            "🏆 Islam Makhachev vs Charles Oliveira - Título Peso Ligero",
            "⚡ Khamzat Chimaev vs Robert Whittaker - Peso Medio",
            "🎯 Shavkat Rakhmonov vs Geoff Neal - Peso Wélter",
            "🔥 Umar Nurmagomedov vs Cory Sandhagen - Peso Gallo",
            "💪 Magomed Ankalaev vs Aleksandar Rakic - Semipesado"
        ],
        price: "$300 - $2000",
        ticketsAvailable: false
    }
];






// ============================================
// FUNCIÓN PARA RENDERIZAR TODOS LOS EVENTOS
// ============================================
function renderEvents() {
    const container = document.getElementById('eventsContainer');
    if (!container) return;

    let html = '<div class="events-grid">';

    eventsData.forEach(event => {
        const eventDate = new Date(event.date);
        const formattedDate = eventDate.toLocaleDateString('es-ES', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

        // Crear lista de peleas
        let fightListHtml = '';
        event.card.forEach(fight => {
            fightListHtml += `<p><i class="fas fa-fist-raised"></i> ${fight}</p>`;
        });

        const soldOutBadge = !event.ticketsAvailable ? '<div class="sold-out"><i class="fas fa-ban"></i> ENTRADAS AGOTADAS</div>' : '';
        const hotBadge = event.ticketsAvailable ? '<div class="event-badge hot">🔥 VENTA ACTIVA</div>' : '<div class="event-badge">🎫 SIN DISPONIBILIDAD</div>';
        const buttonDisabled = !event.ticketsAvailable ? 'disabled style="opacity: 0.5; cursor: not-allowed;"' : '';

        html += `
            <div class="event-card">
                <div class="event-img">
                    <i class="fas ${event.ticketsAvailable ? 'fa-ticket-alt' : 'fa-ban'}"></i>
                    ${hotBadge}
                    ${soldOutBadge}
                </div>
                <div class="event-info">
                    <h3>${event.name}</h3>
                    <div class="event-date">
                        <i class="fas fa-calendar-alt"></i> ${formattedDate}
                    </div>
                    <div class="event-location-event">
                        <i class="fas fa-map-marker-alt"></i> ${event.location}
                    </div>
                    <div class="main-event">
                        <strong><i class="fas fa-crown"></i> PELEA ESTELAR</strong>
                        <p>${event.mainEvent}</p>
                    </div>
                    <div class="fight-card-list">
                        ${fightListHtml}
                    </div>
                    <div class="event-price">
                        <i class="fas fa-tag"></i> Precios: ${event.price}
                    </div>
                    <button class="btn-reserve-event" data-event="${event.name}" ${buttonDisabled}>
                        <i class="fas ${event.ticketsAvailable ? 'fa-ticket-alt' : 'fa-ban'}"></i> 
                        ${event.ticketsAvailable ? 'RESERVAR ENTRADA' : 'ENTRADAS AGOTADAS'}
                    </button>
                </div>
            </div>
        `;
    });

    html += '</div>';
    container.innerHTML = html;

    // Agregar event listeners a los botones de reserva
    document.querySelectorAll('.btn-reserve-event:not([disabled])').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const eventName = btn.getAttribute('data-event');
            btn.innerHTML = '<i class="fas fa-check-circle"></i> ENTRADA RESERVADA';
            btn.style.background = '#22c55e';
            btn.disabled = true;
            showToastEvent(`✅ ¡Entrada reservada para ${eventName}!`, '#22c55e');
        });
    });
}

// ============================================
// FUNCIÓN PARA MOSTRAR NOTIFICACIONES
// ============================================
function showToastEvent(message, color = '#ef4444') {
    const toast = document.createElement('div');
    toast.innerHTML = `<i class="fas fa-check-circle" style="margin-right: 10px;"></i> ${message}`;
    toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        left: 50%;
        transform: translateX(-50%);
        background: #1a1a1a;
        color: white;
        padding: 12px 24px;
        border-radius: 60px;
        font-weight: bold;
        z-index: 10000;
        font-family: 'Inter', sans-serif;
        border-left: 4px solid ${color};
        box-shadow: 0 0 20px rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        backdrop-filter: blur(8px);
    `;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ============================================
// FUNCIÓN PARA CARGAR NOMBRE DEL USUARIO
// ============================================
function loadUserFromSession() {
    const savedUser = sessionStorage.getItem('mma_username');
    const nombreSpan = document.getElementById('nombreGuerreroNav');
    if (savedUser && nombreSpan) {
        nombreSpan.innerText = savedUser;
    } else if (nombreSpan) {
        nombreSpan.innerText = "Luchador";
    }
}

// ============================================
// INICIALIZAR TODO AL CARGAR LA PÁGINA
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Renderizar todos los eventos
    renderEvents();
    
    // Cargar nombre del usuario logueado
    loadUserFromSession();
    
    // INICIAR EL RELOJ - primera ejecución inmediata
    updateCountdown();
    
    // ACTUALIZAR EL RELOJ CADA 1 SEGUNDO
    setInterval(updateCountdown, 1000);
    
    console.log('✅ Eventos.js cargado - Reloj funcionando correctamente');
});


