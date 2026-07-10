const tipoVentaEl = document.getElementById('tipoVenta');
const distritoEl  = document.getElementById('distrito');
const semaforoEl  = document.getElementById('semaforo');
const scoreEl     = document.getElementById('score');
const resultadoEl = document.getElementById('resultado');
const btnConsultar = document.getElementById('consultar');

// Deshabilita Distrito cuando es Portabilidad, ya que esa tabla no distingue por distrito
tipoVentaEl.addEventListener('change', () => {
    if (tipoVentaEl.value === 'porta') {
        distritoEl.value = '';
        distritoEl.disabled = true;
    } else {
        distritoEl.disabled = false;
    }
});

btnConsultar.addEventListener('click', () => {

    const tipoVenta = tipoVentaEl.value;
    const distrito  = distritoEl.value;
    const semaforo  = semaforoEl.value;
    const scoreTexto = scoreEl.value.trim();
    const score = scoreTexto === '' ? null : Number(scoreTexto);

    // Validaciones generales
    if (!tipoVenta) {
        return mostrarError('Seleccione el tipo de venta.');
    }

    if (tipoVenta === 'alta' && !distrito) {
        return mostrarError('Seleccione el distrito.');
    }

    if (!semaforo) {
        return mostrarError('Seleccione el semáforo.');
    }

    let resultado;

    if (tipoVenta === 'alta') {
        resultado = evaluarVenta(distrito, semaforo, score);
    } else {
        resultado = evaluarPortabilidad(semaforo, score);
    }

    if (resultado.requiereScore) {
        return mostrarError('Ingrese el Score para evaluar este caso.');
    }

    mostrarResultado(resultado);

});

function evaluarVenta(distrito, semaforo, score) {

    // San Martín de Porres e Independencia tienen la misma regla
    if (distrito === 'smp' || distrito === 'ind') {

        if (semaforo === 'verde') {
            return {
                gratis: true
            };
        }

        // amarillo, plomo o rojo
        return {
            gratis: false,
            monto: 120,
            sugerirPorta: true
        };

    }

    // Otro distrito
    if (distrito === 'otro') {

        if (semaforo === 'verde' || semaforo === 'plomo') {
            return {
                gratis: true
            };
        }

        if (semaforo === 'amarillo' || semaforo === 'rojo') {

            if (score === null) {
                return {
                    requiereScore: true
                };
            }

            return score >= 500
                ? {
                    gratis: true,
                    disclaimer: 'Habilitado para plan de 500 Mbps y 1500 Mbps.'
                }
                : {
                    gratis: false,
                    monto: 120,
                    sugerirPorta: true
                };

        }

    }

}

function evaluarPortabilidad(semaforo, score) {

    if (semaforo === 'verde' || semaforo === 'amarillo' || semaforo === 'plomo') {

        return {
            gratis: true,
            requisitos: '1 recibo'
        };

    }

    // rojo
    if (score === null) {
        return {
            requiereScore: true
        };
    }

    return score >= 500
        ? {
            gratis: true,
            requisitos: '1 recibo'
        }
        : {
            gratis: false,
            monto: 60,
            requisitos: '3 recibos',
            disclaimer: 'Habilitado para plan de 500 Mbps, máximo con TV Básica.'
        };

}

function mostrarResultado(r) {

    resultadoEl.classList.remove('error');

    let texto = r.gratis
        ? '✅ Instalación GRATIS'
        : `💰 Instalación con costo: S/${r.monto}`;

    if (r.requisitos) {
        texto += `<br><small>Requisito: ${r.requisitos}</small>`;
    }

    if (r.sugerirPorta) {
        texto += `<br><strong>💡 Busca la Portabilidad.</strong>`;
    }

    if (r.disclaimer) {
        texto += `<div class="disclaimer">${r.disclaimer}</div>`;
    }

    resultadoEl.innerHTML = texto;

}

function mostrarError(mensaje) {

    resultadoEl.classList.add('error');
    resultadoEl.innerHTML = `⚠️ ${mensaje}`;

}