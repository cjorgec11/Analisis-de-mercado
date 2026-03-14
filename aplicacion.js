document.addEventListener('DOMContentLoaded', () => {
    // Instanciar la nueva aplicación de noticias
    const aplicacionNoticias = new ControladorNoticias(new ModeloNoticias(), new VistaNoticias());
});