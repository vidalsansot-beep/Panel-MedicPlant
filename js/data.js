/* ==========================================================
   data.js - Datos simulados del panel empresarial (MedicPlant)
   Los datos son ficticios y se usan solo con fines didácticos.
   ========================================================== */
var DATOS = {

  // Ventas mensuales por canal de venta (en pesos MXN) y numero de ventas
  ventas: [
    { mes: 'Ene', Consultorio: 36400, Tienda: 48200, Online: 25200, pedidos: 412 },
    { mes: 'Feb', Consultorio: 39000, Tienda: 47200, Online: 26200, pedidos: 428 },
    { mes: 'Mar', Consultorio: 42000, Tienda: 52400, Online: 27600, pedidos: 455 },
    { mes: 'Abr', Consultorio: 40800, Tienda: 51600, Online: 28400, pedidos: 447 },
    { mes: 'May', Consultorio: 44600, Tienda: 56200, Online: 30000, pedidos: 482 },
    { mes: 'Jun', Consultorio: 47200, Tienda: 59000, Online: 31600, pedidos: 503 },
    { mes: 'Jul', Consultorio: 45800, Tienda: 57800, Online: 32200, pedidos: 495 },
    { mes: 'Ago', Consultorio: 48800, Tienda: 61400, Online: 33800, pedidos: 521 },
    { mes: 'Sep', Consultorio: 50200, Tienda: 63200, Online: 34800, pedidos: 536 },
    { mes: 'Oct', Consultorio: 53600, Tienda: 66800, Online: 36600, pedidos: 559 },
    { mes: 'Nov', Consultorio: 59400, Tienda: 74200, Online: 41000, pedidos: 612 },
    { mes: 'Dic', Consultorio: 64800, Tienda: 80400, Online: 45200, pedidos: 668 }
  ],

  // Participación de cada categoría de producto en las ventas totales
  categorias: [
    { nombre: 'Plantas y tés',          parte: 0.34 },
    { nombre: 'Suplementos naturales',  parte: 0.28 },
    { nombre: 'Ungüentos y aceites',    parte: 0.24 },
    { nombre: 'Cuidado personal',       parte: 0.14 }
  ],

  // Inventario de productos herbolarios
  inventario: [
    { id: 'P-001', producto: 'Té de manzanilla (caja)',   categoria: 'Plantas y tés',         stock: 85,  minimo: 30, precio: 65 },
    { id: 'P-002', producto: 'Gel de sábila 250 ml',      categoria: 'Cuidado personal',      stock: 40,  minimo: 20, precio: 120 },
    { id: 'P-003', producto: 'Pomada de árnica 60 g',     categoria: 'Ungüentos y aceites',   stock: 9,   minimo: 15, precio: 145 },
    { id: 'P-004', producto: 'Equinácea en cápsulas',     categoria: 'Suplementos naturales', stock: 52,  minimo: 25, precio: 210 },
    { id: 'P-005', producto: 'Jengibre en polvo 100 g',   categoria: 'Plantas y tés',         stock: 18,  minimo: 20, precio: 70 },
    { id: 'P-006', producto: 'Aceite de eucalipto 30 ml', categoria: 'Ungüentos y aceites',   stock: 0,   minimo: 10, precio: 135 },
    { id: 'P-007', producto: 'Cúrcuma en cápsulas',       categoria: 'Suplementos naturales', stock: 33,  minimo: 20, precio: 230 },
    { id: 'P-008', producto: 'Té de jamaica (bolsa)',     categoria: 'Plantas y tés',         stock: 120, minimo: 40, precio: 55 },
    { id: 'P-009', producto: 'Propóleo en gotas 30 ml',   categoria: 'Suplementos naturales', stock: 7,   minimo: 12, precio: 180 },
    { id: 'P-010', producto: 'Aceite de lavanda 30 ml',   categoria: 'Ungüentos y aceites',   stock: 26,  minimo: 10, precio: 160 },
    { id: 'P-011', producto: 'Moringa en polvo 150 g',    categoria: 'Suplementos naturales', stock: 44,  minimo: 20, precio: 195 },
    { id: 'P-012', producto: 'Jabón artesanal de avena',  categoria: 'Cuidado personal',      stock: 15,  minimo: 10, precio: 60 }
  ],

  // Equipo de MedicPlant: rendimiento mensual, cumplimiento de meta y atenciones
  empleados: [
    { id: 'E-01', nombre: 'Ana Torres',     area: 'Consulta',   meta: 112, rendimiento: 94,  asistencia: 98,  proyectos: 64 },
    { id: 'E-02', nombre: 'Luis Mendoza',   area: 'Consulta',   meta: 97,  rendimiento: 82,  asistencia: 95,  proyectos: 51 },
    { id: 'E-03', nombre: 'Carla Jiménez',  area: 'Herbolaria', meta: 104, rendimiento: 88,  asistencia: 99,  proyectos: 72 },
    { id: 'E-04', nombre: 'Diego Ramírez',  area: 'Logística',  meta: 91,  rendimiento: 76,  asistencia: 92,  proyectos: 38 },
    { id: 'E-05', nombre: 'Sofía Herrera',  area: 'Atención',   meta: 121, rendimiento: 97,  asistencia: 100, proyectos: 85 },
    { id: 'E-06', nombre: 'Mario Castillo', area: 'Logística',  meta: 85,  rendimiento: 71,  asistencia: 90,  proyectos: 30 },
    { id: 'E-07', nombre: 'Elena Navarro',  area: 'Herbolaria', meta: 99,  rendimiento: 85,  asistencia: 96,  proyectos: 58 },
    { id: 'E-08', nombre: 'Jorge Salinas',  area: 'Atención',   meta: 108, rendimiento: 91,  asistencia: 97,  proyectos: 77 },
    { id: 'E-09', nombre: 'Paola Ríos',     area: 'Consulta',   meta: 102, rendimiento: 87,  asistencia: 94,  proyectos: 60 },
    { id: 'E-10', nombre: 'Ricardo Luna',   area: 'Logística',  meta: 78,  rendimiento: 64,  asistencia: 88,  proyectos: 24 }
  ]
};
