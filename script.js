/**
 * ASOREVID - Lógica Frontend, Navegación SPA y Gestión de PQR con EmailJS
 * Versión Completa con Plano APS, 164 Microrrutas, Gráfico de Toneladas y Galería
 */

window.graficoInstance = null;

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initGraficoToneladas();
    renderMaterials();
    renderRoutesTable();
    initFormValidation();
    initSearchFilter();
});

/* --- SANITIZACIÓN --- */
function escapeHTML(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/\//g, '&#x2F;');
}

/* --- CONSECUTIVO PQR --- */
function obtenerSiguienteRadicado() {
    let contador = parseInt(localStorage.getItem('pqr_consecutivo'), 10) || 1;
    const numeroFormateado = String(contador).padStart(3, '0');
    const codigoRadicado = `PQR-${numeroFormateado}`;
    return { contador, codigoRadicado };
}

/* --- NAVEGACIÓN SPA --- */
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('.section');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();

            const targetId = link.getAttribute('href').replace('#', '');

            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            sections.forEach(section => {
                if (section.id === targetId) {
                    section.classList.add('active-section');
                } else {
                    section.classList.remove('active-section');
                }
            });

            if (targetId === 'servicios') {
                renderRoutesTable();
                if (window.graficoInstance) {
                    setTimeout(() => window.graficoInstance.resize(), 250);
                }
            }

            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });
}

