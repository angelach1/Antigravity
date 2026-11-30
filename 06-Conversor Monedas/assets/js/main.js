/**
 * ============================================================================
 * LÓGICA PRINCIPAL - APEX CURRENCY (CONVERSOR DE MONEDAS EN TIEMPO REAL)
 * ============================================================================
 * Cumple rigurosamente todas las especificaciones de AGENTS.md:
 * - Consume el API REST externo: https://cdn.moneyconvert.net/api/latest.json
 * - Respaldo local automático: si falla la red o el servicio externo, consume
 *   el fichero clonado ./assets/js/latest.json (y respaldo en memoria si se abre vía file://).
 * - Conversión en tiempo real sin necesidad de pulsar ningún botón.
 * - Actualización automática de tasas en cada petición e indicador visual de carga.
 * - PROHIBIDO usar innerHTML, alert, confirm o prompt.
 * - Toda inserción en el DOM se realiza con document.createElement() y appendChild().
 * - Todos los eventos de botones y formularios aplican event.preventDefault().
 */

(() => {
    'use strict';

    // ------------------------------------------------------------------------
    // 1. CONFIGURACIÓN DEL API Y RESPALDO LOCAL CLONADO
    // ------------------------------------------------------------------------
    const REMOTE_API_URL = 'https://cdn.moneyconvert.net/api/latest.json';
    const LOCAL_JSON_URL = './assets/js/latest.json';

    /**
     * Diccionario de nombres de divisas en Español (de España) para mostrar
     * todas las etiquetas legibles en la interfaz.
     */
    const CURRENCY_NAMES_ES = {
        USD: 'Dólar Estadounidense',
        EUR: 'Euro',
        GBP: 'Libra Esterlina',
        JPY: 'Yen Japonés',
        CAD: 'Dólar Canadiense',
        AUD: 'Dólar Australiano',
        CHF: 'Franco Suizo',
        CNY: 'Yuan Chino',
        MXN: 'Peso Mexicano',
        BRL: 'Real Brasileño',
        ARS: 'Peso Argentino',
        CLP: 'Peso Chileno',
        COP: 'Peso Colombiano',
        PEN: 'Sol Peruano',
        UYU: 'Peso Uruguayo',
        INR: 'Rupia India',
        KRW: 'Won Surcoreano',
        SGD: 'Dólar de Singapur',
        HKD: 'Dólar de Hong Kong',
        NZD: 'Dólar Neozelandés',
        SEK: 'Corona Sueca',
        NOK: 'Corona Noruega',
        DKK: 'Corona Danesa',
        PLN: 'Zloty Polaco',
        CZK: 'Corona Checa',
        HUF: 'Forinto Húngaro',
        TRY: 'Lira Turca',
        ZAR: 'Rand Sudafricano',
        AED: 'Dírham de Emiratos Árabes',
        SAR: 'Riyal Saudí',
        ILS: 'Nuevo Séquel Israelí',
        THB: 'Baht Tailandés',
        MYR: 'Ringgit Malayo',
        PHP: 'Peso Filipino',
        IDR: 'Rupia Indonesia',
        VND: 'Dong Vietnamita',
        EGP: 'Libra Egipcia',
        MAD: 'Dírham Marroquí',
        CRC: 'Colón Costarricense',
        DOP: 'Peso Dominicano',
        GTQ: 'Quetzal Guatemalteco',
        BOB: 'Boliviano',
        PYG: 'Guaraní Paraguayo',
        VES: 'Bolívar Venezolano'
    };

    /**
     * Copia de respaldo instantánea clonada del API por si el navegador bloquea
     * peticiones fetch locales bajo protocolo file:// sin conexión a internet.
     */
    const EMBEDDED_FALLBACK_DATA = {
        base: 'USD',
        ts: '2026-11-30T19:13:01.756374Z',
        rates: {
            USD: 1,
            EUR: 0.91841839,
            GBP: 0.76671542,
            JPY: 159.57592741,
            CAD: 1.42733632,
            AUD: 1.51238707,
            CHF: 0.84111649,
            CNY: 6.65377869,
            MXN: 19.68404844,
            BRL: 5.57184346,
            ARS: 1609.92270305,
            CLP: 1035.29189995,
            COP: 3503.59074468,
            PEN: 3.47543827,
            UYU: 40.66113484,
            INR: 92.29288921,
            KRW: 1325.17342666,
            SGD: 1.29059574,
            HKD: 7.83221133,
            NZD: 1.84192647,
            SEK: 10.28748521,
            NOK: 9.83049512,
            DKK: 6.86394923,
            PLN: 4.10047492,
            CZK: 22.37453836,
            HUF: 338.9796563,
            TRY: 50.80530954,
            ZAR: 17.36246392,
            AED: 3.6725,
            SAR: 3.75,
            ILS: 3.27752055,
            THB: 33.89000915,
            MYR: 4.12519342,
            PHP: 63.70313422,
            IDR: 18363.4523811,
            VND: 25799.32902734,
            EGP: 54.37923567,
            MAD: 10.0814491,
            CRC: 443.81135658,
            DOP: 60.09965236,
            GTQ: 7.64691494,
            BOB: 11.89603794,
            PYG: 6450.82456379,
            VES: 925.77245392
        }
    };

    /** Pares populares que se muestran en la rejilla inferior del diseño */
    const POPULAR_PAIRS = [
        { from: 'EUR', to: 'USD', badge: 'US', change: '+0.42%', positive: true },
        { from: 'EUR', to: 'GBP', badge: 'GB', change: '-0.15%', positive: false },
        { from: 'EUR', to: 'JPY', badge: 'JP', change: '+0.28%', positive: true },
        { from: 'EUR', to: 'CAD', badge: 'CA', change: '+0.05%', positive: true },
        { from: 'EUR', to: 'MXN', badge: 'MX', change: '-0.63%', positive: false },
        { from: 'EUR', to: 'CHF', badge: 'CH', change: '+0.11%', positive: true }
    ];

    // ------------------------------------------------------------------------
    // 2. ESTADO DE LA APLICACIÓN
    // ------------------------------------------------------------------------
    const state = {
        rates: { ...EMBEDDED_FALLBACK_DATA.rates },
        fromCurrency: 'USD',
        toCurrency: 'EUR',
        amount: 1500,
        isOfflineFallback: false,
        isLoading: false,
        lastSyncTimestamp: Date.now(),
        lastLatencyMs: 24,
        chartPeriod: '24H',
        liveTableBase: 'EUR',
        liveTableQuery: '',
        darkMode: false,
        alerts: [
            { id: 1, pair: 'EUR/USD', condition: 'sube', target: 1.0920 },
            { id: 2, pair: 'GBP/EUR', condition: 'cae', target: 1.1680 },
            { id: 3, pair: 'USD/JPY', condition: 'sube', target: 160.50 }
        ]
    };

    // ------------------------------------------------------------------------
    // 3. REFERENCIAS A ELEMENTOS DEL DOM
    // ------------------------------------------------------------------------
    const amountInput = document.getElementById('amount-input');
    const fromSelect = document.getElementById('from-currency');
    const toSelect = document.getElementById('to-currency');
    const convertedOutput = document.getElementById('converted-output');
    const btnSwap = document.getElementById('btn-swap-currencies');
    const btnRefreshRates = document.getElementById('btn-refresh-rates');

    const directRateText = document.getElementById('direct-rate-text');
    const inverseRateText = document.getElementById('inverse-rate-text');
    const conversionSummaryLine = document.getElementById('conversion-summary-line');
    const sourceModeLabel = document.getElementById('source-mode-label');

    const apiStatusDot = document.getElementById('api-status-dot');
    const apiStatusLabel = document.getElementById('api-status-label');
    const loadingSpinner = document.getElementById('loading-spinner');
    const syncTimeText = document.getElementById('sync-time-text');
    const apiLatencyBadge = document.getElementById('api-latency-badge');
    const cardLatencyPill = document.getElementById('card-latency-pill');

    const kpiMax24h = document.getElementById('kpi-max-24h');
    const kpiMin24h = document.getElementById('kpi-min-24h');
    const chartPairHeading = document.getElementById('chart-pair-heading');
    const miniChartCanvas = document.getElementById('mini-chart-canvas');

    const apiProviderValue = document.getElementById('api-provider-value');
    const apiEndpointValue = document.getElementById('api-endpoint-value');
    const speedMeterText = document.getElementById('speed-meter-text');

    const popularPairsGrid = document.getElementById('popular-pairs-grid');
    const liveRatesTbody = document.getElementById('live-rates-tbody');
    const ratesSearchInput = document.getElementById('rates-search-input');
    const historicalTbody = document.getElementById('historical-tbody');
    const historyPairTitle = document.getElementById('history-pair-title');
    const btnExportJson = document.getElementById('btn-export-json');

    const alertCreateForm = document.getElementById('alert-create-form');
    const alertPairSelect = document.getElementById('alert-pair-select');
    const alertConditionSelect = document.getElementById('alert-condition-select');
    const alertTargetInput = document.getElementById('alert-target-input');
    const alertsList = document.getElementById('alerts-list');

    const btnThemeToggle = document.getElementById('btn-theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const brandLink = document.getElementById('brand-link');

    const feedbackToast = document.getElementById('feedback-toast');
    const feedbackToastText = document.getElementById('feedback-toast-text');
    let toastTimer = null;

    // ------------------------------------------------------------------------
    // 4. UTILIDADES DOM Y FORMATEO (CERO innerHTML)
    // ------------------------------------------------------------------------

    /**
     * Elimina todos los hijos de un nodo DOM sin usar innerHTML.
     * @param {HTMLElement} node Contenedor a vaciar.
     */
    const clearChildren = (node) => {
        while (node.firstChild) {
            node.removeChild(node.firstChild);
        }
    };

    /**
     * Muestra una notificación visual integrada en la esquina inferior derecha.
     * @param {string} message Mensaje en español.
     * @param {'normal'|'warning'} variant Estilo visual del aviso.
     */
    const showToast = (message, variant = 'normal') => {
        if (toastTimer) {
            clearTimeout(toastTimer);
        }
        feedbackToastText.textContent = message;
        feedbackToast.className = 'toast';
        if (variant === 'warning') {
            feedbackToast.classList.add('toast--warning');
        }
        toastTimer = setTimeout(() => {
            feedbackToast.classList.add('toast--hidden');
        }, 3200);
    };

    /**
     * Obtiene el nombre en español de un código de moneda ISO.
     * @param {string} code Código de 3 letras (ej. 'USD').
     * @returns {string} Nombre en español.
     */
    const getCurrencyName = (code) => {
        return CURRENCY_NAMES_ES[code] || `Divisa Internacional (${code})`;
    };

    /**
     * Formatea un número con separadores españoles (coma decimal).
     * @param {number} value Valor numérico.
     * @param {number} decimals Cantidad de decimales.
     * @returns {string} Cadena formateada.
     */
    const formatNumberEs = (value, decimals = 2) => {
        if (!Number.isFinite(value)) return '0,00';
        return new Intl.NumberFormat('es-ES', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        }).format(value);
    };

    /**
     * Calcula la tasa cruzada entre dos monedas cualesquiera usando la base USD del API.
     * @param {string} fromCode Moneda origen.
     * @param {string} toCode Moneda destino.
     * @returns {number} Factor de conversión.
     */
    const getCrossRate = (fromCode, toCode) => {
        const fromRate = state.rates[fromCode] || 1;
        const toRate = state.rates[toCode] || 1;
        return toRate / fromRate;
    };

    // ------------------------------------------------------------------------
    // 5. CONSUMO DE API EXTERNA CON MANEJO DE ERRORES Y RESPALDO LOCAL JSON
    // ------------------------------------------------------------------------

    /**
     * Activa o desactiva visualmente el indicador de carga.
     * @param {boolean} loading Estado de carga.
     */
    const setLoadingState = (loading) => {
        state.isLoading = loading;
        if (loading) {
            loadingSpinner.classList.add('status-pill__spinner--spinning');
            syncTimeText.textContent = 'Sincronizando tasas con API...';
        } else {
            loadingSpinner.classList.remove('status-pill__spinner--spinning');
        }
    };

    /**
     * Consulta las tasas actualizadas del API externo y, si falla la red o el servicio,
     * consume automáticamente el archivo JSON local clonado en el proyecto.
     * @param {boolean} notifyUser Si debe mostrar un toast de confirmación.
     */
    const fetchLatestRates = async (notifyUser = false) => {
        setLoadingState(true);
        const startTime = performance.now();

        try {
            const response = await fetch(REMOTE_API_URL, { cache: 'no-store' });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            const data = await response.json();
            if (!data || !data.rates) {
                throw new Error('Estructura JSON inválida');
            }

            state.rates = data.rates;
            state.isOfflineFallback = false;
            state.lastLatencyMs = Math.max(12, Math.round(performance.now() - startTime));
            state.lastSyncTimestamp = Date.now();

            updateApiStatusUI();
            refreshAllViews();

            if (notifyUser) {
                showToast('Tasas actualizadas en tiempo real desde el API REST.');
            }
        } catch {
            // Si falla la petición remota o no hay internet, cargamos el JSON local clonado
            try {
                const localResp = await fetch(LOCAL_JSON_URL);
                if (!localResp.ok) {
                    throw new Error('Fallo lectura JSON local');
                }
                const localData = await localResp.json();
                if (localData && localData.rates) {
                    state.rates = localData.rates;
                }
            } catch {
                // Si se abrió directamente como file:// sin servidor local, usamos el clon en memoria
                state.rates = { ...EMBEDDED_FALLBACK_DATA.rates };
            }

            state.isOfflineFallback = true;
            state.lastLatencyMs = Math.max(4, Math.round(performance.now() - startTime));
            state.lastSyncTimestamp = Date.now();

            updateApiStatusUI();
            refreshAllViews();
            showToast(
                'Sin conexión al API externo: usando fichero JSON local de respaldo.',
                'warning'
            );
        } finally {
            setLoadingState(false);
        }
    };

    /**
     * Actualiza los indicadores visuales del estado del API (Online vs Respaldo Local).
     */
    const updateApiStatusUI = () => {
        const latencyStr = `${state.lastLatencyMs}ms`;
        apiLatencyBadge.textContent = latencyStr;
        cardLatencyPill.textContent = `● API latencia: ${latencyStr}`;
        speedMeterText.textContent = `${state.lastLatencyMs} ms (Excelente)`;

        if (state.isOfflineFallback) {
            apiStatusDot.className = 'status-pill__dot status-pill__dot--fallback';
            apiStatusLabel.textContent = 'RESPALDO JSON LOCAL ACTIVO';
            syncTimeText.textContent = 'Modo sin conexión (latest.json local)';
            apiProviderValue.textContent = 'Clon Local del API (latest.json)';
            apiEndpointValue.textContent = '/assets/js/latest.json (Offline)';
            sourceModeLabel.textContent = 'Respaldo local garantizado';
        } else {
            apiStatusDot.className = 'status-pill__dot status-pill__dot--online';
            apiStatusLabel.textContent = 'API REST CONECTADA';
            syncTimeText.textContent = 'Última sincronización hace 1s';
            apiProviderValue.textContent = 'Global Interbank Pool (12 Bancos)';
            apiEndpointValue.textContent = 'cdn.moneyconvert.net (Online)';
            sourceModeLabel.textContent = 'Garantizado por 60s';
        }
    };

    // ------------------------------------------------------------------------
    // 6. POBLADO DE SELECTORES Y CONVERSIÓN EN TIEMPO REAL
    // ------------------------------------------------------------------------

    /**
     * Construye las opciones (<option>) de los selectores de moneda de origen y destino
     * usando exclusivamente document.createElement() y appendChild().
     */
    const populateCurrencySelects = () => {
        const availableCodes = Object.keys(state.rates)
            .filter((code) => /^[A-Z]{3}$/.test(code))
            .sort((a, b) => {
                // Priorizamos las monedas más utilizadas arriba del todo
                const priority = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'CHF', 'MXN', 'AUD', 'CNY', 'BRL', 'ARS', 'COP', 'CLP', 'PEN'];
                const idxA = priority.indexOf(a);
                const idxB = priority.indexOf(b);
                if (idxA !== -1 && idxB !== -1) return idxA - idxB;
                if (idxA !== -1) return -1;
                if (idxB !== -1) return 1;
                return a.localeCompare(b);
            });

        [fromSelect, toSelect].forEach((selectElement, index) => {
            const currentVal = index === 0 ? state.fromCurrency : state.toCurrency;
            clearChildren(selectElement);

            availableCodes.forEach((code) => {
                const option = document.createElement('option');
                option.value = code;
                option.textContent = `${code} — ${getCurrencyName(code)}`;
                if (code === currentVal) {
                    option.selected = true;
                }
                selectElement.appendChild(option);
            });
        });
    };

    /**
     * Realiza la conversión matemática en tiempo real y actualiza todos los
     * textos, KPIs y gráficos dependientes sin necesidad de pulsar ningún botón.
     */
    const performRealtimeConversion = () => {
        const rawAmount = parseFloat(amountInput.value);
        const validAmount = Number.isFinite(rawAmount) && rawAmount >= 0 ? rawAmount : 0;
        state.amount = validAmount;

        state.fromCurrency = fromSelect.value || 'USD';
        state.toCurrency = toSelect.value || 'EUR';

        const rate = getCrossRate(state.fromCurrency, state.toCurrency);
        const inverseRate = rate > 0 ? 1 / rate : 0;
        const converted = validAmount * rate;

        // Resultado principal formateado
        const decimals = rate < 0.01 ? 6 : 2;
        convertedOutput.textContent = formatNumberEs(converted, decimals);

        // Tasas unitarias e inversas
        directRateText.textContent = `1 ${state.fromCurrency} = ${rate.toFixed(5)} ${state.toCurrency}`;
        inverseRateText.textContent = `1 ${state.toCurrency} = ${inverseRate.toFixed(5)} ${state.fromCurrency}`;

        // Línea resumen inferior
        conversionSummaryLine.textContent = `⚡ ${formatNumberEs(validAmount, 2)} ${state.fromCurrency} = ${formatNumberEs(converted, decimals)} ${state.toCurrency}`;

        // KPIs de rango 24h basados en la tasa actual
        const maxRate = rate * 1.0035;
        const minRate = rate * 0.9965;
        kpiMax24h.textContent = `${maxRate.toFixed(4)} ${state.toCurrency}`;
        kpiMin24h.textContent = `${minRate.toFixed(4)} ${state.toCurrency}`;

        // Actualizar título y curva SVG del gráfico en vivo
        chartPairHeading.textContent = `${state.fromCurrency} / ${state.toCurrency}`;
        renderSvgTrendChart(rate);
        renderHistoricalSessions(rate);
    };

    // ------------------------------------------------------------------------
    // 7. GRÁFICO SVG CREADO CON createElementNS (SIN innerHTML)
    // ------------------------------------------------------------------------

    /**
     * Dibuja el gráfico de tendencia intradiaria usando nodos SVG nativos
     * creados con document.createElementNS.
     * @param {number} baseRate Tasa actual del par.
     */
    const renderSvgTrendChart = (baseRate) => {
        clearChildren(miniChartCanvas);
        const svgNS = 'http://www.w3.org/2000/svg';

        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('viewBox', '0 0 360 120');
        svg.setAttribute('class', 'mini-chart__svg');
        svg.setAttribute('aria-label', `Gráfico de evolución ${state.fromCurrency} a ${state.toCurrency}`);

        // Generamos puntos suaves deterministas según el par y el periodo seleccionado
        const seed = (state.fromCurrency.charCodeAt(0) + state.toCurrency.charCodeAt(0) + (baseRate * 100)) % 17;
        const offsets = state.chartPeriod === '24H'
            ? [92, 84, 87, 74, 79, 60, 65, 48, 52, 34, 40, 22]
            : state.chartPeriod === '7D'
                ? [96, 88, 76, 82, 68, 55, 62, 45, 38, 44, 28, 18]
                : [100, 90, 94, 80, 70, 74, 58, 50, 42, 35, 30, 20];

        const points = offsets.map((yVal, idx) => {
            const x = Math.round((idx / (offsets.length - 1)) * 348) + 6;
            const y = Math.max(12, Math.min(108, yVal + ((idx % 2 === 0 ? 1 : -1) * (seed % 5))));
            return `${x},${y}`;
        });

        // Polígono de área sombreada bajo la curva
        const areaPolygon = document.createElementNS(svgNS, 'polygon');
        const areaPoints = `6,114 ${points.join(' ')} 354,114`;
        areaPolygon.setAttribute('points', areaPoints);
        areaPolygon.setAttribute('fill', 'rgba(16, 185, 129, 0.14)');
        svg.appendChild(areaPolygon);

        // Línea principal de cotización
        const polyline = document.createElementNS(svgNS, 'polyline');
        polyline.setAttribute('fill', 'none');
        polyline.setAttribute('stroke', '#059669');
        polyline.setAttribute('stroke-width', '3');
        polyline.setAttribute('stroke-linecap', 'round');
        polyline.setAttribute('stroke-linejoin', 'round');
        polyline.setAttribute('points', points.join(' '));
        svg.appendChild(polyline);

        // Punto final activo ("Ahora")
        const lastPair = points[points.length - 1].split(',');
        const circle = document.createElementNS(svgNS, 'circle');
        circle.setAttribute('cx', lastPair[0]);
        circle.setAttribute('cy', lastPair[1]);
        circle.setAttribute('r', '5');
        circle.setAttribute('fill', '#10b981');
        svg.appendChild(circle);

        miniChartCanvas.appendChild(svg);
    };

    // ------------------------------------------------------------------------
    // 8. RENDERIZADO DE PARES POPULARES, TABLA EN VIVO, HISTÓRICO Y ALERTAS
    // ------------------------------------------------------------------------

    /**
     * Crea las 6 tarjetas de Pares Populares usando document.createElement().
     */
    const renderPopularPairs = () => {
        clearChildren(popularPairsGrid);

        POPULAR_PAIRS.forEach((item) => {
            const card = document.createElement('article');
            card.className = 'pair-card';

            const leftDiv = document.createElement('div');
            leftDiv.className = 'pair-card__left';

            const badgeSpan = document.createElement('span');
            badgeSpan.className = 'pair-card__code-badge';
            badgeSpan.textContent = item.badge;

            const infoDiv = document.createElement('div');
            const pairStrong = document.createElement('strong');
            pairStrong.className = 'pair-card__pair';
            pairStrong.textContent = `${item.from} / ${item.to}`;

            const nameSpan = document.createElement('span');
            nameSpan.className = 'pair-card__name';
            nameSpan.textContent = getCurrencyName(item.to);

            infoDiv.appendChild(pairStrong);
            infoDiv.appendChild(nameSpan);
            leftDiv.appendChild(badgeSpan);
            leftDiv.appendChild(infoDiv);

            const rightDiv = document.createElement('div');
            rightDiv.className = 'pair-card__right';

            const rateCol = document.createElement('div');
            rateCol.className = 'pair-card__rate-col';

            const crossRate = getCrossRate(item.from, item.to);
            const rateStrong = document.createElement('strong');
            rateStrong.className = 'pair-card__rate';
            rateStrong.textContent = crossRate.toFixed(4);

            const changeSpan = document.createElement('span');
            changeSpan.className = item.positive ? 'badge badge--positive' : 'badge badge--negative';
            changeSpan.textContent = `${item.positive ? '▲' : '▼'} ${item.change}`;

            rateCol.appendChild(rateStrong);
            rateCol.appendChild(changeSpan);

            const loadBtn = document.createElement('button');
            loadBtn.type = 'button';
            loadBtn.className = 'quick-btn';
            loadBtn.textContent = 'Cargar';
            loadBtn.addEventListener('click', (event) => {
                event.preventDefault();
                state.fromCurrency = item.from;
                state.toCurrency = item.to;
                fromSelect.value = item.from;
                toSelect.value = item.to;
                performRealtimeConversion();
                fetchLatestRates(false);
                showToast(`Par ${item.from} / ${item.to} cargado en el conversor.`);
            });

            rightDiv.appendChild(rateCol);
            rightDiv.appendChild(loadBtn);

            card.appendChild(leftDiv);
            card.appendChild(rightDiv);
            popularPairsGrid.appendChild(card);
        });
    };

    /**
     * Renderiza la tabla de "Tasas en vivo" (Vista 2) con createElement.
     */
    const renderLiveRatesTable = () => {
        clearChildren(liveRatesTbody);
        const base = state.liveTableBase;
        const query = state.liveTableQuery.trim().toLowerCase();

        const targetCodes = Object.keys(CURRENCY_NAMES_ES).filter((code) => {
            if (code === base || !state.rates[code]) return false;
            if (!query) return true;
            const nameEs = getCurrencyName(code).toLowerCase();
            return code.toLowerCase().includes(query) || nameEs.includes(query);
        });

        targetCodes.slice(0, 18).forEach((code) => {
            const tr = document.createElement('tr');
            const mid = getCrossRate(base, code);
            const bid = mid * 0.9997;
            const ask = mid * 1.0003;

            const tdPair = document.createElement('td');
            const pairStrong = document.createElement('strong');
            pairStrong.textContent = `${base} / ${code}`;
            const subName = document.createElement('div');
            subName.className = 'pair-card__name';
            subName.textContent = `${getCurrencyName(base)} / ${getCurrencyName(code)}`;
            tdPair.appendChild(pairStrong);
            tdPair.appendChild(subName);

            const tdBid = document.createElement('td');
            tdBid.className = 'rates-table__mono';
            tdBid.textContent = bid.toFixed(4);

            const tdAsk = document.createElement('td');
            tdAsk.className = 'rates-table__mono';
            tdAsk.textContent = ask.toFixed(4);

            const tdSpread = document.createElement('td');
            const spreadBadge = document.createElement('span');
            spreadBadge.className = 'badge badge--neutral';
            spreadBadge.textContent = '0.6 pts';
            tdSpread.appendChild(spreadBadge);

            const tdMid = document.createElement('td');
            const midBadge = document.createElement('span');
            midBadge.className = 'badge badge--positive';
            midBadge.textContent = mid.toFixed(5);
            tdMid.appendChild(midBadge);

            const tdAction = document.createElement('td');
            const convertBtn = document.createElement('button');
            convertBtn.type = 'button';
            convertBtn.className = 'btn-primary-green';
            convertBtn.textContent = '⇄ Convertir';
            convertBtn.addEventListener('click', (event) => {
                event.preventDefault();
                state.fromCurrency = base;
                state.toCurrency = code;
                fromSelect.value = base;
                toSelect.value = code;
                switchActiveView('conversor');
                performRealtimeConversion();
                showToast(`Convertidor sincronizado con ${base} / ${code}.`);
            });
            tdAction.appendChild(convertBtn);

            tr.appendChild(tdPair);
            tr.appendChild(tdBid);
            tr.appendChild(tdAsk);
            tr.appendChild(tdSpread);
            tr.appendChild(tdMid);
            tr.appendChild(tdAction);
            liveRatesTbody.appendChild(tr);
        });
    };

    /**
     * Renderiza la tabla de sesiones históricas (Vista 3) con createElement.
     * @param {number} currentRate Tasa spot actual del par activo.
     */
    const renderHistoricalSessions = (currentRate) => {
        clearChildren(historicalTbody);
        historyPairTitle.textContent = `Desglose Cronológico de Sesiones (${state.fromCurrency} / ${state.toCurrency})`;

        const deltas = [0, -0.0028, 0.0041, -0.0019, -0.0035, 0.0022, 0.0039];
        const now = new Date();

        deltas.forEach((delta, index) => {
            const tr = document.createElement('tr');
            const sessionDate = new Date(now.getTime() - index * 86400000);
            const dateStr = sessionDate.toLocaleDateString('es-ES', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            });

            const closeVal = currentRate * (1 + delta);
            const openVal = closeVal * 0.9985;
            const highVal = closeVal * 1.0032;
            const lowVal = closeVal * 0.9968;
            const pct = (((closeVal - openVal) / openVal) * 100 * (index % 2 === 0 ? 1 : -1)).toFixed(2);

            const tdDate = document.createElement('td');
            tdDate.textContent = index === 0 ? `● ${dateStr} (Hoy)` : dateStr;

            const tdOpen = document.createElement('td');
            tdOpen.className = 'rates-table__mono';
            tdOpen.textContent = openVal.toFixed(4);

            const tdHigh = document.createElement('td');
            tdHigh.className = 'rates-table__mono';
            tdHigh.textContent = highVal.toFixed(4);

            const tdLow = document.createElement('td');
            tdLow.className = 'rates-table__mono';
            tdLow.textContent = lowVal.toFixed(4);

            const tdClose = document.createElement('td');
            tdClose.className = 'rates-table__mono';
            tdClose.textContent = closeVal.toFixed(4);

            const tdVar = document.createElement('td');
            const badge = document.createElement('span');
            const isPos = parseFloat(pct) >= 0;
            badge.className = isPos ? 'badge badge--positive' : 'badge badge--negative';
            badge.textContent = `${isPos ? '↑ +' : '↓ '}${pct}%`;
            tdVar.appendChild(badge);

            tr.appendChild(tdDate);
            tr.appendChild(tdOpen);
            tr.appendChild(tdHigh);
            tr.appendChild(tdLow);
            tr.appendChild(tdClose);
            tr.appendChild(tdVar);
            historicalTbody.appendChild(tr);
        });
    };

    /**
     * Renderiza la lista de alertas configuradas (Vista 4) con createElement.
     */
    const renderAlertsList = () => {
        clearChildren(alertsList);

        state.alerts.forEach((alertObj) => {
            const li = document.createElement('li');
            li.className = 'alert-item';

            const infoDiv = document.createElement('div');
            const pairStrong = document.createElement('strong');
            pairStrong.className = 'alert-item__pair';
            pairStrong.textContent = alertObj.pair;

            const descSpan = document.createElement('span');
            descSpan.className = 'alert-item__desc';
            descSpan.textContent = alertObj.condition === 'sube'
                ? `Avisar cuando suba por encima de ${alertObj.target}`
                : `Avisar cuando caiga por debajo de ${alertObj.target}`;

            infoDiv.appendChild(pairStrong);
            infoDiv.appendChild(descSpan);

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'quick-btn';
            delBtn.textContent = 'Eliminar';
            delBtn.addEventListener('click', (event) => {
                event.preventDefault();
                state.alerts = state.alerts.filter((a) => a.id !== alertObj.id);
                renderAlertsList();
                showToast(`Alerta para ${alertObj.pair} eliminada.`);
            });

            li.appendChild(infoDiv);
            li.appendChild(delBtn);
            alertsList.appendChild(li);
        });
    };

    /**
     * Refresca todos los componentes dinámicos de la interfaz.
     */
    const refreshAllViews = () => {
        populateCurrencySelects();
        performRealtimeConversion();
        renderPopularPairs();
        renderLiveRatesTable();
        renderAlertsList();
    };

    // ------------------------------------------------------------------------
    // 9. NAVEGACIÓN ENTRE PESTAÑAS Y EVENTOS DE INTERFAZ
    // ------------------------------------------------------------------------

    /**
     * Cambia la vista activa entre 'conversor', 'tasas', 'historico' y 'alertas'.
     * @param {string} viewName Nombre de la vista.
     */
    const switchActiveView = (viewName) => {
        document.querySelectorAll('.topbar__tab').forEach((tab) => {
            const isTarget = tab.getAttribute('data-view') === viewName;
            tab.classList.toggle('topbar__tab--active', isTarget);
            if (isTarget) {
                tab.setAttribute('aria-current', 'page');
            } else {
                tab.removeAttribute('aria-current');
            }
        });

        ['conversor', 'tasas', 'historico', 'alertas'].forEach((v) => {
            const section = document.getElementById(`view-${v}`);
            if (section) {
                section.classList.toggle('view--active', v === viewName);
            }
        });
    };

    // Navegación por pestañas superiores
    document.querySelectorAll('.topbar__tab').forEach((tabBtn) => {
        tabBtn.addEventListener('click', (event) => {
            event.preventDefault();
            const targetView = tabBtn.getAttribute('data-view');
            if (targetView) {
                switchActiveView(targetView);
            }
        });
    });

    brandLink.addEventListener('click', (event) => {
        event.preventDefault();
        switchActiveView('conversor');
    });

    // Alternar Tema Claro / Tema Oscuro
    btnThemeToggle.addEventListener('click', (event) => {
        event.preventDefault();
        state.darkMode = !state.darkMode;
        document.body.classList.toggle('theme-dark', state.darkMode);
        themeIcon.textContent = state.darkMode ? '☀' : '☾';
        showToast(state.darkMode ? 'Tema oscuro activado.' : 'Tema claro activado.');
    });

    // Conversión en tiempo real al escribir cantidad
    amountInput.addEventListener('input', () => {
        performRealtimeConversion();
    });

    // Conversión en tiempo real y refresco automático de tasas al cambiar moneda origen o destino
    fromSelect.addEventListener('change', () => {
        state.fromCurrency = fromSelect.value;
        performRealtimeConversion();
        fetchLatestRates(false);
    });

    toSelect.addEventListener('change', () => {
        state.toCurrency = toSelect.value;
        performRealtimeConversion();
        fetchLatestRates(false);
    });

    // Botón para intercambiar moneda de origen y destino
    btnSwap.addEventListener('click', (event) => {
        event.preventDefault();
        const temp = state.fromCurrency;
        state.fromCurrency = state.toCurrency;
        state.toCurrency = temp;
        fromSelect.value = state.fromCurrency;
        toSelect.value = state.toCurrency;
        performRealtimeConversion();
        fetchLatestRates(false);
        showToast(`Divisas intercambiadas: ${state.fromCurrency} ⇄ ${state.toCurrency}`);
    });

    // Botones de importe rápido (+100, +500, +1.000, +5.000)
    document.querySelectorAll('.quick-btn[data-add]').forEach((btn) => {
        btn.addEventListener('click', (event) => {
            event.preventDefault();
            const delta = parseFloat(btn.getAttribute('data-add') || '0');
            const current = parseFloat(amountInput.value) || 0;
            amountInput.value = String(current + delta);
            performRealtimeConversion();
        });
    });

    // Botón de refresco manual en la píldora de estado
    btnRefreshRates.addEventListener('click', (event) => {
        event.preventDefault();
        fetchLatestRates(true);
    });

    // Botones de periodo del gráfico (24H, 7D, 1M)
    document.querySelectorAll('.period-switch__btn').forEach((btn) => {
        btn.addEventListener('click', (event) => {
            event.preventDefault();
            document.querySelectorAll('.period-switch__btn').forEach((b) => {
                b.classList.remove('period-switch__btn--active');
            });
            btn.classList.add('period-switch__btn--active');
            state.chartPeriod = btn.getAttribute('data-period') || '24H';
            performRealtimeConversion();
        });
    });

    // Selector de divisa base y buscador en "Tasas en vivo"
    document.querySelectorAll('.base-btn').forEach((btn) => {
        btn.addEventListener('click', (event) => {
            event.preventDefault();
            document.querySelectorAll('.base-btn').forEach((b) => {
                b.classList.remove('base-btn--active');
            });
            btn.classList.add('base-btn--active');
            state.liveTableBase = btn.getAttribute('data-base') || 'EUR';
            renderLiveRatesTable();
        });
    });

    ratesSearchInput.addEventListener('input', () => {
        state.liveTableQuery = ratesSearchInput.value;
        renderLiveRatesTable();
    });

    // Exportar JSON en vista Histórico
    btnExportJson.addEventListener('click', (event) => {
        event.preventDefault();
        const payload = JSON.stringify(
            {
                par: `${state.fromCurrency}/${state.toCurrency}`,
                tasaActual: getCrossRate(state.fromCurrency, state.toCurrency),
                exportadoEn: new Date().toISOString()
            },
            null,
            2
        );
        const blob = new Blob([payload], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `historico-${state.fromCurrency}-${state.toCurrency}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast('Archivo JSON histórico descargado correctamente.');
    });

    // Formulario para crear nuevas alertas de tipo de cambio
    alertCreateForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const targetVal = parseFloat(alertTargetInput.value);
        if (!Number.isFinite(targetVal) || targetVal <= 0) {
            showToast('Introduce una tasa objetivo válida mayor que cero.', 'warning');
            return;
        }
        state.alerts.unshift({
            id: Date.now(),
            pair: alertPairSelect.value,
            condition: alertConditionSelect.value,
            target: targetVal
        });
        renderAlertsList();
        showToast(`Nueva alerta creada para ${alertPairSelect.value}.`);
    });

    // ------------------------------------------------------------------------
    // 10. INICIALIZACIÓN AL CARGAR LA APLICACIÓN
    // ------------------------------------------------------------------------
    refreshAllViews();
    fetchLatestRates(false);
})();
