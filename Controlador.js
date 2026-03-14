class ControladorNoticias {
    constructor(modelo, vista) {
        this.modelo = modelo;
        this.vista = vista;
        this.noticiasGuardadas = []; // Guardamos las noticias en memoria para poder filtrarlas
        
        this.vista.vincularActualizacion(() => this.cargarNoticias(false));
        this.vista.vincularBusqueda(this.filtrarNoticias.bind(this));
        this.vista.vincularAgregarInversion(this.agregarInversion.bind(this));
        
        this.actualizarUIComponentes();
        this.cargarNoticias(false);

        // Temporizador para actualizar automáticamente cada 60 segundos (60000 ms)
        this.intervaloActualizacion = setInterval(() => {
            this.cargarNoticias(true); // "true" indica que es una actualización silenciosa
        }, 60000);
    }

    agregarInversion(ticker) {
        if (ticker.trim() !== '') {
            this.modelo.agregarInversion(ticker);
            this.actualizarUIComponentes();
            this.cargarNoticias(false); // Refrescar noticias filtradas
        }
    }

    eliminarInversion(ticker) {
        this.modelo.eliminarInversion(ticker);
        this.actualizarUIComponentes();
        this.cargarNoticias(false);
    }

    actualizarUIComponentes() {
        this.vista.renderizarPortafolio(this.modelo.portafolio, this.eliminarInversion.bind(this));
        const previsiones = this.modelo.obtenerPrevisiones();
        this.vista.renderizarPrevision(previsiones);
    }

    async cargarNoticias(esSegundoPlano = false) {
        if (!esSegundoPlano) {
            this.vista.mostrarCargando();
        }
        
        this.noticiasGuardadas = await this.modelo.obtenerNoticias();
        this.vista.actualizarTimestamp(new Date());
        
        // Si hay una búsqueda activa al actualizar, mantenemos el filtro
        this.filtrarNoticias(this.vista.inputBusqueda.value);
    }

    filtrarNoticias(textoBusqueda) {
        const texto = textoBusqueda.toLowerCase().trim();
        const noticiasFiltradas = this.noticiasGuardadas.filter(noticia => 
            noticia.titulo.toLowerCase().includes(texto) || noticia.resumen.toLowerCase().includes(texto)
        );
        this.vista.renderizarNoticias(noticiasFiltradas);
    }
}