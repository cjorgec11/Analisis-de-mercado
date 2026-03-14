class ModeloNoticias {
    constructor() {
        // Clave de Alpha Vantage (puedes conseguir una gratis)
        this.apiKey = 'demo'; 
        
        // Portafolio inicial por defecto
        this.portafolio = ['AAPL', 'MSFT'];

        // Datos simulados por si falla la API
        this.noticiasMock = [
            { 
                titulo: "El S&P 500 alcanza máximos históricos impulsado por tecnológicas", 
                resumen: "Los mercados globales reaccionan positivamente a los nuevos informes de ganancias del sector tecnológico, disipando temporalmente los temores de recesión.", 
                fuente: "Financial Times", 
                url: "#",
                sentimiento: "Positivo"
            },
            { 
                titulo: "Sorpresiva caída en las reservas de crudo eleva los precios del petróleo", 
                resumen: "Los inventarios cayeron más de lo esperado esta semana, lo que provocó un aumento del 3% en el barril WTI.", 
                fuente: "Reuters", 
                url: "#",
                sentimiento: "Neutral" 
            },
            { 
                titulo: "Nuevas regulaciones económicas impactan los mercados europeos", 
                resumen: "El Banco Central Europeo anuncia medidas inminentes para intentar controlar la persistente inflación en la eurozona.", 
                fuente: "Bloomberg", 
                url: "#",
                sentimiento: "Negativo" 
            }
        ];
    }

    agregarInversion(ticker) {
        const simbolo = ticker.toUpperCase();
        if (simbolo && !this.portafolio.includes(simbolo)) {
            this.portafolio.push(simbolo);
        }
    }

    eliminarInversion(ticker) {
        this.portafolio = this.portafolio.filter(t => t !== ticker);
    }

    _traducirSentimiento(etiqueta) {
        if (!etiqueta) return "Neutral";
        const etiquetaLower = etiqueta.toLowerCase();
        if (etiquetaLower.includes("bull") || etiquetaLower.includes("positive")) {
            return "Positivo";
        } else if (etiquetaLower.includes("bear") || etiquetaLower.includes("negative")) {
            return "Negativo";
        }
        return "Neutral";
    }

    async obtenerNoticias() {
        try {
            // Obtener noticias de todo el mercado o filtradas por el portafolio
            let url = `https://www.alphavantage.co/query?function=NEWS_SENTIMENT&topics=financial_markets&apikey=${this.apiKey}`;
            if (this.portafolio.length > 0) {
                const tickersStr = this.portafolio.join(',');
                url = `https://www.alphavantage.co/query?function=NEWS_SENTIMENT&tickers=${tickersStr}&apikey=${this.apiKey}`;
            }
            const respuesta = await fetch(url);
            const datos = await respuesta.json();
            
            if (datos.feed && datos.feed.length > 0) {
                return datos.feed.map(item => ({
                    titulo: item.title,
                    resumen: item.summary,
                    fuente: item.source,
                    url: item.url,
                    sentimiento: this._traducirSentimiento(item.overall_sentiment_label)
                }));
            }
            return this.noticiasMock; // Usar mock si la API no devuelve feed válido
        } catch (error) {
            console.error("Error obteniendo noticias de la API:", error);
            return this.noticiasMock;
        }
    }

    obtenerPrevisiones() {
        // Genera previsiones de precio (simuladas basadas en un algoritmo de tendencia) 
        // para cada activo en el portafolio a 6 meses vista.
        const meses = ['Mes 1', 'Mes 2', 'Mes 3', 'Mes 4', 'Mes 5', 'Mes 6'];
        const datasets = this.portafolio.map(ticker => {
            // Precio base aleatorio entre 50 y 300 para la simulación
            let precioBase = 50 + Math.random() * 250; 
            let datos = [precioBase];
            for (let i = 1; i < 6; i++) {
                // Crecimiento mensual con un factor aleatorio (entre -3% y +6%)
                let cambio = 1 + (Math.random() * 0.09 - 0.03);
                datos.push(datos[i - 1] * cambio);
            }
            return { label: ticker, data: datos };
        });
        return { labels: meses, datasets };
    }
}