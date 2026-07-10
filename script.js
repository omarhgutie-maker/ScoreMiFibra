const tipoVentaEl = document.getElementById('tipoVenta');
const distritoEl  = document.getElementById('distrito');
const semaforoEl  = document.getElementById('semaforo');
const scoreEl     = document.getElementById('score');
const resultadoEl = document.getElementById('resultado');
const btnConsultar = document.getElementById('consultar');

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

function obtenerDisclaimersSemaforo(semaforo){

    const disclaimers = [];

    if(semaforo === "verde"){
        disclaimers.push("Aprobado para cliente con edad entre 18 y 80 años.");
    }

    if(semaforo === "amarillo"){
        disclaimers.push("Aprobado para cliente con edad entre 21 y 70 años.");
    }

    if(semaforo === "plomo"){
        disclaimers.push("Aprobado para cliente con edad entre 21 y 70 años.");

        disclaimers.push(`Si el cliente tiene de 18 a 20 años, solicitar:
        <br>• Carné de estudiante.
        <br>• Matrícula de estudios.
        <br>• Boleta de pago laboral.`);
    }

    return disclaimers;

}

function evaluarVenta(distrito, semaforo, score) {

    const disclaimers = obtenerDisclaimersSemaforo(semaforo);

    if (distrito === 'smp' || distrito === 'ind') {

        if (semaforo === 'verde') {

            return {
                gratis: true,
                disclaimers
            };

        }

        return {
            gratis: false,
            monto:120,
            sugerirPorta:true,
            disclaimers
        };

    }

    if (distrito === 'otro') {

        if (semaforo === 'verde' || semaforo === 'plomo') {

            return {
                gratis:true,
                disclaimers
            };

        }

        if (semaforo === 'amarillo' || semaforo === 'rojo') {

            if (score === null) {
                return {
                    requiereScore:true
                };
            }

            if(score >=500){

                disclaimers.push("Habilitado para plan de 500 Mbps y 1500 Mbps.");

                return{
                    gratis:true,
                    disclaimers
                };

            }

            return{
                gratis:false,
                monto:120,
                sugerirPorta:true,
                disclaimers
            };

        }

    }

}

function evaluarPortabilidad(semaforo, score) {

    const disclaimers = obtenerDisclaimersSemaforo(semaforo);

    if (semaforo === 'verde' || semaforo === 'amarillo' || semaforo === 'plomo') {

        return {
            gratis:true,
            requisitos:'1 recibo',
            disclaimers
        };

    }

    if(score===null){

        return{
            requiereScore:true
        };

    }

    if(score>=500){

        return{
            gratis:true,
            requisitos:'1 recibo'
        };

    }

    disclaimers.push("Habilitado para plan de 500 Mbps, máximo con TV Básica.");

    return{
        gratis:false,
        monto:60,
        requisitos:'3 recibos',
        disclaimers
    };

}

function mostrarResultado(r) {

    resultadoEl.classList.remove('error');

    let texto = r.gratis
        ? '✅ Instalación GRATIS'
        : `💰 Instalación con costo: S/${r.monto}`;

    if(r.requisitos){
        texto += `<br><small>Requisito: ${r.requisitos}</small>`;
    }

    if(r.sugerirPorta){
        texto += `<br><strong>💡 Busca la Portabilidad.</strong>`;
    }

    if(r.disclaimers && r.disclaimers.length){

        texto += `<div class="disclaimer">`;

        r.disclaimers.forEach(d => {
            texto += `<p>${d}</p>`;
        });

        texto += `</div>`;

    }

    resultadoEl.innerHTML = texto;

}

function mostrarError(mensaje){

    resultadoEl.classList.add('error');
    resultadoEl.innerHTML=`⚠️ ${mensaje}`;

}