const express = require('express');
const cors = require('cors');
const pool = require('./Configuraciones/db');
const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Ruta de prueba
app.get('/api/test', (req, res) => {
    res.json({ mensaje: 'Servidor funcionando' });
});

app.listen(port, () => {
    console.log(`Servidor en http://localhost:${port}`);
});