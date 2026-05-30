require("dotenv").config();

const express = require("express");
const app = express();

const PORT = process.env.PORT || 8080;
const NODE_ENV = process.env.NODE_ENV || "DEV";
const AGRO_TOKEN = process.env.AGRO_TOKEN;

// 1. BLOQUEO AGROINDUSTRIAL
if (NODE_ENV === "production" && !AGRO_TOKEN) {
  console.log(
    "ERROR FRAUDE: AGRO_TOKEN ausente en producción. Apagando sistema..."
  );
  process.exit(1);
}

// TRADUCTORES DE DATOS
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. PERSISTENCIA DE DATOS (BASE DE DATOS EN MEMORIA)
let despachos = [
  {
    id: "load-101",
    finca: "El Agrado",
    municipio: "Pitalito",
    pesoKilos: 5000,
    tipoCafe: "Supremo",
    conductorId: "driver-77",
    estado: "en_centro_acopio",
  },
  {
    id: "load-102",
    finca: "La Esmeralda",
    municipio: "Garzón",
    pesoKilos: 3200,
    tipoCafe: "Geisha",
    conductorId: "driver-12",
    estado: "en_transito_puerto",
  },
  {
    id: "load-103",
    finca: "Buenavista",
    municipio: "San Agustín",
    pesoKilos: 4500,
    tipoCafe: "Excelso",
    conductorId: "driver-45",
    estado: "en_centro_acopio",
  },
  {
    id: "load-104",
    finca: "Villa Esperanza",
    municipio: "Acevedo",
    pesoKilos: 6100,
    tipoCafe: "Castillo",
    conductorId: "driver-89",
    estado: "en_transito_puerto",
  },
  {
    id: "load-105",
    finca: "El Recuerdo",
    municipio: "Gigante",
    pesoKilos: 2800,
    tipoCafe: "Bourbon Rosado",
    conductorId: "driver-33",
    estado: "en_centro_acopio",
  },
];

// 3. AUTENTICACIÓN LOGÍSTICA
app.post("/api/auth/login", (req, res) => {
  const { user, pass } = req.body;

  if (user === "supervisor" && pass === "huila2026") {
    res.json({
      mensaje: "Autenticación exitosa",
      token_despacho: AGRO_TOKEN,
    });
  } else {
    res.status(401).json({ error: "Credenciales incorrectas" });
  }
});

// 4. MIDDLEWARE INTERCEPTOR DE SEGURIDAD (CORREGIDO)
const verificarAgroToken = (req, res, next) => {
  const tokenRecibido = req.headers["x-agro-token"];

  if (tokenRecibido && tokenRecibido === AGRO_TOKEN) {
    next();
  } else {
    res.status(403).json({
      error: "BLOQUEO AGROINDUSTRIAL: Token de despacho inválido o ausente.",
    });
  }
};

// 5. ENDPOINTS PRINCIPALES
app.get("/api/despachos", (req, res) => {
  res.json(despachos);
});

app.put("/api/despachos/:id/estado", verificarAgroToken, (req, res) => {
  const { id } = req.params;
  const { nuevoEstado } = req.body;

  const index = despachos.findIndex((d) => d.id === id);

  if (index !== -1) {
    despachos[index].estado = nuevoEstado || "entregado";
    res.json({
      mensaje: `Estado del despacho ${id} modificado con éxito`,
      despacho: despachos[index],
    });
  } else {
    res.status(404).json({ error: "El ID del despacho de café no existe" });
  }
});

// 6. ENCENDIDO DEL SERVIDOR ADAPTABLE
app.listen(PORT, () => {
  console.log(
    `Servidor de CaféMagdalena acoplado dinámicamente en el puerto ${PORT}`
  );
});

// 7. RUTA RAÍZ SIMPLIFICADA (ESTILO GRANDEROUS)
app.get("/", (req, res) => {
  res.send(`
      <h1>Panel de Control - CaféMagdalena</h1>
      <p>Bienvenido al sistema logístico de la cooperativa del Huila.</p>
      
      <h2>Información del Entorno:</h2>
      <p>Entorno actual del servidor: <b>${NODE_ENV}</b></p>
      <p>Puerto de red acoplado: <b>${PORT}</b></p>
      
      <h2>Enlaces Disponibles:</h2>
      <p><a href="/api/despachos">Ver Lista de Despachos (JSON Público)</a></p>
      
      <hr>
      <p>Sistema protegido por el Bloqueo Agroindustrial — Cooperativa 2026</p>
    `);
});
