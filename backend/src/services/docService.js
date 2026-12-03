/**
 * Servicio de consulta de documentos (DNI / RUC Perú)
 * Consulta una API externa configurada por DOC_API_URL y DOC_API_TOKEN.
 * Si no hay token configurado, usa un fallback simulado para pruebas locales.
 */
const fetch = require("node-fetch");

const DOC_API_URL = process.env.DOC_API_URL || "";
const DOC_API_TOKEN = process.env.DOC_API_TOKEN || "";

/**
 * Valida y normaliza el número de documento
 * DNI: 8 dígitos, RUC: 11 dígitos
 */
function validarNumeroDocumento(numero) {
  const limpio = String(numero).replace(/\D/g, "");

  if (limpio.length === 8) {
    return { valido: true, tipo: "DNI", numero: limpio };
  }

  if (limpio.length === 11) {
    return { valido: true, tipo: "RUC", numero: limpio };
  }

  return {
    valido: false,
    tipo: null,
    numero: limpio,
    mensaje:
      "El número debe ser un DNI (8 dígitos) o un RUC (11 dígitos)",
  };
}

/**
 * Consulta la API externa de documentos
 */
async function consultarApiExterna(numero, tipo) {
  if (!DOC_API_URL || !DOC_API_TOKEN) {
    return null; // Indica que se debe usar fallback
  }

  try {
    let url = "";
    if (tipo === "DNI") {
      url = `${DOC_API_URL}/reniec/dni/${numero}`;
    } else if (tipo === "RUC") {
      url = `${DOC_API_URL}/sunat/ruc/${numero}`;
    }

    if (!url) {
      return null;
    }

    const respuesta = await fetch(url, {
      headers: {
        Authorization: `Bearer ${DOC_API_TOKEN}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      timeout: 10000,
    });

    if (!respuesta.ok) {
      throw new Error(`API externa respondió con estado ${respuesta.status}`);
    }

    const data = await respuesta.json();
    return data;
  } catch (error) {
    console.error("[DocService] Error consultando API externa:", error.message);
    return null;
  }
}

/**
 * Fallback simulado para pruebas cuando no hay token de API configurado
 */
function generarRespuestaSimulada(numero, tipo) {
  const nombresSimulados = {
    "12345678": "JUAN PEREZ GARCIA",
    "87654321": "MARIA LOPEZ TORRES",
    "11223344": "CARLOS RODRIGUEZ DIAZ",
  };
  const razonSocialSimulados = {
    "10123456789": "TARTUFO PASTELERIA ARTESANAL SAC",
    "20123456789": "DULCES HUANCAYO EIRL",
    "10987654321": "POSTRES ANDINOS SAC",
  };

  if (tipo === "DNI") {
    const nombre =
      nombresSimulados[numero] ||
      `CLIENTE PRUEBA ${numero.slice(0, 4)}`;
    return {
      tipo: "DNI",
      numero,
      nombre,
      nombre_completo: nombre,
      simulado: true,
    };
  }

  if (tipo === "RUC") {
    const razon =
      razonSocialSimulados[numero] ||
      `EMPRESA PRUEBA ${numero.slice(0, 4)} SAC`;
    return {
      tipo: "RUC",
      numero,
      razon_social: razon,
      nombre: razon,
      simulado: true,
    };
  }

  return {
    tipo,
    numero,
    nombre: `DATOS PRUEBA ${numero}`,
    simulado: true,
  };
}

/**
 * Consulta documento: intenta API externa, si no hay token usa fallback simulado
 */
async function consultarDocumento(numero) {
  const validacion = validarNumeroDocumento(numero);

  if (!validacion.valido) {
    return {
      success: false,
      error: "validacion",
      mensaje: validacion.mensaje,
    };
  }

  // Intento 1: API externa (si está configurada)
  const datosExternos = await consultarApiExterna(
    validacion.numero,
    validacion.tipo
  );

  if (datosExternos) {
    return {
      success: true,
      fuente: "api_externa",
      simulado: false,
      ...datosExternos,
    };
  }

  // Intento 2: Fallback simulado
  const datosSimulados = generarRespuestaSimulada(
    validacion.numero,
    validacion.tipo
  );

  return {
    success: true,
    fuente: "simulado",
    simulado: true,
    aviso:
      "No se configuró DOC_API_TOKEN. Los datos son simulados para pruebas locales.",
    ...datosSimulados,
  };
}

module.exports = {
  consultarDocumento,
  validarNumeroDocumento,
};
