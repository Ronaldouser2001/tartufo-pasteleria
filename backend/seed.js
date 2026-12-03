/**
 * Script de seed para Firestore
 * Pobla la base de datos con productos e insumos iniciales de la pastelería Tartufo (Huancayo, Perú).
 *
 * Uso:
 *   cd backend
 *   node seed.js
 *
 * Requiere que las variables de entorno de Firebase estén configuradas en .env
 */
require("dotenv").config();
const { admin, db, inicializarFirebase } = require("./src/config/firebase");

const COLECCION_PRODUCTOS = "productos";
const COLECCION_INSUMOS = "insumos";

const PRODUCTOS_INICIALES = [
  {
    nombre: "Torta Clásica de Chocolate",
    categoria: "tortas",
    descripcion:
      "Bizcocho de chocolate con relleno de ganache y cobertura de chocolate belga. Ideal para cualquier celebración.",
    precio_base: 45.0,
    imagen_url:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80",
    disponible: true,
  },
  {
    nombre: "Torta de Tres Leches",
    categoria: "tortas",
    descripcion:
      "Esponjoso bizcocho bañado en tres leches con cobertura de merengue tostado y frutos del bosque.",
    precio_base: 42.0,
    imagen_url:
      "https://images.unsplash.com/photo-1563825512-f978c82e323f?auto=format&fit=crop&w=600&q=80",
    disponible: true,
  },
  {
    nombre: "Torta de Frutas Tropicales",
    categoria: "tortas",
    descripcion:
      "Bizcocho blanco con crema pastelera y frutas tropicales frescas (mango, piña, fresa, kiwi).",
    precio_base: 48.0,
    imagen_url:
      "https://images.unsplash.com/photo-1544035513-7476c79f1b64?auto=format&fit=crop&w=600&q=80",
    disponible: true,
  },
  {
    nombre: "Torta Red Velvet",
    categoria: "tortas",
    descripcion:
      "Bizcocho rojo aterciopelado con relleno y cobertura de queso crema.",
    precio_base: 50.0,
    imagen_url:
      "https://images.unsplash.com/photo-1558709195-9d9c097591eb?auto=format&fit=crop&w=600&q=80",
    disponible: true,
  },
  {
    nombre: "Torta de Maracuyá",
    categoria: "tortas",
    descripcion:
      "Bizcocho esponjoso con relleno de maracuyá y cobertura de merengue italiano.",
    precio_base: 46.0,
    imagen_url:
      "https://images.unsplash.com/photo-1530372594628-6e77292c1e0e?auto=format&fit=crop&w=600&q=80",
    disponible: true,
  },
  {
    nombre: "Torta de Chocolate Blanco y Frambuesa",
    categoria: "tortas",
    descripcion:
      "Bizcocho de chocolate blanco con relleno de frambuesa fresca y ganache blanca.",
    precio_base: 52.0,
    imagen_url:
      "https://images.unsplash.com/photo-1515961423252-3b126c5e673b?auto=format&fit=crop&w=600&q=80",
    disponible: true,
  },
  {
    nombre: "Cupcake de Vainilla",
    categoria: "cupcakes",
    descripcion: "Cupcake esponjoso de vainilla con frosting de mantequilla.",
    precio_base: 8.0,
    imagen_url:
      "https://images.unsplash.com/photo-1565542312614-119106a74355?auto=format&fit=crop&w=600&q=80",
    disponible: true,
  },
  {
    nombre: "Cupcake de Chocolate",
    categoria: "cupcakes",
    descripcion: "Cupcake de chocolate con frosting de chocolate y sprinkles.",
    precio_base: 9.0,
    imagen_url:
      "https://images.unsplash.com/photo-1552506363-d2e5b267571c?auto=format&fit=crop&w=600&q=80",
    disponible: true,
  },
  {
    nombre: "Alfajores Artesanales",
    categoria: "reposteria",
    descripcion: "Galleta rellena de manjar blanco con cobertura de coco rallado.",
    precio_base: 3.5,
    imagen_url:
      "https://images.unsplash.com/photo-1598366603231-259f5a469c45?auto=format&fit=crop&w=600&q=80",
    disponible: true,
  },
];

