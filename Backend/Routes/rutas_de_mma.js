// ============================================
// API RUTAS PARA MMA ARENA
// ============================================

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configuración de multer para subir archivos
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const folder = file.fieldname === 'video' ? 'uploads/videos/' : 'uploads/images/';
        if (!fs.existsSync(folder)) {
            fs.mkdirSync(folder, { recursive: true });
        }
        cb(null, folder);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// ==================== MIDDLEWARE AUTH ====================
const verificarToken = (req, res, next) => {
    const token = req.headers['authorization'];
    if (!token) {
        return res.status(401).json({ error: 'Token no proporcionado' });
    }
    try {
        const decoded = jwt.verify(token.split(' ')[1], process.env.JWT_SECRET || 'mma_secret_key');
        req.usuario = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Token inválido' });
    }
};

// ==================== RUTAS DE PRUEBA ====================

// GET /api/test - Ruta de prueba
router.get('/test', (req, res) => {
    res.json({ mensaje: 'Ruta de prueba funcionando' });
});

// ==================== RUTAS DE LOGIN ====================

// POST /api/login - Iniciar sesión
router.post('/login', async (req, res) => {
    try {
        const { usuario, password } = req.body;
        const db = req.app.locals.db;

        if (!usuario || !password) {
            return res.status(400).json({ error: 'Usuario y contraseña son requeridos' });
        }

        // Buscar usuario en la base de datos
        const [rows] = await db.query('SELECT * FROM usuarios WHERE usuario = ?', [usuario]);

        if (rows.length === 0) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        const user = rows[0];
        
        // Verificar contraseña (si está hasheada)
        let passwordValida = false;
        if (user.password_hash) {
            passwordValida = await bcrypt.compare(password, user.password_hash);
        } else {
            passwordValida = (password === user.password);
        }

        if (!passwordValida) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        // Generar token JWT
        const token = jwt.sign(
            { id: user.id, usuario: user.usuario, rol: user.rol || 'guerrero' },
            process.env.JWT_SECRET || 'mma_secret_key',
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            token: token,
            usuario: user.usuario,
            rol: user.rol || 'guerrero',
            mensaje: `Bienvenido ${user.usuario} al octágono`
        });

    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// POST /api/registro - Registrar nuevo usuario
router.post('/registro', async (req, res) => {
    try {
        const { usuario, password, email } = req.body;
        const db = req.app.locals.db;

        if (!usuario || !password) {
            return res.status(400).json({ error: 'Usuario y contraseña son requeridos' });
        }

        // Verificar si el usuario ya existe
        const [existe] = await db.query('SELECT id FROM usuarios WHERE usuario = ?', [usuario]);
        if (existe.length > 0) {
            return res.status(409).json({ error: 'El usuario ya existe' });
        }

        // Hashear contraseña
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Insertar nuevo usuario
        const [result] = await db.query(
            'INSERT INTO usuarios (usuario, password_hash, email, rol, creado_en) VALUES (?, ?, ?, ?, NOW())',
            [usuario, passwordHash, email || null, 'guerrero']
        );

        // Generar token
        const token = jwt.sign(
            { id: result.insertId, usuario: usuario, rol: 'guerrero' },
            process.env.JWT_SECRET || 'mma_secret_key',
            { expiresIn: '24h' }
        );

        res.status(201).json({
            success: true,
            token: token,
            usuario: usuario,
            rol: 'guerrero',
            mensaje: 'Usuario registrado exitosamente'
        });

    } catch (error) {
        console.error('Error en registro:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// GET /api/verificar - Verificar token (sesión activa)
router.get('/verificar', verificarToken, (req, res) => {
    res.json({
        valido: true,
        usuario: req.usuario
    });
});

// POST /api/logout - Cerrar sesión (cliente elimina token)
router.post('/logout', (req, res) => {
    res.json({ success: true, mensaje: 'Sesión cerrada correctamente' });
});

// ==================== RUTAS DE VIDEOS ====================

// GET /api/videos - Obtener todos los videos
router.get('/videos', async (req, res) => {
    try {
        const db = req.app.locals.db;
        const [rows] = await db.query(`
            SELECT id, titulo, descripcion, url_video, thumbnail, duracion, vistas, destacado, creado_en 
            FROM videos 
            WHERE activo = 1 
            ORDER BY destacado DESC, creado_en DESC
        `);
        res.json({ success: true, videos: rows });
    } catch (error) {
        console.error('Error al obtener videos:', error);
        res.status(500).json({ error: 'Error al obtener videos' });
    }
});

// GET /api/videos/:id - Obtener video por ID
router.get('/videos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const db = req.app.locals.db;
        
        const [rows] = await db.query(`
            SELECT id, titulo, descripcion, url_video, thumbnail, duracion, vistas, destacado, creado_en 
            FROM videos 
            WHERE id = ? AND activo = 1
        `, [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Video no encontrado' });
        }
        
        // Incrementar contador de vistas
        await db.query('UPDATE videos SET vistas = vistas + 1 WHERE id = ?', [id]);
        
        res.json({ success: true, video: rows[0] });
    } catch (error) {
        console.error('Error al obtener video:', error);
        res.status(500).json({ error: 'Error al obtener video' });
    }
});

// POST /api/videos - Crear nuevo video (protegido - admin)
router.post('/videos', verificarToken, async (req, res) => {
    try {
        if (req.usuario.rol !== 'admin') {
            return res.status(403).json({ error: 'No tienes permisos de administrador' });
        }
        
        const { titulo, descripcion, url_video, thumbnail, duracion, destacado } = req.body;
        const db = req.app.locals.db;
        
        if (!titulo || !url_video) {
            return res.status(400).json({ error: 'Título y URL del video son requeridos' });
        }
        
        const [result] = await db.query(
            `INSERT INTO videos (titulo, descripcion, url_video, thumbnail, duracion, vistas, destacado, activo, creado_en) 
             VALUES (?, ?, ?, ?, ?, 0, ?, 1, NOW())`,
            [titulo, descripcion || '', url_video, thumbnail || '', duracion || '00:00', destacado || 0]
        );
        
        res.status(201).json({ success: true, id: result.insertId, mensaje: 'Video creado exitosamente' });
    } catch (error) {
        console.error('Error al crear video:', error);
        res.status(500).json({ error: 'Error al crear video' });
    }
});

// PUT /api/videos/:id - Actualizar video (protegido - admin)
router.put('/videos/:id', verificarToken, async (req, res) => {
    try {
        if (req.usuario.rol !== 'admin') {
            return res.status(403).json({ error: 'No tienes permisos de administrador' });
        }
        
        const { id } = req.params;
        const { titulo, descripcion, url_video, thumbnail, duracion, destacado, activo } = req.body;
        const db = req.app.locals.db;
        
        await db.query(
            `UPDATE videos SET titulo = ?, descripcion = ?, url_video = ?, thumbnail = ?, duracion = ?, destacado = ?, activo = ? WHERE id = ?`,
            [titulo, descripcion, url_video, thumbnail, duracion, destacado, activo, id]
        );
        
        res.json({ success: true, mensaje: 'Video actualizado exitosamente' });
    } catch (error) {
        console.error('Error al actualizar video:', error);
        res.status(500).json({ error: 'Error al actualizar video' });
    }
});

// DELETE /api/videos/:id - Eliminar video (soft delete)
router.delete('/videos/:id', verificarToken, async (req, res) => {
    try {
        if (req.usuario.rol !== 'admin') {
            return res.status(403).json({ error: 'No tienes permisos de administrador' });
        }
        
        const { id } = req.params;
        const db = req.app.locals.db;
        
        await db.query('UPDATE videos SET activo = 0 WHERE id = ?', [id]);
        
        res.json({ success: true, mensaje: 'Video eliminado exitosamente' });
    } catch (error) {
        console.error('Error al eliminar video:', error);
        res.status(500).json({ error: 'Error al eliminar video' });
    }
});

// POST /api/videos/:id/vista - Registrar vista de video
router.post('/videos/:id/vista', async (req, res) => {
    try {
        const { id } = req.params;
        const db = req.app.locals.db;
        await db.query('UPDATE videos SET vistas = vistas + 1 WHERE id = ?', [id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Error al registrar vista' });
    }
});

// ==================== RUTAS DE IMÁGENES ====================

// GET /api/imagenes - Obtener todas las imágenes (galería)
router.get('/imagenes', async (req, res) => {
    try {
        const db = req.app.locals.db;
        const [rows] = await db.query(`
            SELECT id, titulo, descripcion, url_imagen, categoria, fecha_evento, creado_en 
            FROM imagenes 
            WHERE activo = 1 
            ORDER BY creado_en DESC
        `);
        res.json({ success: true, imagenes: rows });
    } catch (error) {
        console.error('Error al obtener imágenes:', error);
        res.status(500).json({ error: 'Error al obtener imágenes' });
    }
});

// GET /api/imagenes/categoria/:categoria - Obtener imágenes por categoría
router.get('/imagenes/categoria/:categoria', async (req, res) => {
    try {
        const { categoria } = req.params;
        const db = req.app.locals.db;
        
        const [rows] = await db.query(
            `SELECT id, titulo, descripcion, url_imagen, categoria, fecha_evento, creado_en 
             FROM imagenes 
             WHERE categoria = ? AND activo = 1 
             ORDER BY creado_en DESC`,
            [categoria]
        );
        
        res.json({ success: true, imagenes: rows });
    } catch (error) {
        console.error('Error al obtener imágenes por categoría:', error);
        res.status(500).json({ error: 'Error al obtener imágenes' });
    }
});

// GET /api/imagenes/:id - Obtener imagen por ID
router.get('/imagenes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const db = req.app.locals.db;
        
        const [rows] = await db.query(
            `SELECT id, titulo, descripcion, url_imagen, categoria, fecha_evento, creado_en 
             FROM imagenes 
             WHERE id = ? AND activo = 1`,
            [id]
        );
        
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Imagen no encontrada' });
        }
        
        res.json({ success: true, imagen: rows[0] });
    } catch (error) {
        console.error('Error al obtener imagen:', error);
        res.status(500).json({ error: 'Error al obtener imagen' });
    }
});

// POST /api/imagenes - Subir imagen (con archivo)
router.post('/imagenes', verificarToken, upload.single('imagen'), async (req, res) => {
    try {
        if (req.usuario.rol !== 'admin') {
            return res.status(403).json({ error: 'No tienes permisos de administrador' });
        }
        
        const { titulo, descripcion, categoria, fecha_evento } = req.body;
        const db = req.app.locals.db;
        
        const urlImagen = req.file ? `/uploads/images/${req.file.filename}` : null;
        
        if (!titulo || !urlImagen) {
            return res.status(400).json({ error: 'Título e imagen son requeridos' });
        }
        
        const [result] = await db.query(
            `INSERT INTO imagenes (titulo, descripcion, url_imagen, categoria, fecha_evento, activo, creado_en) 
             VALUES (?, ?, ?, ?, ?, 1, NOW())`,
            [titulo, descripcion || '', urlImagen, categoria || 'general', fecha_evento || null]
        );
        
        res.status(201).json({ success: true, id: result.insertId, url: urlImagen, mensaje: 'Imagen subida exitosamente' });
    } catch (error) {
        console.error('Error al subir imagen:', error);
        res.status(500).json({ error: 'Error al subir imagen' });
    }
});

// DELETE /api/imagenes/:id - Eliminar imagen
router.delete('/imagenes/:id', verificarToken, async (req, res) => {
    try {
        if (req.usuario.rol !== 'admin') {
            return res.status(403).json({ error: 'No tienes permisos de administrador' });
        }
        
        const { id } = req.params;
        const db = req.app.locals.db;
        
        await db.query('UPDATE imagenes SET activo = 0 WHERE id = ?', [id]);
        
        res.json({ success: true, mensaje: 'Imagen eliminada exitosamente' });
    } catch (error) {
        console.error('Error al eliminar imagen:', error);
        res.status(500).json({ error: 'Error al eliminar imagen' });
    }
});

// ==================== RUTAS DE PELEADORES ====================

// GET /api/peleadores - Obtener todos los peleadores
router.get('/peleadores', async (req, res) => {
    try {
        const db = req.app.locals.db;
        const [rows] = await db.query(`
            SELECT id, nombre, apodo, record, estilo, altura, peso, imagen, es_campeon, created_at 
            FROM peleadores 
            WHERE activo = 1 
            ORDER BY es_campeon DESC, nombre ASC
        `);
        res.json({ success: true, peleadores: rows });
    } catch (error) {
        console.error('Error al obtener peleadores:', error);
        res.status(500).json({ error: 'Error al obtener peleadores' });
    }
});

// GET /api/peleadores/:id - Obtener peleador por ID
router.get('/peleadores/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const db = req.app.locals.db;
        
        const [rows] = await db.query(
            `SELECT id, nombre, apodo, record, estilo, altura, peso, imagen, biografia, es_campeon, created_at 
             FROM peleadores 
             WHERE id = ? AND activo = 1`,
            [id]
        );
        
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Peleador no encontrado' });
        }
        
        res.json({ success: true, peleador: rows[0] });
    } catch (error) {
        console.error('Error al obtener peleador:', error);
        res.status(500).json({ error: 'Error al obtener peleador' });
    }
});

// ==================== RUTAS DE EVENTOS ====================

// GET /api/eventos - Obtener todos los eventos
router.get('/eventos', async (req, res) => {
    try {
        const db = req.app.locals.db;
        const [rows] = await db.query(`
            SELECT id, nombre, fecha, ubicacion, cartelera, estado, imagen 
            FROM eventos 
            WHERE activo = 1 
            ORDER BY fecha DESC
        `);
        res.json({ success: true, eventos: rows });
    } catch (error) {
        console.error('Error al obtener eventos:', error);
        res.status(500).json({ error: 'Error al obtener eventos' });
    }
});

// GET /api/eventos/proximos - Obtener próximos eventos
router.get('/eventos/proximos', async (req, res) => {
    try {
        const db = req.app.locals.db;
        const [rows] = await db.query(`
            SELECT id, nombre, fecha, ubicacion, cartelera, estado, imagen 
            FROM eventos 
            WHERE estado = 'proximo' AND activo = 1 
            ORDER BY fecha ASC
            LIMIT 5
        `);
        res.json({ success: true, eventos: rows });
    } catch (error) {
        console.error('Error al obtener próximos eventos:', error);
        res.status(500).json({ error: 'Error al obtener próximos eventos' });
    }
});

module.exports = router;


