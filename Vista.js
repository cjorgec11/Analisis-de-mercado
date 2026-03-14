class VistaNoticias {
    constructor() {
        this.contenedorNoticias = document.getElementById('contenedor-noticias');
        this.btnActualizar = document.getElementById('btn-actualizar');
        this.inputBusqueda = document.getElementById('input-busqueda');
        this.spanActualizacion = document.getElementById('ultima-actualizacion');
        
        this.inputTicker = document.getElementById('input-ticker');
        this.btnAddTicker = document.getElementById('btn-add-ticker');
        this.listaPortafolio = document.getElementById('lista-portafolio');
        this.graficoPrevisionCtx = document.getElementById('grafico-prevision').getContext('2d');
        this.chartPrevision = null;
    }

    vincularActualizacion(manejador) {
        this.btnActualizar.addEventListener('click', manejador);
    }

    vincularBusqueda(manejador) {
        this.inputBusqueda.addEventListener('input', (evento) => {
            manejador(evento.target.value);
        });
    }

    vincularAgregarInversion(manejador) {
        this.btnAddTicker.addEventListener('click', () => {
            manejador(this.inputTicker.value);
            this.inputTicker.value = ''; // Limpiar input
        });
        this.inputTicker.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                manejador(this.inputTicker.value);
                this.inputTicker.value = '';
            }
        });
    }

    mostrarCargando() {
        this.contenedorNoticias.innerHTML = '<p class="mensaje">Buscando las últimas noticias del mercado...</p>';
    }

    actualizarTimestamp(fecha) {
        const opciones = { hour: '2-digit', minute: '2-digit', second: '2-digit' };
        this.spanActualizacion.textContent = `Actualizado: ${fecha.toLocaleTimeString([], opciones)}`;
    }

    renderizarPortafolio(portafolio, manejadorEliminar) {
        this.listaPortafolio.innerHTML = '';
        if (portafolio.length === 0) {
            this.listaPortafolio.innerHTML = '<p style="color:var(--text-secondary);font-size:0.9rem;">Sin inversiones. Añade tickers para filtrar noticias.</p>';
            return;
        }

        portafolio.forEach(ticker => {
            const li = document.createElement('li');
            li.className = 'item-inversion';
            li.innerHTML = `
                <strong>${ticker}</strong>
                <button class="btn-eliminar" data-ticker="${ticker}">&times;</button>
            `;
            li.querySelector('.btn-eliminar').addEventListener('click', (e) => {
                manejadorEliminar(e.target.dataset.ticker);
            });
            this.listaPortafolio.appendChild(li);
        });
    }

    renderizarPrevision(datosGrafico) {
        if (this.chartPrevision) {
            this.chartPrevision.destroy();
        }
        
        const coloresRecomendados = ['#2962ff', '#00b894', '#fdcb6e', '#e17055', '#6c5ce7', '#00cec9'];
        
        datosGrafico.datasets.forEach((dataset, index) => {
            dataset.borderColor = coloresRecomendados[index % coloresRecomendados.length];
            dataset.backgroundColor = 'transparent';
            dataset.borderWidth = 2;
            dataset.tension = 0.4; // Curva suavizada
            dataset.pointRadius = 3;
        });

        this.chartPrevision = new Chart(this.graficoPrevisionCtx, {
            type: 'line',
            data: datosGrafico,
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        labels: { color: '#d1d4dc' }
                    }
                },
                scales: {
                    x: {
                        ticks: { color: '#8a93a6' },
                        grid: { color: '#2b313f' }
                    },
                    y: {
                        ticks: { color: '#8a93a6' },
                        grid: { color: '#2b313f' }
                    }
                }
            }
        });
    }

    renderizarNoticias(noticias) {
        this.contenedorNoticias.innerHTML = '';
        
        if (!noticias || noticias.length === 0) {
            this.contenedorNoticias.innerHTML = '<p class="mensaje">No se encontraron noticias recientes en este momento.</p>';
            return;
        }

        noticias.forEach(noticia => {
            const tarjeta = document.createElement('article');
            tarjeta.className = 'tarjeta-noticia';
            tarjeta.innerHTML = `
                <h3><a href="${noticia.url}" target="_blank" rel="noopener noreferrer">${noticia.titulo}</a></h3>
                <p>${noticia.resumen}</p>
                <div class="footer-tarjeta">
                    <span class="fuente">📰 ${noticia.fuente}</span>
                    <span class="badge-sentimiento ${this._obtenerClaseSentimiento(noticia.sentimiento)}">
                        ${noticia.sentimiento}
                    </span>
                </div>
            `;
            this.contenedorNoticias.appendChild(tarjeta);
        });
    }

    _obtenerClaseSentimiento(sentimiento) {
        if (sentimiento === 'Positivo') return 'sentimiento-positivo';
        if (sentimiento === 'Negativo') return 'sentimiento-negativo';
        return 'sentimiento-neutral';
    }
}