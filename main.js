const fileInput = document.getElementById('fileInput');
const btnProcesar = document.getElementById('btnProcesar');
const resultadosPanel = document.getElementById('resultadosPanel');
const loading = document.getElementById('loading');
const tablaCuerpo = document.getElementById('tablaCuerpo');
const filtroTabla = document.getElementById('filtroTabla');
const paginacion = document.getElementById('paginacion');

let filesToUpload = [];
let fullData = [];
let filteredData = [];
let currentPage = 1;
const rowsPerPage = 10;

fileInput.addEventListener('change', (e) => {
    filesToUpload = e.target.files;
    btnProcesar.disabled = filesToUpload.length === 0;
    btnProcesar.innerText = filesToUpload.length > 0 ? `Procesar ${filesToUpload.length} Imágenes` : `Procesar Imágenes`;
});

filtroTabla.addEventListener('input', () => {
    currentPage = 1;
    filtrarTabla();
});

btnProcesar.disabled = true;

function descargarExcel() {
    const selectedMode = document.querySelector('input[name="excelMode"]:checked').value;
    const url = `http://localhost:8000/descargar-excel/?mode=${selectedMode}`;
    window.open(url, '_blank');
}

async function procesarImagenes() {
    if (filesToUpload.length === 0) {
        alert("Por favor selecciona imágenes primero.");
        return;
    }

    loading.classList.remove('hidden');
    resultadosPanel.classList.add('hidden');
    tablaCuerpo.innerHTML = '';
    btnProcesar.disabled = true;

    const formData = new FormData();
    for (let i = 0; i < filesToUpload.length; i++) {
        formData.append('files', filesToUpload[i]);
    }

    try {
        const response = await fetch('https://lector-etiquetas-backend-901693192608.us-central1.run.app/:8000/procesar-imagenes/', {
            method: 'POST',
            body: formData
        });

        fullData = await response.json();
        filteredData = [...fullData];
        currentPage = 1;
        renderTable();

    } catch (error) {
        console.error(error);
        alert("Ocurrió un error al procesar las imágenes.");
    } finally {
        loading.classList.add('hidden');
        resultadosPanel.classList.remove('hidden');
        btnProcesar.disabled = false;
    }
}

function renderTable() {
    tablaCuerpo.innerHTML = '';
    const start = (currentPage - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    const paginatedItems = filteredData.slice(start, end);

    paginatedItems.forEach(item => {
        const row = document.createElement('tr');
        row.className = "border-b hover:bg-gray-50";
        const estadoColor = item.code === "NO_DETECTADO" ? "text-red-500" : "text-green-600 font-bold";
        const icon = item.code === "NO_DETECTADO" ? '<i class="fas fa-times-circle"></i>' : '<i class="fas fa-check-circle"></i>';

        row.innerHTML = `
            <td class="py-2 px-4">${item.original_name}</td>
            <td class="py-2 px-4 ${estadoColor}">${item.code}</td>
            <td class="py-2 px-4 text-center ${estadoColor}">${icon}</td>
        `;
        tablaCuerpo.appendChild(row);
    });

    renderPaginacion();
}

function renderPaginacion() {
    paginacion.innerHTML = '';
    const pageCount = Math.ceil(filteredData.length / rowsPerPage);

    if (pageCount <= 1) return;

    // Botón Anterior
    const prevButton = document.createElement('button');
    prevButton.innerHTML = `<i class="fas fa-chevron-left"></i> Anterior`;
    prevButton.className = "bg-gray-300 px-4 py-2 rounded disabled:opacity-50";
    prevButton.disabled = currentPage === 1;
    prevButton.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderTable();
        }
    });
    paginacion.appendChild(prevButton);

    // Indicador de página
    const pageInfo = document.createElement('span');
    pageInfo.innerText = `Página ${currentPage} de ${pageCount}`;
    pageInfo.className = "text-sm text-gray-700";
    paginacion.appendChild(pageInfo);
    
    // Botón Siguiente
    const nextButton = document.createElement('button');
    nextButton.innerHTML = `Siguiente <i class="fas fa-chevron-right"></i>`;
    nextButton.className = "bg-gray-300 px-4 py-2 rounded disabled:opacity-50";
    nextButton.disabled = currentPage === pageCount;
    nextButton.addEventListener('click', () => {
        if (currentPage < pageCount) {
            currentPage++;
            renderTable();
        }
    });
    paginacion.appendChild(nextButton);
}

function filtrarTabla() {
    const filterValue = filtroTabla.value.toLowerCase();
    filteredData = fullData.filter(item => {
        return item.original_name.toLowerCase().includes(filterValue) ||
               item.code.toLowerCase().includes(filterValue);
    });
    renderTable();
}