/* --- GRÁFICO DE TONELADAS --- */
function initGraficoToneladas() {
    const canvas = document.getElementById('graficoToneladas');
    if (!canvas || typeof Chart === 'undefined') return;

    if (typeof ChartDataLabels !== 'undefined') {
        Chart.register(ChartDataLabels);
    }

    const ctx = canvas.getContext('2d');

    const datos = {
        labels: ['2024', '2025', '2026'],
        aprovechadas: [6844.16, 6073.13, 4016.81],
        rechazo: [308, 121, 141]
    };

    const formatearValor = (valor) => {
        return Number.isInteger(valor)
            ? valor.toLocaleString('es-CO')
            : valor.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    window.graficoInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: datos.labels,
            datasets: [
                {
                    label: 'Toneladas Aprovechadas',
                    data: datos.aprovechadas,
                    backgroundColor: 'rgba(46, 125, 50, 0.85)',
                    borderColor: '#1b5e20',
                    borderWidth: 2,
                    borderRadius: 8,
                    borderSkipped: false,
                    maxBarThickness: 70
                },
                {
                    label: 'Toneladas de Rechazo',
                    data: datos.rechazo,
                    backgroundColor: 'rgba(198, 40, 40, 0.85)',
                    borderColor: '#8e0000',
                    borderWidth: 2,
                    borderRadius: 8,
                    borderSkipped: false,
                    maxBarThickness: 70
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: {
                padding: {
                    top: 30
                }
            },
            animation: { duration: 1200, easing: 'easeOutQuart' },
            plugins: {
                datalabels: {
                    anchor: 'end',
                    align: 'end',
                    offset: 4,
                    color: '#2c3e50',
                    font: {
                        size: 11,
                        weight: '700',
                        family: "'Segoe UI', sans-serif"
                    },
                    backgroundColor: 'rgba(255, 255, 255, 0.85)',
                    borderColor: 'rgba(0, 0, 0, 0.08)',
                    borderWidth: 1,
                    borderRadius: 4,
                    padding: { top: 3, bottom: 3, left: 6, right: 6 },
                    formatter: (value) => {
                        if (value >= 1000) {
                            return value.toLocaleString('es-CO', { maximumFractionDigits: 0 });
                        }
                        return formatearValor(value);
                    },
                    display: (context) => context.dataset.data[context.dataIndex] > 0
                },
                legend: {
                    position: 'top',
                    labels: {
                        font: { size: 13, weight: '600' },
                        usePointStyle: true,
                        pointStyle: 'rectRounded',
                        padding: 20
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(44, 62, 80, 0.95)',
                    titleFont: { size: 14, weight: '700' },
                    bodyFont: { size: 13 },
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${formatearValor(context.parsed.y)} Ton`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Toneladas',
                        font: { size: 13, weight: '700' },
                        color: '#2c3e50'
                    },
                    grid: { color: 'rgba(0, 0, 0, 0.06)', drawBorder: false },
                    ticks: {
                        font: { size: 12 },
                        callback: (value) => value.toLocaleString('es-CO')
                    }
                },
                x: {
                    grid: { display: false },
                    ticks: { font: { size: 13, weight: '600' }, color: '#2c3e50' }
                }
            }
        }
    });
}

/* --- MATERIALES --- */
const materiales = [
    { nombre: "ALUMINIO", icono: "fa-dumpster" },
    { nombre: "PASTA", icono: "fa-recycle" },
    { nombre: "SOPLADO", icono: "fa-bottle-water" },
    { nombre: "TEXTILES", icono: "fa-shirt" },
    { nombre: "ACRILICO", icono: "fa-layer-group" },
    { nombre: "ACERO", icono: "fa-cubes" },
    { nombre: "ANTIMONIO", icono: "fa-industry" },
    { nombre: "ARCHIVO", icono: "fa-box-archive" },
    { nombre: "BRONCE", icono: "fa-coins" },
    { nombre: "CUBETAS O PANELES", icono: "fa-boxes-stacked" },
    { nombre: "CHATARRA ACERO", icono: "fa-gear" },
    { nombre: "CHATARRA", icono: "fa-wrench" },
    { nombre: "CARTON", icono: "fa-box" },
    { nombre: "KRAFT", icono: "fa-scroll" },
    { nombre: "MADERABLES", icono: "fa-tree" },
    { nombre: "PAPEL Y CARTON (REVISTA)", icono: "fa-newspaper" },
    { nombre: "VIDRIOS", icono: "fa-wine-bottle" },
    { nombre: "PLASTICO", icono: "fa-prescription-bottle" },
    { nombre: "PLEGADIZA CAFÉ", icono: "fa-square" },
    { nombre: "PVC", icono: "fa-lines-leaning" },
    { nombre: "PET", icono: "fa-bottle-droplet" },
    { nombre: "PERIODICO", icono: "fa-book-open" }
];

function renderMaterials() {
    const container = document.getElementById('materialsContainer');
    if (!container) return;

    container.innerHTML = materiales.map(m => `
        <div class="material-card">
            <i class="fa-solid ${escapeHTML(m.icono)}"></i>
            <h4>${escapeHTML(m.nombre)}</h4>
        </div>
    `).join('');
}

/* --- 164 MICRORRUTAS APS (164 RUTAS.csv) --- */
const routesData = [
    {"COD_RUTA": "1002-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Primavera", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "Triciclo", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "1003-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Primavera, Zona Industrial", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "2001-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Potosi, Candelaria La Nueva, La Coruña, Arbolizadora Baja", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "VTH", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3016-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Primavera", "DIAS": "VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "SKY494", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3017-1", "COD_ZONA": "ZONA5", "LOCALIDAD": "Santa Fe", "BARRIOS": "Los Laches, Egipto", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3018-1", "COD_ZONA": "ZONA6", "LOCALIDAD": "San Cristobal", "BARRIOS": "Ramajal, San Blas, La Castaña", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "SED265", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3019-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Tunjuelito", "BARRIOS": "San Vicente de Ferrer, El Carmen", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3020-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Meissen", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3119-1", "COD_ZONA": "ZONA7", "LOCALIDAD": "Suba, Usaquen, Chapinero", "BARRIOS": "Chico Norte", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "6:00-22:00", "VEHICULO": "WEV137", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3119-2", "COD_ZONA": "ZONA7", "LOCALIDAD": "Suba, Usaquen, Chapinero", "BARRIOS": "Prado Pinzon, Prado Veraniego, Ciudad Jardin Norte, Pontevedra, Las Flores, Morato, Santa Helena", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "WEV137", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3021-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Ciudad Montes, La Polderosa", "DIAS": "LUNES-MARTES-MIERCOLES-JUEVES-VIERNES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3022-1", "COD_ZONA": "ZONA4", "LOCALIDAD": "Kennedy", "BARRIOS": "Marsella, Distrito Grafiti, Ricaurte", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3023-1", "COD_ZONA": "ZONA5", "LOCALIDAD": "Martires", "BARRIOS": "Santa Fe", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Patineta", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3024-1", "COD_ZONA": "ZONA7", "LOCALIDAD": "Suba, Usaquen", "BARRIOS": "Toberin, Cedritos, San Cristobal, Britalia, Cantalejo", "DIAS": "LUNES-MARTES-MIERCOLES", "JORNADA": "6:00-12:00", "VEHICULO": "Triciclo", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3025-1", "COD_ZONA": "ZONA7", "LOCALIDAD": "Suba", "BARRIOS": "Cantalejo, Villa Del Prado, Britalia", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "Triciclo", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3120-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Kennedy", "BARRIOS": "Boita, Villa del Rio, Madelena", "DIAS": "MARTES-VIERNES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3026-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Kennedy", "BARRIOS": "Boita, Villa del Rio, Madelena", "DIAS": "MARTES-VIERNES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3027-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Primavera, Galan, Alqueria", "DIAS": "LUNES-MARTES-MIERCOLES-JUEVES-VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "AMC871", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3028-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Gorgozola Industrial", "DIAS": "MARTES-VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "EKB879", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3029-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Kennedy", "BARRIOS": "Boita", "DIAS": "LUNES-MIERCOLES-VIERNES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3030-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Tunjuelito", "BARRIOS": "San Vicente Ferrer", "DIAS": "LUNES-MIERCOLES", "JORNADA": "12:00-22:00", "VEHICULO": "LLA05C", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3030-2", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Colon", "DIAS": "MARTES-JUEVES", "JORNADA": "6:00-12:00", "VEHICULO": "LLA05C", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3030-3", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Galan", "DIAS": "MARTES-JUEVES", "JORNADA": "12:00-22:00", "VEHICULO": "LLA05C", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3121-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda, Martires", "BARRIOS": "Galan, Primavera, Veraguas, El Jazmin", "DIAS": "MARTES-JUEVES-VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3031-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Alqueria", "DIAS": "VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "SKY494", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3032-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Candelaria La Nueva, La Coruña, Arbolizadora", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3033-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Candelaria La Nueva, Corruña, Arbolizadora", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "PED796", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3008-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Galan", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Triciclo", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3036-1", "COD_ZONA": "ZONA6", "LOCALIDAD": "San Cristobal", "BARRIOS": "La Castaña, La Sagrada Familia", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3037-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Alqueria", "DIAS": "VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "SKY494", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3038-1", "COD_ZONA": "ZONA6", "LOCALIDAD": "Rafael Uribe Uribe", "BARRIOS": "Quiroga, Olaya", "DIAS": "LUNES-MARTES-MIERCOLES-JUEVES-VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "VTH", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3039-1", "COD_ZONA": "ZONA4", "LOCALIDAD": "Kennedy", "BARRIOS": "El Amparo", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3041-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente aranda", "BARRIOS": "Galan", "DIAS": "LUNES-MARTES-MIERCOLES-JUEVES-VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "Triciclo", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3043-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Ciudad Montes, El Jazmin", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3044-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy", "BARRIOS": "El Ensueño, Madelena, Boita", "DIAS": "MARTES-JUEVES-VIERNES", "JORNADA": "6:00-22:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3045-1", "COD_ZONA": "ZONA3", "LOCALIDAD": "Bosa", "BARRIOS": "Bosa Santa Fe, La Paz", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3046-1", "COD_ZONA": "ZONA4", "LOCALIDAD": "Kennedy", "BARRIOS": "Roma, Britalia", "DIAS": "LUNES-MARTES-MIERCOLES", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3108-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Galan, Primavera, La Pradera", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3047-1", "COD_ZONA": "ZONA6", "LOCALIDAD": "San Cristobal, Rafael Uribe Uribe", "BARRIOS": "20 de Julio, La Serafina, Diana Turbay, San Jose, Bosque de San Carlos", "DIAS": "LUNES-MARTES-MIERCOLES-JUEVES-VIERNES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "8001-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy", "BARRIOS": "Candelaria La Nueva, Sierra Morena", "DIAS": "MARTES-JUEVES", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "8001-2", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy", "BARRIOS": "La Coruña, Boita", "DIAS": "SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3048-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Madelena, Perdomo", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3049-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda, Martires", "BARRIOS": "Asuncion, Veraguas, Santa Isabel", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3050-1", "COD_ZONA": "ZONA6", "LOCALIDAD": "Rafael Uribe Uribe", "BARRIOS": "Villa Mayor", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3051-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Fontibon, Puente Aranda, Martires", "BARRIOS": "Puente Grande, El vergel, Casandra, Primavera, Zona Industrial, Santa Isabel", "DIAS": "MARTES-VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "Triciclo", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3009-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Trinidad, Galan", "DIAS": "LUNES-MARTES-MIERCOLES-JUEVES-VIERNES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3053-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Primavera, La Francia", "DIAS": "LUNES-MARTES-MIERCOLES-JUEVES-VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "NCC600", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3056-1", "COD_ZONA": "ZONA7", "LOCALIDAD": "Suba", "BARRIOS": "GILMAR, SAN CIPRIANO, CANTALEJO, BRITALIA", "DIAS": "MARTES-MIERCOLES-JUEVES-VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "Triciclo", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3057-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Primavera, Galan", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3002-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda, Martires", "BARRIOS": "Galan, Santa Isabel, Primavera", "DIAS": "LUNES-MARTES-MIERCOLES-JUEVES-VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3059-1", "COD_ZONA": "ZONA7", "LOCALIDAD": "Suba, Usaquen, Chapinero", "BARRIOS": "Cantalejo, Granada, Gilmar, Villa Del Prado, Britalia", "DIAS": "LUNES-MARTES-MIERCOLES-JUEVES-VIERNES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Triciclo", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3122-1", "COD_ZONA": "ZONA7", "LOCALIDAD": "Chapinero", "BARRIOS": "Chico Norte", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "WEV137", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3122-2", "COD_ZONA": "ZONA7", "LOCALIDAD": "Suba, Usaquen, Chapinero", "BARRIOS": "Prado pinzon, Prado Veraniego, Ciudad Jardin Norte, Pontevedra, Las Flores, Morato, Santa Helena", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "WEV137", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3060-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Candelaria La Nueva, Perdomo", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "6:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3061-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Galan", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3007-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Tunjuelito, Puente Aranda", "BARRIOS": "El Carmen", "DIAS": "LUNES", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3007-2", "COD_ZONA": "ZONA1", "LOCALIDAD": "Tunjuelito, Puente Aranda", "BARRIOS": "Colon", "DIAS": "MARTES-MIERCOLES-JUEVES", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3007-3", "COD_ZONA": "ZONA1", "LOCALIDAD": "Tunjuelito, Puente Aranda", "BARRIOS": "El Jazmin", "DIAS": "MARTES-MIERCOLES-JUEVES", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3015-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "La Francia, Galan", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "09:00-20:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3062-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Alqueria", "DIAS": "VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "SKY494", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3063-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Primavera, Trinidad, Galan", "DIAS": "MARTES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3064-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Kennedy", "BARRIOS": "Boita", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3065-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Alqueria", "DIAS": "VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "SKY494", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3066-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Galan", "DIAS": "LUNES-MARTES-MIERCOLES-JUEVES-VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "Triciclo", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3067-1", "COD_ZONA": "ZONA7", "LOCALIDAD": "Usaquen, Chapinero", "BARRIOS": "La Carolina, Chico Norte", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3068-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Kennedy", "BARRIOS": "Boita, Timiza", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3110-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy", "BARRIOS": "Candelaria La Nueva, Sierra Morena, La Coruña, Boita", "DIAS": "MARTES-JUEVES", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3110-2", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy", "BARRIOS": "Candelaria La Nueva, Sierra Morena, La Coruña, Boita", "DIAS": "SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3069-1", "COD_ZONA": "ZONA7", "LOCALIDAD": "Usaquen", "BARRIOS": "Toberin", "DIAS": "LUNES-MARTES-VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3070-1", "COD_ZONA": "ZONA6", "LOCALIDAD": "San Cristobal, Rafael Uribe Uribe", "BARRIOS": "20 de Julio, San Martin de Loba, Country Sur, Quiroga, Tres Esquinas, Resurreccion", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3004-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Primavera", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "14:00-22:00", "VEHICULO": "Patineta", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3071-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Candelaria la Nueva, Perdomo, Sierra Morena", "DIAS": "LUNES-MARTES-MIERCOLES-JUEVES-VIERNES-SABADO", "JORNADA": "6:00-22:00", "VEHICULO": "VTH", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3072-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Tunjuelito, Puente Aranda", "BARRIOS": "Venecia, Alqueria, Carvajal, Muzu", "DIAS": "LUNES-MARTES-MIERCOLES-JUEVES-VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "Bicicleta", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3073-1", "COD_ZONA": "ZONA6", "LOCALIDAD": "San Cristobal", "BARRIOS": "La Castaña", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "VTH", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3074-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar   ", "BARRIOS": "San Francisco, Sierra Morena", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3005-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Primavera", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "14:00-22:00", "VEHICULO": "Patineta", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3075-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Candelaria La Nueva, Santa Viviana", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3076-1", "COD_ZONA": "ZONA6", "LOCALIDAD": "Rafael Uribe Uribe", "BARRIOS": "Villa Mayor", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3077-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Jerusalen Canteras, Verona, La Coruña", "DIAS": "MARTES-JUEVES-VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3078-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Primavera, Zona Industrial", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "VTH", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "1004-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Galan, Primavera, La Pradera, La Camelias", "DIAS": "LUNES-MARTES-MIERCOLES-JUEVES-VIERNES-SABADO", "JORNADA": "6:00-22:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3079-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Jerusalen Canteras, Verona, La Coruña", "DIAS": "MARTES-JUEVES-VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3001-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Calle19 con Caracas, Alqueria, Galan, Primavera, Ciudad Montes, Centro", "DIAS": "LUNES-MARTES-MIERCOLES-JUEVES-VIERNES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3080-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Candelaria La Nueva", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "6:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3081-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Candelaria La Nueva, San Francisco, Arbolizadora Alta", "DIAS": "MARTES-JUEVES-VIERNES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "Triciclo", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3112-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Candelaria La Nueva, La Coruña, Arborizadora Baja, Perdomo, Galicia", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3082-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Lucero bajo, Vista Hermosa, La Estrella", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3117-1", "COD_ZONA": "ZONA6", "LOCALIDAD": "Usme", "BARRIOS": "Santa Librada", "DIAS": "JUEVES", "JORNADA": "6:00-12:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3083-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Primavera, Tibana, Gorgonzola", "DIAS": "LUNES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Bicicleta", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3084-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Primavera, Carabelas, Galan, El Jazmin", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3126-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Primavera, La Camelia, Galan, Trinidad, La Pradera", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3085-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Candelaria, San Francisco, Madelena", "DIAS": "LUNES-MARTES-MIERCOLES-JUEVES-VIERNES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3006-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Galan, Primavera", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Triciclo", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3010-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Tunjuelito, Puente Aranda", "BARRIOS": "San Vicente Ferrer", "DIAS": "LUNES-MIERCOLES", "JORNADA": "12:00-22:00", "VEHICULO": "RLQ16B", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3010-2", "COD_ZONA": "ZONA1", "LOCALIDAD": "Tunjuelito, Puente Aranda", "BARRIOS": "Colon", "DIAS": "MARTES-JUEVES", "JORNADA": "6:00-12:00", "VEHICULO": "RLQ16B", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3010-3", "COD_ZONA": "ZONA1", "LOCALIDAD": "Tunjuelito, Puente Aranda", "BARRIOS": "Galan", "DIAS": "MARTES-JUEVES", "JORNADA": "12:00-22:00", "VEHICULO": "RLQ16B", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3087-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy", "BARRIOS": "Arborizadora Baja", "DIAS": "LUNES-VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3087-2", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy", "BARRIOS": "Candelaria La Nueva, La Coruña, Perdomo, Olarte, Socorro", "DIAS": "MARTES-JUEVES", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3088-1", "COD_ZONA": "ZONA3", "LOCALIDAD": "Bosa  ", "BARRIOS": "La Esperanza, San Jose, San Diego ", "DIAS": "LUNES-MIERCOLES-VIERNES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "VTH", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3089-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Perdomo, Arborizadora Baja, Arborizadora Alta", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3090-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Zona Industrial", "DIAS": "LUNES-MARTES-MIERCOLES-JUEVES-VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3128-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda, Martires", "BARRIOS": "Galan, Primavera, Veraguas, El Jazmin", "DIAS": "MARTES-JUEVES-VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3127-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda, Martires", "BARRIOS": "Galan, Primavera, Veraguas, El Jazmin", "DIAS": "MARTES-JUEVES-VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3091-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda, Martires", "BARRIOS": "Galan, Primavera, Veraguas, El Jazmin", "DIAS": "MARTES-JUEVES-VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3092-1", "COD_ZONA": "ZONA7", "LOCALIDAD": "Teusaquillo, Chapinero", "BARRIOS": "Chapinero, Galerias", "DIAS": "LUNES-MARTES-MIERCOLES-JUEVES-VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "VTH", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3011-1", "COD_ZONA": "ZONA5", "LOCALIDAD": "Santa Fe", "BARRIOS": "Centro", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "WDM400", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3011-2", "COD_ZONA": "ZONA5", "LOCALIDAD": "Santa Fe", "BARRIOS": "Centro", "DIAS": "MARTES-JUEVES", "JORNADA": "6:00-12:00", "VEHICULO": "WDM400", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3011-3", "COD_ZONA": "ZONA5", "LOCALIDAD": "Santa Fe", "BARRIOS": "Centro", "DIAS": "SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "WDM400", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3093-1", "COD_ZONA": "ZONA4", "LOCALIDAD": "Kennedy", "BARRIOS": "Patio Bonito", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Triciclo", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3094-1", "COD_ZONA": "ZONA3", "LOCALIDAD": "Bosa", "BARRIOS": "La Esperanza, San Jose, San Diego ", "DIAS": "LUNES-MIERCOLES-JUEVES-VIERNES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3096-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Nueva Argentina", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "VTH", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3097-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar ", "BARRIOS": "La Isla, Caracoli, Tres esquinas", "DIAS": "LUNES-MARTES-MIERCOLES-JUEVES-VIERNES-SABADO", "JORNADA": "6:00-22:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3098-1", "COD_ZONA": "ZONA4", "LOCALIDAD": "Kennedy", "BARRIOS": "Santa Catalina", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3099-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Kennedy", "BARRIOS": "Boita", "DIAS": "LUNES-MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3100-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Madelena", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "14:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3101-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Casa Grande", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "14:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3102-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Alqueria", "DIAS": "VIERNES", "JORNADA": "12:00-22:00", "VEHICULO": "SKY494", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3129-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Venecia", "DIAS": "LUNES", "JORNADA": "09:00-18:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3129-2", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Galan, Primavera, San Rafael", "DIAS": "MARTES", "JORNADA": "08:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3129-3", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "El Jazmin", "DIAS": "MIERCOLES-SABADO", "JORNADA": "18:00-21:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3129-4", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Primavera", "DIAS": "JUEVES", "JORNADA": "09:00-17:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3104-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Candelaria La Nueva, Corruña, Arborizadora Baja, Jerusalen Canteras", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3105-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Jerusalen Canteras, Verona, Candelaria", "DIAS": "MARTES-JUEVES-VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3106-1", "COD_ZONA": "ZONA4", "LOCALIDAD": "Kennedy", "BARRIOS": "Santa Catalina", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3107-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "La Coruña, Casa Linda, Candelaria La Nueva, Arbolizadora Baja", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA ASOREVID 2 (2173511001)"},
    {"COD_RUTA": "3012-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Tunjuelito, Puente Aranda", "BARRIOS": "San Vicente Ferrer", "DIAS": "LUNES-MIERCOLES", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3012-2", "COD_ZONA": "ZONA1", "LOCALIDAD": "Tunjuelito, Puente Aranda", "BARRIOS": "Colon", "DIAS": "MARTES-JUEVES", "JORNADA": "06:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3012-3", "COD_ZONA": "ZONA1", "LOCALIDAD": "Tunjuelito, Puente Aranda", "BARRIOS": "Galan", "DIAS": "MARTES-JUEVES", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3013-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Tunjuelito, Puente Aranda", "BARRIOS": "San Vicente Ferrer", "DIAS": "LUNES-MIERCOLES", "JORNADA": "12:00-22:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3013-2", "COD_ZONA": "ZONA1", "LOCALIDAD": "Tunjuelito, Puente Aranda", "BARRIOS": "Colon", "DIAS": "MARTES-JUEVES", "JORNADA": "06:00-12:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3013-3", "COD_ZONA": "ZONA1", "LOCALIDAD": "Tunjuelito, Puente Aranda", "BARRIOS": "Galan", "DIAS": "MARTES-JUEVES", "JORNADA": "12:00-22:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3111-1", "COD_ZONA": "ZONA1", "LOCALIDAD": "Puente Aranda", "BARRIOS": "Galan, La Camelia, Tejar, San Rafael, El Jazmin", "DIAS": "SABADO", "JORNADA": "6:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3113-1", "COD_ZONA": "ZONA6", "LOCALIDAD": "San Cristobal", "BARRIOS": "Villa Javier", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3114-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy, Bosa", "BARRIOS": "Perdomo, Candelaria La Nueva, La Coruña, Arborizadora Baja", "DIAS": "LUNES", "JORNADA": "6:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3114-2", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy, Bosa", "BARRIOS": "Boita, Villa del Rio", "DIAS": "MIERCOLES", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3114-3", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy, Bosa", "BARRIOS": "Candelaria La Nueva, San Francisco", "DIAS": "VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3115-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy, Bosa", "BARRIOS": "Perdomo, Candelaria La Nueva, La Coruña, Arborizadora Baja", "DIAS": "LUNES", "JORNADA": "6:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3115-2", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy, Bosa", "BARRIOS": "Boita, Villa del Rio", "DIAS": "MIERCOLES", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3115-3", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy, Bosa", "BARRIOS": "Candelaria La Nueva, San Francisco", "DIAS": "VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3116-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Perdomo, La Coruña", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "6:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3116-2", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "San Francisco", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3118-1", "COD_ZONA": "ZONA5", "LOCALIDAD": "La Candelaria", "BARRIOS": "Belen", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3123-1", "COD_ZONA": "ZONA7", "LOCALIDAD": "Chapinero", "BARRIOS": "Chico Norte", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "6:00-22:00", "VEHICULO": "WEV137", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3123-2", "COD_ZONA": "ZONA7", "LOCALIDAD": "Suba, Usaquen", "BARRIOS": "Prado Pinzon, Prado Veraniego, Ciudad Jardin Norte, Pontevedra, Las Flores, Morato, Santa Helena", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "WEV137", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3124-1", "COD_ZONA": "ZONA7", "LOCALIDAD": "Chapinero", "BARRIOS": "Chico Norte", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "6:00-22:00", "VEHICULO": "WEV137", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3124-2", "COD_ZONA": "ZONA7", "LOCALIDAD": "Suba, Usaquen", "BARRIOS": "Prado Pinzon, Prado Veraniego, Ciudad Jardin Norte, Pontevedra, Las Flores, Morato, Santa Helena", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "WEV137", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3125-1", "COD_ZONA": "ZONA7", "LOCALIDAD": "Chapinero", "BARRIOS": "Chico Norte", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "6:00-22:00", "VEHICULO": "WEV137", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3125-2", "COD_ZONA": "ZONA7", "LOCALIDAD": "Suba, Usaquen", "BARRIOS": "Prado Pinzon, Prado Veraniego, Ciudad Jardin Norte, Pontevedra, Las Flores, Morato, Santa Helena", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "WEV137", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3131-1", "COD_ZONA": "ZONA6", "LOCALIDAD": "San Cristobal", "BARRIOS": "La Maria, Santana", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "VTH", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3132-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy", "BARRIOS": "Boita", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "12:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3132-2", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy", "BARRIOS": "Madelena", "DIAS": "LUNES", "JORNADA": "6:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3133-1", "COD_ZONA": "ZONA4", "LOCALIDAD": "Kennedy", "BARRIOS": "Senderos de Castilla", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3134-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "San Francisco", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "6:00-12:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3135-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy", "BARRIOS": "Villa del Rio", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "18:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3135-2", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy", "BARRIOS": "Boita", "DIAS": "MARTES-JUEVES", "JORNADA": "18:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3135-3", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy", "BARRIOS": "Perdomo", "DIAS": "DOMINGO", "JORNADA": "18:00 - 22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3136-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy", "BARRIOS": "Villa del Rio", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "18:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3136-2", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy", "BARRIOS": "Boita", "DIAS": "MARTES-JUEVES", "JORNADA": "18:00-22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3136-3", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar, Kennedy", "BARRIOS": "Perdomo", "DIAS": "DOMINGO", "JORNADA": "18:00 - 22:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3137-1", "COD_ZONA": "ZONA6", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Candelaria La Nueva", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "4:00-9:00", "VEHICULO": "Triciclo", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3138-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Bosa, Kennedy", "BARRIOS": "Viila del Rio", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "09:00-21:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3138-2", "COD_ZONA": "ZONA2", "LOCALIDAD": "Bosa, Kennedy", "BARRIOS": "Boita", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "09:00-21:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3139-1", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Perdomo", "DIAS": "LUNES-MIERCOLES-VIERNES", "JORNADA": "04:00-11:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"},
    {"COD_RUTA": "3139-2", "COD_ZONA": "ZONA2", "LOCALIDAD": "Ciudad Bolivar", "BARRIOS": "Candelaria la Nueva", "DIAS": "MARTES-JUEVES-SABADO", "JORNADA": "04:00-11:00", "VEHICULO": "Zorro", "COD_ECA": "ECA PRINCIPAL ASOREVID (4673311001)"}
];

function renderRoutesTable(filteredRoutes = routesData) {
    const tbody = document.getElementById('routesTableBody');
    if (!tbody) return;

    if (!filteredRoutes.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-routes">No se encontraron rutas que coincidan con la búsqueda.</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filteredRoutes.map(r => `
        <tr>
            <td><strong>${escapeHTML(r.COD_RUTA)}</strong></td>
            <td>${escapeHTML(r.COD_ZONA)}</td>
            <td>${escapeHTML(r.LOCALIDAD)}</td>
            <td>${escapeHTML(r.BARRIOS)}</td>
            <td>${escapeHTML(r.DIAS)}</td>
            <td>${escapeHTML(r.JORNADA)}</td>
            <td>${escapeHTML(r.VEHICULO)}</td>
            <td>${escapeHTML(r.COD_ECA)}</td>
        </tr>
    `).join('');
}

/* --- BUSCADOR --- */
function debounce(func, delay = 300) {
    let timeout;
    return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), delay);
    };
}

function initSearchFilter() {
    const searchInput = document.getElementById('routeSearch');
    if (!searchInput) return;

    const handleSearch = debounce((e) => {
        const query = e.target.value.toLowerCase().trim();
        const filtered = routesData.filter(r =>
            r.COD_RUTA.toLowerCase().includes(query) ||
            r.COD_ZONA.toLowerCase().includes(query) ||
            r.LOCALIDAD.toLowerCase().includes(query) ||
            r.BARRIOS.toLowerCase().includes(query) ||
            r.DIAS.toLowerCase().includes(query) ||
            r.JORNADA.toLowerCase().includes(query) ||
            r.VEHICULO.toLowerCase().includes(query) ||
            r.COD_ECA.toLowerCase().includes(query)
        );
        renderRoutesTable(filtered);
    }, 250);

    searchInput.addEventListener('input', handleSearch);
}

/* --- FORMULARIO PQR --- */
function initFormValidation() {
    const form = document.getElementById('pqrForm');
    const alertBox = document.getElementById('pqrAlert');
    if (!form || !alertBox) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const nombre = document.getElementById('nombre').value.trim();
        const email = document.getElementById('email').value.trim();
        const telefono = document.getElementById('telefono').value.trim();
        const tipoReq = document.getElementById('tipoReq').value;
        const mensaje = document.getElementById('mensaje').value.trim();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^[0-9]{7,10}$/;

        if (!nombre || !email || !telefono || !tipoReq || !mensaje) {
            showAlert('Por favor, complete todos los campos obligatorios.', 'error');
            return;
        }

        if (!emailRegex.test(email)) {
            showAlert('Ingrese una dirección de correo electrónico válida.', 'error');
            return;
        }

        if (!phoneRegex.test(telefono)) {
            showAlert('El teléfono debe tener entre 7 y 10 dígitos numéricos.', 'error');
            return;
        }

        const submitBtn = form.querySelector('.btn-submit');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Radicando...';

        const { contador, codigoRadicado } = obtenerSiguienteRadicado();

        const templateParams = {
            radicado: codigoRadicado,
            nombre: nombre,
            email: email,
            telefono: telefono,
            tipoReq: tipoReq,
            mensaje: mensaje
        };

        emailjs.send("service_4wtp6lc", "template_8ofk4nk", templateParams)
            .then(() => {
                localStorage.setItem('pqr_consecutivo', contador + 1);
                showAlert(`¡PQR Radicado con éxito bajo el consecutivo ${codigoRadicado}! Se ha enviado la confirmación a ${email}.`, 'success');
                form.reset();
            })
            .catch((err) => {
                const detalleError = (err && err.text) ? err.text : JSON.stringify(err);
                console.error("Detalle del fallo EmailJS:", detalleError);
                showAlert('Ocurrió un error al enviar el correo. Por favor intente más tarde o escriba a asorevid2020@gmail.com', 'error');
            })
            .finally(() => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Radicar PQR';
            });
    });

    function showAlert(msg, type) {
        alertBox.textContent = msg;
        alertBox.className = `alert ${type}`;
        alertBox.classList.remove('hidden');
        setTimeout(() => alertBox.classList.add('hidden'), 8000);
    }
}