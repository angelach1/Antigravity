/**
 * ============================================================================
 * LÓGICA PRINCIPAL DEL GENERADOR DE CONTRASEÑAS SEGURAS (Vanilla JS)
 * ============================================================================
 * Cumple estrictamente las especificaciones de AGENTS.md:
 * - Longitud configurable de 6 a 128 caracteres.
 * - Selección de minúsculas (a-z), mayúsculas (A-Z), números (0-9) y símbolos (!@#$%^&*()_+).
 * - Botón Copiar al portapapeles, Botón Borrar, Botón Mostrar/Ocultar.
 * - Indicador visual de fortaleza (Baja, Media, Alta).
 * - Generación de múltiples contraseñas adicionales en el historial.
 * - PROHIBIDO usar innerHTML, alert, confirm o prompt.
 * - Toda manipulación del DOM se realiza con document.createElement() y appendChild().
 * - Todos los eventos previenen su comportamiento por defecto con event.preventDefault().
 */

(() => {
    'use strict';

    // ------------------------------------------------------------------------
    // 1. DICCIONARIOS DE CARACTERES PERMITIDOS SEGÚN AGENTS.md
    // ------------------------------------------------------------------------
    const CHAR_SETS = {
        lowercase: 'abcdefghijklmnopqrstuvwxyz',
        uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        numbers: '0123456789',
        symbols: '!@#$%^&*()_+'
    };

    const MIN_LENGTH = 6;
    const MAX_LENGTH = 128;

    // ------------------------------------------------------------------------
    // 2. ESTADO INTERNO DE LA APLICACIÓN
    // ------------------------------------------------------------------------
    const state = {
        currentPassword: '',
        isHidden: false,
        history: []
    };

    // ------------------------------------------------------------------------
    // 3. REFERENCIAS A ELEMENTOS DEL DOM
    // ------------------------------------------------------------------------
    const passwordOutput = document.getElementById('password-output');
    const lengthBadge = document.getElementById('length-badge');
    const btnToggleVisibility = document.getElementById('btn-toggle-visibility');
    const toggleVisibilityText = document.getElementById('toggle-visibility-text');
    const btnCopy = document.getElementById('btn-copy');
    const copyBtnText = document.getElementById('copy-btn-text');
    const btnClear = document.getElementById('btn-clear');

    const feedbackBanner = document.getElementById('feedback-banner');
    const feedbackText = document.getElementById('feedback-text');

    const strengthText = document.getElementById('strength-text');
    const strengthBar = document.getElementById('strength-bar');
    const strengthProgressbar = document.getElementById('strength-progressbar');
    const strengthDetail = document.getElementById('strength-detail');

    const generatorForm = document.getElementById('generator-form');
    const lengthRange = document.getElementById('length-range');
    const lengthNumber = document.getElementById('length-number');

    const chkLowercase = document.getElementById('chk-lowercase');
    const chkUppercase = document.getElementById('chk-uppercase');
    const chkNumbers = document.getElementById('chk-numbers');
    const chkSymbols = document.getElementById('chk-symbols');

    const btnGenerateBatch = document.getElementById('btn-generate-batch');
    const btnClearHistory = document.getElementById('btn-clear-history');
    const historyList = document.getElementById('history-list');

    let feedbackTimeoutId = null;

    // ------------------------------------------------------------------------
    // 4. GENERACIÓN CRIPTOGRÁFICA ALEATORIA SEGURA
    // ------------------------------------------------------------------------

    /**
     * Obtiene un número entero aleatorio criptográficamente seguro entre 0 y max - 1.
     * @param {number} max Límite superior exclusivo.
     * @returns {number} Índice aleatorio seguro.
     */
    const getSecureRandomInt = (max) => {
        if (window.crypto && window.crypto.getRandomValues) {
            const array = new Uint32Array(1);
            window.crypto.getRandomValues(array);
            return array[0] % max;
        }
        return Math.floor(Math.random() * max);
    };

    /**
     * Mezcla un array de caracteres usando el algoritmo Fisher-Yates con entropía segura.
     * @param {string[]} chars Array de caracteres a desordenar.
     * @returns {string[]} Array mezclado.
     */
    const shuffleCharacters = (chars) => {
        const copy = [...chars];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = getSecureRandomInt(i + 1);
            const temp = copy[i];
            copy[i] = copy[j];
            copy[j] = temp;
        }
        return copy;
    };

    /**
     * Valida y normaliza la longitud seleccionada dentro del rango [6, 128].
     * @param {number} rawValue Valor introducido por el usuario.
     * @returns {number} Longitud acotada entre 6 y 128.
     */
    const clampLength = (rawValue) => {
        const parsed = parseInt(rawValue, 10);
        if (Number.isNaN(parsed)) return 16;
        return Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, parsed));
    };

    /**
     * Construye una contraseña aleatoria garantizando que incluya al menos
     * un carácter de cada conjunto marcado por el usuario.
     * @returns {string|null} Contraseña generada o null si no hay tipos seleccionados.
     */
    const buildPassword = () => {
        const length = clampLength(lengthNumber.value);
        lengthNumber.value = String(length);
        lengthRange.value = String(length);

        const activePools = [];
        if (chkLowercase.checked) activePools.push(CHAR_SETS.lowercase);
        if (chkUppercase.checked) activePools.push(CHAR_SETS.uppercase);
        if (chkNumbers.checked) activePools.push(CHAR_SETS.numbers);
        if (chkSymbols.checked) activePools.push(CHAR_SETS.symbols);

        if (activePools.length === 0) {
            return null;
        }

        const combinedPool = activePools.join('');
        const passwordChars = [];

        // Garantizamos al menos 1 carácter de cada tipo seleccionado
        for (let i = 0; i < activePools.length && passwordChars.length < length; i++) {
            const pool = activePools[i];
            const randomChar = pool[getSecureRandomInt(pool.length)];
            passwordChars.push(randomChar);
        }

        // Completamos el resto de la longitud con el conjunto combinado
        while (passwordChars.length < length) {
            const randomChar = combinedPool[getSecureRandomInt(combinedPool.length)];
            passwordChars.push(randomChar);
        }

        return shuffleCharacters(passwordChars).join('');
    };

    // ------------------------------------------------------------------------
    // 5. CÁLCULO Y ACTUALIZACIÓN DEL INDICADOR DE FORTALEZA (Baja, Media, Alta)
    // ------------------------------------------------------------------------

    /**
     * Evalúa la fortaleza de una contraseña en 'baja', 'media' o 'alta'.
     * @param {string} password Contraseña a evaluar.
     * @returns {{level: 'empty'|'low'|'medium'|'high', label: string, percent: number, detail: string}}
     */
    const evaluateStrength = (password) => {
        if (!password || password.length === 0) {
            return {
                level: 'empty',
                label: 'Sin contraseña',
                percent: 0,
                detail: 'Genera una contraseña para analizar su nivel de seguridad.'
            };
        }

        let typesCount = 0;
        if (/[a-z]/.test(password)) typesCount++;
        if (/[A-Z]/.test(password)) typesCount++;
        if (/[0-9]/.test(password)) typesCount++;
        if (/[^a-zA-Z0-9]/.test(password)) typesCount++;

        const len = password.length;

        // Reglas de clasificación en Baja, Media o Alta
        if (len < 10 || typesCount === 1) {
            return {
                level: 'low',
                label: 'Baja',
                percent: 33,
                detail: 'Fortaleza baja: aumenta la longitud a 12+ caracteres y activa más tipos de símbolos.'
            };
        }

        if (len < 14 || typesCount < 3) {
            return {
                level: 'medium',
                label: 'Media',
                percent: 66,
                detail: 'Fortaleza media: adecuada para uso general; añade más longitud o símbolos para máxima seguridad.'
            };
        }

        return {
            level: 'high',
            label: 'Alta',
            percent: 100,
            detail: 'Fortaleza alta: excelente entropía y resistencia frente a ataques de fuerza bruta.'
        };
    };

    /**
     * Actualiza visualmente la barra y etiquetas de fortaleza en el DOM.
     * @param {string} password Contraseña actual.
     */
    const updateStrengthUI = (password) => {
        const result = evaluateStrength(password);

        strengthText.textContent = result.label;
        strengthText.className = 'strength__value';
        strengthBar.className = 'strength__fill';

        if (result.level === 'low') {
            strengthText.classList.add('strength__value--low');
            strengthBar.classList.add('strength__fill--low');
        } else if (result.level === 'medium') {
            strengthText.classList.add('strength__value--medium');
            strengthBar.classList.add('strength__fill--medium');
        } else if (result.level === 'high') {
            strengthText.classList.add('strength__value--high');
            strengthBar.classList.add('strength__fill--high');
        } else {
            strengthBar.classList.add('strength__fill--empty');
        }

        strengthProgressbar.setAttribute('aria-valuenow', String(result.percent));
        strengthDetail.textContent = result.detail;
    };

    // ------------------------------------------------------------------------
    // 6. FEEDBACK VISUAL INTEGRADO (Sin usar alert, confirm ni prompt)
    // ------------------------------------------------------------------------

    /**
     * Muestra un mensaje visual integrado en la interfaz.
     * @param {string} message Texto a mostrar al usuario.
     * @param {'info'|'success'|'warning'} type Tipo de aviso visual.
     */
    const showFeedback = (message, type = 'info') => {
        if (feedbackTimeoutId) {
            clearTimeout(feedbackTimeoutId);
        }

        feedbackText.textContent = message;
        feedbackBanner.className = 'feedback';

        if (type === 'success') {
            feedbackBanner.classList.add('feedback--success');
        } else if (type === 'warning') {
            feedbackBanner.classList.add('feedback--warning');
        }

        feedbackTimeoutId = setTimeout(() => {
            feedbackBanner.classList.add('feedback--hidden');
        }, 3500);
    };

    // ------------------------------------------------------------------------
    // 7. VISUALIZACIÓN, MOSTRAR/OCULTAR Y HISTORIAL (Sin usar innerHTML)
    // ------------------------------------------------------------------------

    /**
     * Actualiza el visor principal respetando si la contraseña está visible u oculta.
     */
    const updateDisplayInput = () => {
        const pwd = state.currentPassword;
        if (!pwd) {
            passwordOutput.value = '';
            lengthBadge.textContent = `${clampLength(lengthNumber.value)} caracteres`;
            return;
        }

        if (state.isHidden) {
            passwordOutput.value = '•'.repeat(pwd.length);
        } else {
            passwordOutput.value = pwd;
        }

        lengthBadge.textContent = `${pwd.length} caracteres`;
    };

    /**
     * Vacía un contenedor DOM eliminando sus nodos hijos sin usar innerHTML.
     * @param {HTMLElement} container Elemento padre a limpiar.
     */
    const clearContainerNodes = (container) => {
        while (container.firstChild) {
            container.removeChild(container.firstChild);
        }
    };

    /**
     * Renderiza la lista de historial usando exclusivamente document.createElement y appendChild.
     */
    const renderHistoryList = () => {
        clearContainerNodes(historyList);

        if (state.history.length === 0) {
            const emptyItem = document.createElement('li');
            emptyItem.className = 'history__empty';
            emptyItem.textContent = 'Aún no hay contraseñas en el historial. Pulsa «Generar nueva contraseña».';
            historyList.appendChild(emptyItem);
            return;
        }

        state.history.forEach((itemPassword) => {
            const li = document.createElement('li');
            li.className = 'history__item';

            const codeSpan = document.createElement('span');
            codeSpan.className = 'history__password';
            codeSpan.textContent = state.isHidden ? '•'.repeat(itemPassword.length) : itemPassword;

            const metaDiv = document.createElement('div');
            metaDiv.className = 'history__meta';

            const lengthTag = document.createElement('span');
            lengthTag.className = 'history__tag';
            lengthTag.textContent = `${itemPassword.length} caract.`;

            const copyItemBtn = document.createElement('button');
            copyItemBtn.type = 'button';
            copyItemBtn.className = 'btn btn--ghost';
            copyItemBtn.setAttribute('aria-label', 'Copiar esta contraseña del historial');

            const copyItemBtnText = document.createElement('span');
            copyItemBtnText.className = 'btn__text';
            copyItemBtnText.textContent = 'Copiar';
            copyItemBtn.appendChild(copyItemBtnText);

            copyItemBtn.addEventListener('click', (event) => {
                event.preventDefault();
                copyTextToClipboard(itemPassword, 'Contraseña del historial copiada al portapapeles.');
            });

            metaDiv.appendChild(lengthTag);
            metaDiv.appendChild(copyItemBtn);

            li.appendChild(codeSpan);
            li.appendChild(metaDiv);

            historyList.appendChild(li);
        });
    };

    /**
     * Añade una contraseña al principio del historial (máximo 15 entradas).
     * @param {string} password Contraseña recién creada.
     */
    const pushToHistory = (password) => {
        if (!password) return;
        state.history.unshift(password);
        if (state.history.length > 15) {
            state.history.pop();
        }
        renderHistoryList();
    };

    /**
     * Copia un texto al portapapeles y muestra feedback visual en la interfaz.
     * @param {string} textToCopy Texto a copiar.
     * @param {string} successMessage Mensaje de confirmación.
     */
    const copyTextToClipboard = async (textToCopy, successMessage) => {
        if (!textToCopy) {
            showFeedback('No hay ninguna contraseña generada para copiar.', 'warning');
            return;
        }

        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(textToCopy);
            } else {
                // Fallback seguro creando un textarea temporal con createElement
                const tempArea = document.createElement('textarea');
                tempArea.value = textToCopy;
                tempArea.setAttribute('readonly', '');
                tempArea.style.position = 'fixed';
                tempArea.style.opacity = '0';
                document.body.appendChild(tempArea);
                tempArea.select();
                document.execCommand('copy');
                document.body.removeChild(tempArea);
            }

            copyBtnText.textContent = '¡Copiada!';
            showFeedback(successMessage, 'success');
            setTimeout(() => {
                copyBtnText.textContent = 'Copiar';
            }, 1800);
        } catch {
            showFeedback('No se pudo acceder al portapapeles automáticamente.', 'warning');
        }
    };

    // ------------------------------------------------------------------------
    // 8. ACCIONES PRINCIPALES DE USUARIO
    // ------------------------------------------------------------------------

    /**
     * Genera una nueva contraseña, actualiza el visor, la fortaleza y el historial.
     * @param {boolean} announce Si debe mostrar notificación de feedback.
     */
    const handleGenerateSingle = (announce = true) => {
        const generated = buildPassword();
        if (!generated) {
            showFeedback(
                'Selecciona al menos un tipo de carácter (minúsculas, mayúsculas, números o símbolos).',
                'warning'
            );
            return;
        }

        state.currentPassword = generated;
        updateDisplayInput();
        updateStrengthUI(generated);
        pushToHistory(generated);

        if (announce) {
            showFeedback('Nueva contraseña segura generada.', 'success');
        }
    };

    /**
     * Genera un lote de 5 contraseñas adicionales de una sola vez.
     */
    const handleGenerateBatch = () => {
        let generatedCount = 0;
        for (let i = 0; i < 5; i++) {
            const pwd = buildPassword();
            if (!pwd) {
                showFeedback(
                    'Selecciona al menos un tipo de carácter para poder generar contraseñas.',
                    'warning'
                );
                return;
            }
            state.currentPassword = pwd;
            pushToHistory(pwd);
            generatedCount++;
        }

        updateDisplayInput();
        updateStrengthUI(state.currentPassword);
        showFeedback(`Se han generado ${generatedCount} contraseñas nuevas en la lista.`, 'success');
    };

    // ------------------------------------------------------------------------
    // 9. REGISTRO DE EVENTOS (Todos con event.preventDefault() donde corresponde)
    // ------------------------------------------------------------------------

    // Envío del formulario principal para generar contraseña
    generatorForm.addEventListener('submit', (event) => {
        event.preventDefault();
        handleGenerateSingle(true);
    });

    // Botón para generar 5 contraseñas más
    btnGenerateBatch.addEventListener('click', (event) => {
        event.preventDefault();
        handleGenerateBatch();
    });

    // Sincronización del slider de longitud con el input numérico
    lengthRange.addEventListener('input', () => {
        lengthNumber.value = lengthRange.value;
        handleGenerateSingle(false);
    });

    lengthNumber.addEventListener('change', () => {
        const validLength = clampLength(lengthNumber.value);
        lengthNumber.value = String(validLength);
        lengthRange.value = String(validLength);
        handleGenerateSingle(false);
    });

    // Evitar que el usuario deje los 4 checkboxes desmarcados
    const checkboxes = [chkLowercase, chkUppercase, chkNumbers, chkSymbols];
    checkboxes.forEach((checkbox) => {
        checkbox.addEventListener('change', () => {
            const anyChecked = checkboxes.some((chk) => chk.checked);
            if (!anyChecked) {
                checkbox.checked = true;
                showFeedback(
                    'Debe permanecer activo al menos un conjunto de caracteres.',
                    'warning'
                );
                return;
            }
            handleGenerateSingle(false);
        });
    });

    // Botón Mostrar / Ocultar contraseña generada
    btnToggleVisibility.addEventListener('click', (event) => {
        event.preventDefault();
        state.isHidden = !state.isHidden;
        btnToggleVisibility.setAttribute('aria-pressed', String(state.isHidden));
        toggleVisibilityText.textContent = state.isHidden ? 'Mostrar' : 'Ocultar';
        updateDisplayInput();
        renderHistoryList();
        showFeedback(
            state.isHidden
                ? 'Contraseña oculta en pantalla.'
                : 'Contraseña visible en pantalla.',
            'info'
        );
    });

    // Botón Copiar contraseña actual al portapapeles
    btnCopy.addEventListener('click', (event) => {
        event.preventDefault();
        copyTextToClipboard(
            state.currentPassword,
            '¡Contraseña copiada al portapapeles correctamente!'
        );
    });

    // Botón Borrar contraseña actual
    btnClear.addEventListener('click', (event) => {
        event.preventDefault();
        state.currentPassword = '';
        updateDisplayInput();
        updateStrengthUI('');
        showFeedback('Contraseña actual borrada del visor.', 'info');
    });

    // Botón Limpiar historial de contraseñas
    btnClearHistory.addEventListener('click', (event) => {
        event.preventDefault();
        state.history = [];
        renderHistoryList();
        showFeedback('Historial de contraseñas vaciado.', 'info');
    });

    // ------------------------------------------------------------------------
    // 10. INICIALIZACIÓN AL CARGAR LA PÁGINA
    // ------------------------------------------------------------------------
    handleGenerateSingle(false);
})();