const INSUMOS_INICIALES = [
  {
    nombre: "Harina de trigo",
    unidad_medida: "kg",
    stock_actual: 25,
    stock_minimo: 5,
  },
  {
    nombre: "Azúcar blanca",
    unidad_medida: "kg",
    stock_actual: 12,
    stock_minimo: 4,
  },
  {
    nombre: "Huevos",
    unidad_medida: "unidad",
    stock_actual: 180,
    stock_minimo: 30,
  },
  {
    nombre: "Mantequilla sin sal",
    unidad_medida: "kg",
    stock_actual: 3,
    stock_minimo: 6,
  },
  {
    nombre: "Chocolate en barra (50% cacao)",
    unidad_medida: "kg",
    stock_actual: 8,
    stock_minimo: 4,
  },
  {
    nombre: "Crema de leche",
    unidad_medida: "litro",
    stock_actual: 10,
    stock_minimo: 5,
  },
  {
    nombre: "Fresas frescas",
    unidad_medida: "kg",
    stock_actual: 2,
    stock_minimo: 4,
  },
  {
    nombre: "Maracuyá",
    unidad_medida: "kg",
    stock_actual: 6,
    stock_minimo: 3,
  },
  {
    nombre: "Esencia de vainilla",
    unidad_medida: "ml",
    stock_actual: 500,
    stock_minimo: 100,
  },
  {
    nombre: "Coco rallado",
    unidad_medida: "kg",
    stock_actual: 1,
    stock_minimo: 3,
  },
];

async function ejecutarSeed() {
  try {
    inicializarFirebase();

    console.log("========================================");
    console.log("  TARTUFO - SEED DE FIRESTORE");
    console.log("========================================");

    // Limpiar colecciones existentes (opcional: descomentar si quieres resetear)
    /*
    console.log("Limpiando colecciones existentes...");
    const productosSnap = await db.collection(COLECCION_PRODUCTOS).get();
    const insumosSnap = await db.collection(COLECCION_INSUMOS).get();
    const batch = db.batch();
    productosSnap.docs.forEach((doc) => batch.delete(doc.ref));
    insumosSnap.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
    console.log("Colecciones limpiadas.");
    */

    // Insertar productos
    console.log(`\nInsertando ${PRODUCTOS_INICIALES.length} productos...`);
    const batchProductos = db.batch();
    PRODUCTOS_INICIALES.forEach((prod) => {
      const ref = db.collection(COLECCION_PRODUCTOS).doc();
      batchProductos.set(ref, {
        ...prod,
        creado_en: new Date(),
        actualizado_en: new Date(),
      });
    });
    await batchProductos.commit();
    console.log(`✓ ${PRODUCTOS_INICIALES.length} productos insertados.`);

    // Insertar insumos
    console.log(`\nInsertando ${INSUMOS_INICIALES.length} insumos...`);
    const batchInsumos = db.batch();
    INSUMOS_INICIALES.forEach((insumo) => {
      const ref = db.collection(COLECCION_INSUMOS).doc();
      batchInsumos.set(ref, {
        ...insumo,
        ultima_actualizacion: new Date(),
        alerta_critica: insumo.stock_actual <= insumo.stock_minimo,
      });
    });
    await batchInsumos.commit();
    console.log(`✓ ${INSUMOS_INICIALES.length} insumos insertados.`);

    // Resumen de alertas de inventario (RN04)
    const alertas = INSUMOS_INICIALES.filter(
      (i) => i.stock_actual <= i.stock_minimo
    );
    console.log(
      `\n⚠️  ${alertas.length} insumo(s) con stock crítico (alerta RN04):`
    );
    alertas.forEach((i) => {
      console.log(`   - ${i.nombre}: ${i.stock_actual} ${i.unidad_medida} (mínimo: ${i.stock_minimo})`);
    });

    console.log("\n========================================");
    console.log("  SEED COMPLETADO CON ÉXITO");
    console.log("========================================");

    process.exit(0);
  } catch (error) {
    console.error("\n❌ Error ejecutando seed:", error.message);
    process.exit(1);
  }
}

ejecutarSeed();
