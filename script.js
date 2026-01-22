/*console.log('SCRIPT CARREGADO');
// Aguarda o botão ser clicado
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM carregado');
    document.querySelectorAll('input[type="text"]').forEach(input => {
        input.addEventListener('input', () => {
            input.value = input.value.toUpperCase();
        });
    });
    const botãoCalcular = document.querySelector('.btn-calcular');
    console.log('Botão encontrado:', botãoCalcular);

    if (!botãoCalcular) {
        console.error('Botão de calcular não encontrado!');
    }
    botãoCalcular.addEventListener('click', () => {
        console.log('Botão calcular clicado');
        
        const linhas = document.querySelectorAll('#corpo-tabela tr');
        const todosResultados = [];

        linhas.forEach((linha) => {
            const resultado = calcularLinha(linha);
            if (resultado) todosResultados.push(resultado);
        });

        if (todosResultados.length > 0){
            localStorage.setItem('dadosCalculo', JSON.stringify(todosResultados));
            window.open('resultados.html', '_blank'); // nova aba
        }
    });
});*/

console.log('SCRIPT CARREGADO');

document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM carregado');

    const corpoTabela = document.getElementById('corpo-tabela');
    const botãoCalcular = document.querySelector('.btn-calcular');
    const btnAdicionar = document.getElementById('btn-adc-linha');
    const btnRemover = document.getElementById('btn-remov-linha');

    //Função para deixar texto em Maiúsculo
    function aplicarMaiusculas(input){
        input.addEventListener('input', () => {
            input.value = input.value.toUpperCase();
        });
    }

    //Aplica Maiúscula nos campos de texto iniciais
    document.querySelectorAll('input[type="text"]').forEach(aplicarMaiusculas);

    //ADICIONAR NOVA LINHA
    if (btnAdicionar) {
        btnAdicionar.addEventListener('click', () => {
            //Pega a primeira linha como modelo
            const primeiraLinha = corpoTabela.querySelector('tr');

            //Clona a linha
            const novaLinha = primeiraLinha.cloneNode(true);

            //Limpa os valores da linha clonada
            novaLinha.querySelectorAll('input').forEach(input => {
                input.value = "";
                //aplica o evento de maiúscula no novo imput criado
                if (input.type === "text") aplicarMaiusculas(input);
            });

            novaLinha.querySelectorAll('select').forEach(select => {
                select.selectedIndex = 0;
            });

            //Limpa as células que mostram resultados parciais (se houver)
            novaLinha.querySelectorAll('.celula-calculo').forEach(td => {
                td.textContent = "N/D";
            });

            //Adiciona a nova linha ao final da tabela
            corpoTabela.appendChild(novaLinha);
            console.log('Nova Linha Adicionada');
        });
    }

    //Função para Remover Linha
    /*if(btnRemover){
        btnRemover.addEventListener('click', () => {
            const linhas = corpoTabela.querySelectorAll('tr');

            if (linhas.length > 1){
                const ultimaLinha = linhas[linhas.length -1];
                ultimaLinha.remove();
                console.log('Última linha removida');
            } else {
                alert("Atenção: Manter pelo menos um circuito na tabela.");
            }
        });
    }*/

    let modoRemocaoAtivo = false;

    if (btnRemover){
        btnRemover.addEventListener('click', () => {
            modoRemocaoAtivo = !modoRemocaoAtivo; //Liga/Desliga o modo

            if (modoRemocaoAtivo){
                btnRemover.style.backgroundColor = '#e80000';
                btnRemover.textContent = "Clique na linha do circuito que deseja remover";
                document.querySelector('#corpo-tabela').style.cursor = "crosshair";
            } else {
                resetarModoRemocao();
            }
        });
    }

    //Função para resetar o botão de excluir ao estago original
    function resetarModoRemocao() {
        modoRemocaoAtivo = false;
        btnRemover.style.backgroundColor = "#007bff";
        btnRemover.textContent = "Remover Circuito";
        document.querySelector('#corpo-tabela').style.cursor = "default";
    }

    //Evento para detectar o clique na linha da tabela
    document.querySelector('#corpo-tabela').addEventListener('click', (e) =>{
        if (modoRemocaoAtivo) {
            const linhaParaRemover = e.target.closest('tr');
            const totalLinhas = document.querySelectorAll('#corpo-tabela tr').length;

            if (linhaParaRemover && totalLinhas > 1) {
                if (confirm("Deseja realmente remover esse circuito?")) {
                    linhaParaRemover.remove();
                    resetarModoRemocao();
                }
            }
            else if (totalLinhas <= 1) {
                alert("Não é possível remover a ultima linha.");
                resetarModoRemocao();
            }
        }
    });

    // --- LÓGICA DO BOTÃO CALCULAR (MANTIDA) ---
    if (botãoCalcular) {
        botãoCalcular.addEventListener('click', () => {
            console.log('Botão calcular clicado');
            
            // Aqui ele pegará TODAS as linhas, inclusive as novas
            const linhas = document.querySelectorAll('#corpo-tabela tr');
            const todosResultados = [];
            let todosCamposPreenchidos = true;

            document.querySelectorAll('.campo-vazio').forEach(el => {
                el.classList.remove('campo-vazio')
            });

            linhas.forEach((linha) => {
                const camposObrigatorios = ['.tag-circuito', '.potencia', '.tensao', '.comprimento-circuito'];
                let linhaValida = true;

                camposObrigatorios.forEach(selector => {
                    const campo = linha.querySelector(selector);
                    if (campo && (campo.value === "" || campo.value === null)){
                        campo.classList.add('.campo-vazio');
                        linhaValida = false;
                        todosCamposPreenchidos = false;
                    }
                });

                if (linhaValida) {
                    const resultado = calcularLinha(linha);
                    if (resultado) todosResultados.push(resultado);
                }
            });
            
            if (!todosCamposPreenchidos){
                alert("Falha ao calcular. Por favor, verifique se todos os campos foram preenchidos");
                return;
            }

            if (todosResultados.length > 0){
                localStorage.setItem('dadosCalculo', JSON.stringify(todosResultados));
                window.open('resultados.html', '_blank');
            }
        });
    }
});


function calcularLinha(linha) {
    // Aqui pegamos os valores de cada célula dentro da linha atual
    // Usamos querySelector buscando dentro da 'linha' recebida

    //Valores numéricos (perseFloat)    
    const potencia = parseFloat(linha.querySelector('.potencia').value) || 0;
    const fatorpotencia =parseFloat(linha.querySelector('.fator-potencia').value) || 0;
    const fatorpotenciaPart =parseFloat(linha.querySelector('.fator-potencia-part').value) || 0;
    const rendimento =parseFloat(linha.querySelector('.rendimento').value) || 0;
    const ipinominal =parseFloat(linha.querySelector('.ipin').value) || 1;
    const comprimentocircuito =parseFloat(linha.querySelector('.comprimento-circuito').value) || 0;
    const curtocircuito =parseFloat(linha.querySelector('.curto-circuito').value) || 0;
    const tempcurto =parseFloat(linha.querySelector('.temp-curto').value) || 0; 

    //Valores de texto
    const tipocorrente = linha.querySelector('.tipo-corrente')?.value || "";
    const tipocarga = linha.querySelector('.tipo-carga')?.value || "";
    const condutor = linha.querySelector('.cabeamento')?.value || "";
    const materialcabo = linha.querySelector('.material-cabo')?.value || "";
    const secaocabo = linha.querySelector('.secao')?.value || "";
    const maninst = linha.querySelector('.maneira-instalacao')?.value || "";
    const sistema = linha.querySelector('.sistema')?.value || ""; // Ex: bifasico ou trifasico
    const numcircuitoinfra = linha.querySelector('.num-circuito')?.value || "";
    const temperatura = linha.querySelector('.temperatura')?.value || "";
    const resistermicasolo = linha.querySelector('.resist-solo')?.value || "";
    const tagcircuito = linha.querySelector('.tag-circuito')?.value || "";
    const mesmoCaboTerra = document.getElementById('.selecao-terra')?.value || "";
    

    //Valor inteiro
    const tensao = parseFloat(linha.querySelector('.tensao').value) || 0;
    const cabosparalelos = parseFloat(linha.querySelector('.cabos-paralelos').value) || 1;
    const frequencia = parseFloat(linha.querySelector('.frequencia').value) || 60;

    // CALCULO CORRENTE NOMINAL
    let correnteNominal = 0;

    if (tensao > 0){

        if (tipocorrente === "cc" ) {
            correnteNominal = (potencia * 1000) / tensao;
        }

        else if (tipocorrente === "ca" && tipocarga === "alimentador" && sistema === "bifasico") {
            correnteNominal = (potencia * 1000 * 1.25) / (tensao);
        }
        else if (tipocorrente === "ca" && tipocarga === "alimentador" && sistema === "trifasico") {
            correnteNominal = (potencia * 1000 * 1.25) / (1.732 * tensao);
        }
        else if ((tipocarga === "partida_direta" || tipocarga === "soft_starter" || tipocarga === "inversor_freq") && tipocorrente === "ca" && sistema === "bifasico") {
            correnteNominal = (potencia * 1000) / (tensao * fatorpotencia);
        }
        else if ((tipocarga === "partida_direta" || tipocarga === "soft_starter" || tipocarga === "inversor_freq") && tipocorrente === "ca" && sistema === "trifasico") {
            correnteNominal = (potencia * 1000) / (1.732 * tensao * fatorpotencia);
        }
    }

    //CALCULO CORRENTE DE PARTIDA
    let correntePartida = 0;
    
    if (correnteNominal > 0){

        if (tipocarga === "alimentador"){
            correntePartida = 0;
        }
        else if (tipocarga === "partida_direta"){
            correntePartida = correnteNominal * 8;
        }
        else if (tipocarga === "soft_starter"){
            correntePartida = correnteNominal * 5;
        }
        else if (tipocarga === "inversor_freq"){
            correntePartida = correnteNominal * 1.15;
        }
    }

    //temperatura de isolação
    let tempisolacao = 90;

    if (condutor === "afu-uni" || condutor === "afu-bi" || condutor === "afu-tri" || condutor === "afu-tetra" || condutor === "gsette-uni" || condutor === "gsette-tri"){
        tempisolacao = 90;
    }
    else if (condutor === "sin-uni" || condutor === "sin-bi" || condutor === "sin-tri" || condutor === "sin-tetra"){
        tempisolacao = 70;
    }

    //calculo do fator de correção da resistividade termica so solo
    let calresistermicasolo = 1;

    if (resistermicasolo === "resistividade-term-solo1"){
        calresistermicasolo = 1.18;
    }
    else if (resistermicasolo === "resistividade-term-solo1.5"){
        calresistermicasolo = 1.1;
    }
    else if (resistermicasolo === "resistividade-term-solo2"){
        calresistermicasolo = 1.05;
    }
    else if (resistermicasolo === "resistividade-term-solo2.5"){
        calresistermicasolo = 1;
    }
    else if (resistermicasolo === "resistividade-term-solo3"){
        calresistermicasolo = 0.96;
    }

    //calculo do fator de correção da temperatura
    let caltemperatura = 1;

    if(tempisolacao === 70){
        if (maninst === "21B2" || maninst === "21B1" || maninst === "22B2" || maninst === "22B1" || maninst === "61D" || maninst === "61AD" || maninst === "63D"){
            if(temperatura === "temperatura-10"){
                caltemperatura = 1.1;
            }
            else if(temperatura === "temperatura-15"){
                caltemperatura = 1.05;
            }
            else if (temperatura === "temperatura-20"){
                caltemperatura = 0.95;
            }
            else if (temperatura === "temperatura-25"){
                caltemperatura = 0.89;
            }
            else if (temperatura === "temperatura-30"){
                caltemperatura = 0.84;
            }
            else if (temperatura === "temperatura-35"){
                caltemperatura = 0.77;
            }
            else if (temperatura === "temperatura-40"){
                caltemperatura = 0.71;
            }
            else if (temperatura === "temperatura-45"){
                caltemperatura = 0.63;
            }
            else if (temperatura === "temperatura-50"){
                caltemperatura = 0.55;
            }
            else if (temperatura === "temperatura-55"){
                caltemperatura = 0.45;
            }
        }
        else{
            if(temperatura === "temperatura-10"){
                caltemperatura = 1.22;
            }
            else if(temperatura === "temperatura-15"){
                caltemperatura = 1.17;
            }
            else if (temperatura === "temperatura-20"){
                caltemperatura = 1.12;
            }
            else if (temperatura === "temperatura-25"){
                caltemperatura = 1.06;
            }
            else if (temperatura === "temperatura-30"){
                caltemperatura = 1;
            }
            else if (temperatura === "temperatura-35"){
                caltemperatura = 0.94;
            }
            else if (temperatura === "temperatura-40"){
                caltemperatura = 0.87;
            }
            else if (temperatura === "temperatura-45"){
                caltemperatura = 0.79;
            }
            else if (temperatura === "temperatura-50"){
                caltemperatura = 0.71;
            }
            else if (temperatura === "temperatura-55"){
                caltemperatura = 0.61;
            }
            else if (temperatura === "temperatura-60"){
                caltemperatura = 0.5;
            }
        }
    }
    else if (tempisolacao === 90){
        if (maninst === "21B2" || maninst === "21B1" || maninst === "22B2" || maninst === "22B1" || maninst === "61D" || maninst === "61AD" || maninst === "63D"){
            if(temperatura === "temperatura-10"){
                caltemperatura = 1.07;
            }
            else if (temperatura === "temperatura-15" ){
                caltemperatura = 1.04;
            }
            else if (temperatura === "temperatura-20"){
                caltemperatura = 1;
            }
            else if (temperatura === "temperatura-25"){
                caltemperatura = 0.96;
            }
            else if (temperatura === "temperatura-30"){
                caltemperatura = 0.93;
            }
            else if (temperatura === "temperatura-35"){
                caltemperatura = 0.89;
            }
            else if (temperatura === "temperatura-40"){
                caltemperatura = 0.85;
            }
            else if (temperatura === "temperatura-45"){
                caltemperatura = 0.8;
            }
            else if (temperatura === "temperatura-50"){
                caltemperatura = 0.76;
            }
            else if (temperatura === "temperatura-55"){
                caltemperatura = 0.71;
            }
            else if (temperatura === "temperatura-60"){
                caltemperatura = 0.65;
            }
            else if (temperatura === "temperatura-65"){
                caltemperatura = 0.6;
            }
            else if (temperatura === "temperatura-70"){
                caltemperatura = 0.53;
            }
            else if (temperatura === "temperatura-75"){
                caltemperatura = 0.46;
            }
            else if (temperatura === "temperatura-80"){
                caltemperatura = 0.38;
            }
        }
        else{
            if (temperatura === "temperatura-10"){
                caltemperatura = 1.15;
            }
            else if (temperatura === "temperatura-15"){
                caltemperatura = 1.12;
            }
            else if (temperatura === "temperatura-20"){
                caltemperatura = 1.08;
            }
            else if (temperatura === "temperatura-25"){
                caltemperatura = 1.04;
            }
            else if (temperatura === "temperatura-30"){
                caltemperatura = 1;
            }
            else if (temperatura === "temperatura-35"){
                caltemperatura = 0.96;
            }
            else if (temperatura === "temperatura-40"){
                caltemperatura = 0.91;
            }
            else if (temperatura === "temperatura-45"){
                caltemperatura = 0.87;
            }
            else if (temperatura === "temperatura-50"){
                caltemperatura = 0.82;
            }
            else if (temperatura === "temperatura-55"){
                caltemperatura = 0.76;
            }
            else if (temperatura === "temperatura-60"){
                caltemperatura = 0.71;
            }
            else if (temperatura === "temperatura-65"){
                caltemperatura = 0.65;
            }
            else if (temperatura === "temperatura-70"){
                caltemperatura = 0.58;
            }
            else if (temperatura === "temperatura-75"){
                caltemperatura = 0.5;
            }
            else if (temperatura === "temperatura-80"){
                caltemperatura = 0.41;
            }
        }
    }

    //calculo do fator de correção fator de agrupamento
    let calfatoragrupamento = 1;
    
    if (maninst === "1A1" || maninst === "2A2" || maninst === "5B1" || maninst === "6B2" || maninst === "7B1" || maninst === "8B2" || maninst === "17E" || maninst === "17F" || maninst === "18G" || maninst === "21B2" || maninst === "21B1" || maninst === "22B2" || maninst === "22B1" || maninst === "23B2" || maninst === "24B2" || maninst === "24B1" || maninst === "25B2" || maninst === "26B2" || maninst === "26B1" || maninst === "27B2" || maninst === "33B1" || maninst === "34B2" || maninst === "35B1" || maninst === "36B2" || maninst === "41B2" || maninst === "41B1" || maninst === "42B1" || maninst === "43B1" || maninst === "51A1" || maninst === "52C" || maninst === "53C" || maninst === "61D" || maninst === "61AD" || maninst === "63D" || maninst === "71A1" || maninst === "73A1" || maninst === "74A1" || maninst === "75B1" || maninst === "75AB2"){
        if (numcircuitoinfra === "num-circuito-infra1"){
            calfatoragrupamento = 1;
        }
        else if (numcircuitoinfra === "num-circuito-infra2"){
            calfatoragrupamento = 0.8;
        }
        else if (numcircuitoinfra === "num-circuito-infra3"){
            calfatoragrupamento = 0.7;
        }
        else if (numcircuitoinfra === "num-circuito-infra4"){
            calfatoragrupamento = 0.65;
        }
        else if (numcircuitoinfra === "num-circuito-infra5"){
            calfatoragrupamento = 0.6;
        }
        else if (numcircuitoinfra === "num-circuito-infra6"){
            calfatoragrupamento = 0.57;
        }
        else if (numcircuitoinfra === "num-circuito-infra7"){
            calfatoragrupamento = 0.54;
        }
        else if (numcircuitoinfra === "num-circuito-infra8"){
            calfatoragrupamento = 0.52;
        }
        else if (numcircuitoinfra === "num-circuito-infra9-11"){
            calfatoragrupamento = 0.5;
        }
        else if (numcircuitoinfra === "num-circuito-infra12-15"){
            calfatoragrupamento = 0.45;
        }
        else if (numcircuitoinfra === "num-circuito-infra16-19"){
            calfatoragrupamento = 0.41;
        }
        else if (numcircuitoinfra === "num-circuito-infra>=20"){
            calfatoragrupamento = 0.38;
        }
    }
    else if (maninst === "3B1" || maninst === "4B2" || maninst === "11C" || maninst === "31B1" || maninst === "32B2" || maninst === "31B2" || maninst === "32B2" || maninst === "72B1" || maninst === "72B2" || maninst === "72AB1" || maninst === "72AB2"){
        if (numcircuitoinfra === "num-circuito-infra1"){
            calfatoragrupamento = 1;
        }
        else if (numcircuitoinfra === "num-circuito-infra2"){
            calfatoragrupamento = 0.85;
        }
        else if (numcircuitoinfra === "num-circuito-infra3"){
            calfatoragrupamento = 0.79;
        }
        else if (numcircuitoinfra === "num-circuito-infra4"){
            calfatoragrupamento = 0.75;
        }
        else if (numcircuitoinfra === "num-circuito-infra5"){
            calfatoragrupamento = 0.73;
        }
        else if (numcircuitoinfra === "num-circuito-infra6"){
            calfatoragrupamento = 0.72;
        }
        else if (numcircuitoinfra === "num-circuito-infra7"){
            calfatoragrupamento = 0.72;
        }
        else if (numcircuitoinfra === "num-circuito-infra8"){
            calfatoragrupamento = 0.71;
        }
        else if (numcircuitoinfra === "num-circuito-infra9-11" || numcircuitoinfra === "num-circuito-infra12-15" || numcircuitoinfra === "num-circuito-infra16-19" || numcircuitoinfra === "num-circuito-infra>=20"){
            calfatoragrupamento = 0.7;
        }
    }
    else if (maninst === "11AC" || maninst === "11BC"){
        if(numcircuitoinfra === "num-circuito-infra1"){
            calfatoragrupamento = 0.95;
        }
        else if(numcircuitoinfra === "num-circuito-infra2"){
            calfatoragrupamento = 0.81;
        }
        else if(numcircuitoinfra === "num-circuito-infra3"){
            calfatoragrupamento = 0.72;
        }
        else if(numcircuitoinfra === "num-circuito-infra4"){
            calfatoragrupamento = 0.68;
        }
        else if(numcircuitoinfra === "num-circuito-infra5"){
            calfatoragrupamento = 0.66;
        }
        else if(numcircuitoinfra === "num-circuito-infra6"){
            calfatoragrupamento = 0.64;
        }
        else if(numcircuitoinfra === "num-circuito-infra7"){
            calfatoragrupamento = 0.63;
        }
        else if(numcircuitoinfra === "num-circuito-infra8"){
            calfatoragrupamento = 0.62;
        }
        else if(numcircuitoinfra === "num-circuito-infra9-11" || numcircuitoinfra === "num-circuito-infra12-15" || numcircuitoinfra === "num-circuito-infra16-19" || numcircuitoinfra === "num-circuito-infra>=20"){
            calfatoragrupamento = 0.61;
        }
    }
    else if (maninst === "12C" || maninst === "13E" || maninst === "13F" || maninst === "14E" || maninst === "14F" || maninst === "31B1" || maninst === "32B1" || maninst === "31B2" || maninst === "32B2"){
        if (numcircuitoinfra === "num-circuito-infra1"){
            calfatoragrupamento = 1;
        }
        else if (numcircuitoinfra === "num-circuito-infra2"){
            calfatoragrupamento = 0.88;
        }
        else if (numcircuitoinfra === "num-circuito-infra3"){
            calfatoragrupamento = 0.82;
        }
        else if (numcircuitoinfra === "num-circuito-infra4"){
            calfatoragrupamento = 0.77;
        }
        else if (numcircuitoinfra === "num-circuito-infra5"){
            calfatoragrupamento = 0.75;
        }
        else if (numcircuitoinfra === "num-circuito-infra6" || numcircuitoinfra === "num-circuito-infra7"){
            calfatoragrupamento = 0.73;
        }
        else if (numcircuitoinfra === "num-circuito-infra8" || numcircuitoinfra === "num-circuito-infra9-11" || numcircuitoinfra === "num-circuito-infra12-15" || numcircuitoinfra === "num-circuito-infra16-19" || numcircuitoinfra === "num-circuito-infra>=20"){
            calfatoragrupamento = 0.72;
        }
    }
    else if (maninst === "16E" || maninst === "16F"){
        if (numcircuitoinfra === "num-circuito-infra1"){
            calfatoragrupamento = 1;
        }
        else if (numcircuitoinfra === "num-circuito-infra2"){
            calfatoragrupamento = 0.87;
        }
        else if (numcircuitoinfra === "num-circuito-infra3"){
            calfatoragrupamento = 0.82;
        }
        else if (numcircuitoinfra === "num-circuito-infra4" || numcircuitoinfra === "num-circuito-infra5"){
            calfatoragrupamento = 0.8;
        }
        else if (numcircuitoinfra === "num-circuito-infra6" || numcircuitoinfra === "num-circuito-infra7"){
            calfatoragrupamento = 0.79;
        }
        else if (numcircuitoinfra === "num-circuito-infra8" || numcircuitoinfra === "num-circuito-infra9-11" || numcircuitoinfra === "num-circuito-infra12-15" || numcircuitoinfra === "num-circuito-infra16-19" || numcircuitoinfra === "num-circuito-infra>=20"){
            calfatoragrupamento = 0.78;
        }
    }

    //capacidade de condução dos cabos
    let capcondutor = 0;

    if (tempisolacao === 70){
        if (materialcabo === "cabo-cobre"){
            if (maninst === "1A1" || maninst === "51A1" || maninst === "71A1" || maninst === "73A1" || maninst === "74A1"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 14.5; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 19.5;
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 26;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 34;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 46;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 61;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 80;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 99;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 119;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 151;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 182;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 210;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 240;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 273;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 321;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 367;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 438;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 502;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 13.5; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 18; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 24;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 31;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 42;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 56;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 73;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 89;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 108;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 136;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 164;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 188;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 216;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 245;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 286;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 328;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 390;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 447;
                    }
                }
            }
            else if (maninst === "2A2"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 14; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 18.5; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 25;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 32;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 43;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 57;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 75;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 92;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 110;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 139;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 167;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 192;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 219;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 248;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 291;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 334;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 398;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 456;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 13; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 17.5; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 23;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 29;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 39;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 52;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 68;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 83;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 99;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 125;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 150;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 172;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 196;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 223;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 261;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 298;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 355;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 406;
                    }
                }
            }
            else if (maninst === "3B1" || maninst === "5B1" || maninst === "7B1" || maninst === "21B1" || maninst === "22B1" || maninst === "24B1" || maninst === "26B1" || maninst === "31B1" || maninst === "32B1" || maninst === "33B1" || maninst === "35B1" || maninst === "41B1" || maninst === "42B1" || maninst === "43B1" || maninst === "72B1" || maninst === "72AB1" || maninst === "75B1"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 17.5; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 24; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 32;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 41;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 57;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 76;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 101;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 125;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 151;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 162;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 232;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 269;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 309;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 353;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 415;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 477;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 571;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 656;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 15.5; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 21; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 28;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 36;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 50;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 68;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 89;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 110;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 134;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 171;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 207;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 239;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 275;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 314;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 370;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 426;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 510;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 587;
                    }
                }
            }
            else if (maninst === "4B2" || maninst === "6B2" || maninst === "8B2" || maninst === "21B2" || maninst === "22B2" || maninst === "23B2" || maninst === "24B2" || maninst === "25B2" || maninst === "26B2" || maninst === "27B2" || maninst === "31B2" || maninst === "32B2" || maninst === "34B2" || maninst === "36B2" || maninst === "41B2" || maninst === "72B2" || maninst === "72AB2" || maninst === "75AB2"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 16.5; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 23; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 30;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 38;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 52;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 69;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 90;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 111;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 133;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 168;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 201;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 232;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 265;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 300;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 351;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 401;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 477;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 545;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 15; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 20; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 27;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 34;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 46;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 62;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 80;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 99;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 118;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 149;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 179;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 206;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 236;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 268;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 313;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 358;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 425;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 586;
                    }
                }
            }
            else if (maninst === "11C" || maninst === "11AC" || maninst === "11BC" || maninst === "12C" || maninst === "52C" || maninst === "53C"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 19.5; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 27; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 36;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 46;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 63;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 78;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 112;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 138;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 168;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 213;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 258;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 299;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 344;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 392;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 461;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 530;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 634;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 729;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 17.5; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 24; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 32;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 41;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 57;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 76;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 96;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 119;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 144;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 184;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 223;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 259;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 299;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 341;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 403;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 464;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 557;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 642;
                    }
                }
            }
            else if (maninst === "61D" || maninst === "61AD" || maninst === "63D"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 22; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 29; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 38;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 47;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 63;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 81;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 104;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 125;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 148;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 183;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 216;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 246;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 278;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 312;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 361;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 408;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 478;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 540;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 18; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 24; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 31;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 39;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 52;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 67;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 86;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 103;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 122;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 151;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 179;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 203;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 230;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 258;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 297;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 336;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 394;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 445;
                    }
                }
            }
            else if (maninst === "13E" || maninst === "14E" || maninst === "15E" || maninst === "16E" || maninst === "17E"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 22; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 30; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 40;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 51;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 70;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 94;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 119;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 148;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 180;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 232;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 282;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 328;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 379;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 434;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 514;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 593;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 715;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 826;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 18.5; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 25; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 34;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 43;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 60;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 80;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 101;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 126;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 153;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 196;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 238;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 276;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 319;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 364;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 430;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 497;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 597;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 686;
                    }
                }
            }
            else if (maninst === "13F" || maninst === "14F" || maninst === "15F" || maninst === "16F" || maninst === "17F"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 22; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 31; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 41;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 53;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 73;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 99;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 131;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 162;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 196;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 251;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 304;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 352;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 406;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 463;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 546;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 629;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 754;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 868;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 17; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 24; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 33;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 43;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 60;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 82;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 110;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 137;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 167;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 216;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 264;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 308;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 356;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 409;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 485;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 561;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 656;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 749;
                    }
                }
            }
        }
        else if (materialcabo === "cabo-alum"){
            if (maninst === "1A1" || maninst === "51A1" || maninst === "71A1" || maninst === "73A1" || maninst === "74A1"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 48;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 63;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 77;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 93;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 118;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 142;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 164;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 189;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 215;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 252;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 289;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 345;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 396;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 43;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 57;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 70;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 84;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 107;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 129;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 149;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 170;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 194;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 227;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 261;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 311;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 356;
                    }
                }
            }
            else if (maninst === "2A2"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 44;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 58;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 71;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 86;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 108;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 130;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 150;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 172;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 195;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 229;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 263;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 314;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 360;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 41;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 53;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 65;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 78;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 98;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 118;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 135;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 155;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 176;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 207;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 237;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 283;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 324;
                    }
                }
            }
            else if (maninst === "3B1" || maninst === "5B1" || maninst === "7B1" || maninst === "21B1" || maninst === "22B1" || maninst === "24B1" || maninst === "26B1" || maninst === "31B1" || maninst === "32B1" || maninst === "33B1" || maninst === "35B1" || maninst === "41B1" || maninst === "42B1" || maninst === "43B1" || maninst === "72B1" || maninst === "72AB1" || maninst === "75B1"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 60;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 79;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 97;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 118;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 150;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 181;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 210;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 241;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 275;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 324;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 372;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 446;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 512;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 53;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 70;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 86;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 104;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 133;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 161;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 186;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 214;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 245;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 288;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 331;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 397;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 456;
                    }
                }
            }
            else if (maninst === "4B2" || maninst === "6B2" || maninst === "8B2" || maninst === "21B2" || maninst === "22B2" || maninst === "23B2" || maninst === "24B2" || maninst === "25B2" || maninst === "26B2" || maninst === "27B2" || maninst === "31B2" || maninst === "32B2" || maninst === "34B2" || maninst === "36B2" || maninst === "41B2" || maninst === "72B2" || maninst === "72AB2" || maninst === "75AB2"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 54;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 71;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 86;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 104;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 131;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 157;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 181;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 206;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 234;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 274;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 313;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 372;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 425;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 48;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 62;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 77;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 92;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 116;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 139;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 160;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 183;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 208;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 243;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 278;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 331;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 378;
                    }
                }
            }
            else if (maninst === "11C" || maninst === "11AC" || maninst === "11BC" || maninst === "12C" || maninst === "52C" || maninst === "53C"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 66;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 83;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 103;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 125;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 160;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 195;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 226;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 261;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 298;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 352;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 406;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 488;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 563;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 59;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 73;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 90;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 110;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 140;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 170;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 197;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 227;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 259;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 305;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 351;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 422;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 486;
                    }
                }
            }
            else if (maninst === "61D" || maninst === "61AD" || maninst === "63D"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 62;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 80;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 96;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 113;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 140;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 166;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 189;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 213;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 240;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 277;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 313;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 366;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 414;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 52;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 66;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 80;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 94;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 117;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 138;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 157;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 178;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 200;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 230;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 260;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 305;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 345;
                    }
                }
            }
            else if (maninst === "13E" || maninst === "14E" || maninst === "15E" || maninst === "16E" || maninst === "17E"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 73;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 89;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 111;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 135;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 173;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 210;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 244;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 282;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 322;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 380;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 439;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 528;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 608;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 61;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 78;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 96;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 117;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 150;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 183;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 212;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 245;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 280;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 330;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 381;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 458;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 528;
                    }
                }
            }
            else if (maninst === "13F" || maninst === "14F" || maninst === "15F" || maninst === "16F" || maninst === "17F"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 73;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 98;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 122;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 149;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 192;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 235;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 293;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 316;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 363;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 430;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 497;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 600;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 694;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 62;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 84;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 105;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 128;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 166;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 203;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 237;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 274;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 315;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 375;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 434;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 526;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 610;
                    }
                }
            }
        }
    }
    else if (tempisolacao === 90){
        if (materialcabo === "cabo-cobre"){
            if (maninst === "1A1" || maninst === "51A1" || maninst === "71A1" || maninst === "73A1" || maninst === "74A1"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 19; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 26;
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 35;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 45;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 61;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 81;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 106;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 131;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 158;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 200;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 241;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 278;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 318;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 362;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 424;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 486;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 579;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 664;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 17; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 23; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 31;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 40;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 54;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 73;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 95;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 117;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 141;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 179;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 216;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 249;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 285;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 324;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 380;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 435;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 519;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 595;
                    }
                }
            }
            else if (maninst === "2A2"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 18.5; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 25; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 33;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 42;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 57;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 76;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 99;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 121;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 145;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 183;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 220;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 253;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 290;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 329;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 386;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 442;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 527;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 604;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 16.5; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 22; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 30;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 38;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 51;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 68;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 89;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 109;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 130;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 164;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 197;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 227;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 259;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 295;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 346;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 396;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 472;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 541;
                    }
                }
            }
            else if (maninst === "3B1" || maninst === "5B1" || maninst === "7B1" || maninst === "21B1" || maninst === "22B1" || maninst === "24B1" || maninst === "26B1" || maninst === "31B1" || maninst === "32B1" || maninst === "33B1" || maninst === "35B1" || maninst === "41B1" || maninst === "42B1" || maninst === "43B1" || maninst === "72B1" || maninst === "72AB1" || maninst === "75B1"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 23; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 31; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 42;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 54;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 75;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 100;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 133;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 164;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 198;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 253;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 306;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 354;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 407;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 464;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 546;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 628;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 751;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 864;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 20; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 28; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 37;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 48;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 66;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 88;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 117;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 144;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 175;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 222;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 269;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 312;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 358;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 408;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 481;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 553;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 661;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 760;
                    }
                }
            }
            else if (maninst === "4B2" || maninst === "6B2" || maninst === "8B2" || maninst === "21B2" || maninst === "22B2" || maninst === "23B2" || maninst === "24B2" || maninst === "25B2" || maninst === "26B2" || maninst === "27B2" || maninst === "31B2" || maninst === "32B2" || maninst === "34B2" || maninst === "36B2" || maninst === "41B2" || maninst === "72B2" || maninst === "72AB2" || maninst === "75AB2"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 22; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 30; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 40;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 51;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 69;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 91;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 119;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 146;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 175;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 221;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 265;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 305;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 349;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 395;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 462;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 529;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 628;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 718;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 19.5; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 26; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 35;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 44;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 60;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 80;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 105;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 128;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 154;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 194;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 233;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 268;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 307;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 348;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 407;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 465;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 552;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 631;
                    }
                }
            }
            else if (maninst === "11C" || maninst === "11AC" || maninst === "11BC" || maninst === "12C" || maninst === "52C" || maninst === "53C"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 24; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 33; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 45;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 58;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 80;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 107;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 138;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 171;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 209;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 269;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 328;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 382;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 441;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 506;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 599;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 693;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 835;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 966;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 22; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 30; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 40;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 52;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 71;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 96;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 119;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 147;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 179;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 229;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 278;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 322;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 371;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 424;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 500;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 576;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 692;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 797;
                    }
                }
            }
            else if (maninst === "61D" || maninst === "61AD" || maninst === "63D"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 26; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 34; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 44;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 56;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 73;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 95;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 121;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 146;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 173;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 213;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 252;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 287;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 324;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 363;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 419;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 474;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 555;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 627;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 22; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 29; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 37;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 46;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 61;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 79;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 101;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 122;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 144;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 178;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 221;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 240;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 271;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 304;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 351;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 396;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 464;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 525;
                    }
                }
            }
            else if (maninst === "13E" || maninst === "14E" || maninst === "15E" || maninst === "16E" || maninst === "17E"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 26; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 36; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 49;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 63;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 86;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 115;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 149;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 185;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 225;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 289;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 352;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 410;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 473;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 542;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 641;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 741;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 892;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 1030;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 23; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 32; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 42;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 54;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 75;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 100;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 127;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 158;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 192;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 246;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 298;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 346;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 399;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 456;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 538;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 621;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 745;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 859;
                    }
                }
            }
            else if (maninst === "13F" || maninst === "14F" || maninst === "15F" || maninst === "16F" || maninst === "17F"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 27; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 37; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 50;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 65;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 90;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 121;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 161;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 200;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 242;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 310;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 377;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 437;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 504;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 575;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 679;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 783;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 940;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 1083;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-1.5"){
                        capcondutor = 21; 
                    }
                    else if (secaocabo === "secao-2.5"){
                        capcondutor = 29; 
                    }
                    else if (secaocabo === "secao-4"){
                        capcondutor = 40;
                    }
                    else if (secaocabo === "secao-6"){
                        capcondutor = 53;
                    }
                    else if (secaocabo === "secao-10"){
                        capcondutor = 74;
                    }
                    else if (secaocabo === "secao-16"){
                        capcondutor = 101;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 135;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 169;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 207;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 268;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 328;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 383;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 444;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 510;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 607;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 703;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 823;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 946;
                    }
                }
            }
        }
        else if (materialcabo === "cabo-alum"){
            if (maninst === "1A1" || maninst === "51A1" || maninst === "71A1" || maninst === "73A1" || maninst === "74A1"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 67;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 74;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 103;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 125;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 158;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 191;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 220;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 253;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 288;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 338;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 387;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 462;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 530;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 58;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 76;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 94;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 113;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 142;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 171;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 197;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 226;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 256;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 300;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 344;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 409;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 468;
                    }
                }
            }
            else if (maninst === "2A2"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 60;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 78;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 96;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 115;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 145;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 175;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 201;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 230;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 262;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 307;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 352;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 421;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 483;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 55;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 71;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 87;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 104;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 131;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 157;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 180;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 206;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 233;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 273;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 313;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 382;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 426;
                    }
                }
            }
            else if (maninst === "3B1" || maninst === "5B1" || maninst === "7B1" || maninst === "21B1" || maninst === "22B1" || maninst === "24B1" || maninst === "26B1" || maninst === "31B1" || maninst === "32B1" || maninst === "33B1" || maninst === "35B1" || maninst === "41B1" || maninst === "42B1" || maninst === "43B1" || maninst === "72B1" || maninst === "72AB1" || maninst === "75B1"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 79;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 105;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 130;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 157;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 200;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 242;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 281;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 323;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 368;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 433;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 499;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 597;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 687;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 71;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 93;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 116;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 140;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 179;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 217;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 251;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 289;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 330;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 389;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 447;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 536;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 617;
                    }
                }
            }
            else if (maninst === "4B2" || maninst === "6B2" || maninst === "8B2" || maninst === "21B2" || maninst === "22B2" || maninst === "23B2" || maninst === "24B2" || maninst === "25B2" || maninst === "26B2" || maninst === "27B2" || maninst === "31B2" || maninst === "32B2" || maninst === "34B2" || maninst === "36B2" || maninst === "41B2" || maninst === "72B2" || maninst === "72AB2" || maninst === "75AB2"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 72;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 94;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 115;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 138;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 175;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 210;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 242;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 277;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 314;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 368;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 421;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 500;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 573;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 64;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 84;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 103;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 124;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 156;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 188;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 216;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 248;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 281;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 329;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 377;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 448;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 513;
                    }
                }
            }
            else if (maninst === "11C" || maninst === "11AC" || maninst === "11BC" || maninst === "12C" || maninst === "52C" || maninst === "53C"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 84;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 101;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 126;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 154;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 198;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 241;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 280;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 324;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 371;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 439;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 508;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 612;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 707;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 76;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 90;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 112;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 136;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 174;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 211;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 245;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 283;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 323;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 382;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 440;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 529;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 610;
                    }
                }
            }
            else if (maninst === "61D" || maninst === "61AD" || maninst === "63D"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 73;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 93;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 112;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 132;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 163;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 193;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 220;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 249;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 279;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 322;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 364;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 426;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 482;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 61;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 78;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 94;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 112;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 138;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 164;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 186;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 210;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 236;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 272;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 308;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 361;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 408;
                    }
                }
            }
            else if (maninst === "13E" || maninst === "14E" || maninst === "15E" || maninst === "16E" || maninst === "17E"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 91;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 108;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 135;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 164;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 211;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 257;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 300;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 346;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 397;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 470;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 543;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 654;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 756;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 77;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 97;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 120;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 146;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 187;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 227;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 263;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 304;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 347;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 409;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 471;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 566;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 652;
                    }
                }
            }
            else if (maninst === "13F" || maninst === "14F" || maninst === "15F" || maninst === "16F" || maninst === "17F"){
                if (sistema === "bifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 90;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 121;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 150;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 184;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 237;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 289;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 337;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 389;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 447;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 530;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 613;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 740;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 856;
                    }
                }
                else if (sistema === "trifasico"){
                    if (secaocabo === "secao-16"){
                        capcondutor = 76;
                    }
                    else if (secaocabo === "secao-25"){
                        capcondutor = 103;
                    }
                    else if (secaocabo === "secao-35"){
                        capcondutor = 129;
                    }
                    else if (secaocabo === "secao-50"){
                        capcondutor = 159;
                    }
                    else if (secaocabo === "secao-70"){
                        capcondutor = 206;
                    }
                    else if (secaocabo === "secao-95"){
                        capcondutor = 253;
                    }
                    else if (secaocabo === "secao-120"){
                        capcondutor = 296;
                    }
                    else if (secaocabo === "secao-150"){
                        capcondutor = 343;
                    }
                    else if (secaocabo === "secao-185"){
                        capcondutor = 395;
                    }
                    else if (secaocabo === "secao-240"){
                        capcondutor = 471;
                    }
                    else if (secaocabo === "secao-300"){
                        capcondutor = 547;
                    }
                    else if (secaocabo === "secao-400"){
                        capcondutor = 663;
                    }
                    else if (secaocabo === "secao-500"){
                        capcondutor = 770;
                    }
                }
            }
        }
    }

    //queda de tensão admissível em regime
    let quedaTensaoRegime = 4;

    if (tipocarga === "alimentador"){
        quedaTensaoRegime = 3;
    }
    else {
        quedaTensaoRegime = 4;
    }

    //queda de tensão admissível partida
    let quedaTensaoPartida = 0.1;

    if (tipocarga === "alimentador"){
        quedaTensaoPartida = 0;
    }
    else {
        quedaTensaoPartida = 10;
    }

    //indice Kp
    let kp = 1;

    if (materialcabo === "cabo-alum"){
        kp = 0.8;
    }
    else {
        kp = 1;
    }

    //coeficiente de temperatura da resistividade a 20°C
    let alpha20 = 0.00393;

    if (materialcabo === "cabo-alum"){
        alpha20 = 0.00403;
    }
    else {
        alpha20 = 0.00393;
    }

    //diâmetro nominal do condutor em mm (catalogo)
    let dnominal = 0;

    if (condutor === "afu-uni"){
        const tabelaDnominal ={
            "secao-1.5": 1.5,
            "secao-2.5": 1.9,
            "secao-4": 2.4,
            "secao-6": 3,
            "secao-10": 3.9,
            "secao-16": 5.5,
            "secao-25": 6.2,
            "secao-35": 8.2,
            "secao-50": 9.2,
            "secao-70": 10.9,
            "secao-95": 12.6,
            "secao-120": 14.1,
            "secao-150": 16,
            "secao-185": 17.5,
            "secao-240": 20,
            "secao-300": 24.4,
            "secao-400": 26.2,
            "secao-500": 31.4
        };
        dnominal = tabelaDnominal[secaocabo] || dnominal;
    }
    else if (condutor === "afu-bi"){
        const tabelaDnominal ={
            "secao-1.5": 1.5,
            "secao-2.5": 1.9,
            "secao-4": 2.4,
            "secao-6": 3,
            "secao-10": 3.9,
            "secao-16": 5.5,
            "secao-25": 6.2,
            "secao-35": 8.2
        }
        dnominal = tabelaDnominal[secaocabo] || dnominal;
    }
    else if (condutor === "afu-tri"){
        const tabelaDnominal ={
            "secao-1.5": 1.5,
            "secao-2.5": 1.9,
            "secao-4": 2.4,
            "secao-6": 3,
            "secao-10": 3.9,
            "secao-16": 5.5,
            "secao-25": 6.2,
            "secao-35": 8.2,
            "secao-50": 9.2,
            "secao-70": 10.9,
            "secao-95": 12.6,
            "secao-120": 14.1,
            "secao-150": 16,
            "secao-185": 17.5,
            "secao-240": 20
        }
        dnominal = tabelaDnominal[secaocabo] || dnominal;
    }
    else if (condutor === "afu-tetra"){
        const tabelaDnominal ={
            "secao-1.5": 1.5,
            "secao-2.5": 1.9,
            "secao-4": 2.4,
            "secao-6": 3,
            "secao-10": 3.9,
            "secao-16": 5.5,
            "secao-25": 6.2,
            "secao-35": 8.2,
            "secao-50": 9.2,
            "secao-70": 10.9,
            "secao-95": 12.6,
            "secao-120": 14.1,
            "secao-150": 16,
            "secao-185": 17.5,
            "secao-240": 20
        }
        dnominal = tabelaDnominal[secaocabo] || dnominal;
    }
    else if (condutor === "sin-uni"){
        const tabelaDnominal ={
            "secao-1.5": 1.5,
            "secao-2.5": 1.9,
            "secao-4": 2.4,
            "secao-6": 3,
            "secao-10": 3.9,
            "secao-16": 5.5,
            "secao-25": 6.2,
            "secao-35": 8.2,
            "secao-50": 9.2,
            "secao-70": 10.9,
            "secao-95": 12.6,
            "secao-120": 14.1,
            "secao-150": 16,
            "secao-185": 17.5,
            "secao-240": 20
        }
        dnominal = tabelaDnominal[secaocabo] || dnominal;
    }
    else if (condutor === "sin-bi"){
        const tabelaDnominal ={
            "secao-1.5": 1.5,
            "secao-2.5": 1.9,
            "secao-4": 2.4,
            "secao-6": 3,
            "secao-10": 3.9,
            "secao-16": 5.5,
            "secao-25": 6.2,
            "secao-35": 8.2,
            "secao-50": 9.6,
            "secao-70": 11.3,
            "secao-95": 13,
            "secao-120": 14.8,
            "secao-150": 16.6,
            "secao-185": 18.1,
            "secao-240": 21
        }
        dnominal = tabelaDnominal[secaocabo] || dnominal;
    }
    else if (condutor === "sin-tri"){
        const tabelaDnominal ={
            "secao-1.5": 1.5,
            "secao-2.5": 1.9,
            "secao-4": 2.4,
            "secao-6": 3,
            "secao-10": 3.9,
            "secao-16": 5.5,
            "secao-25": 6.2,
            "secao-35": 8.2,
            "secao-50": 9.6,
            "secao-70": 11.3,
            "secao-95": 13,
            "secao-120": 14.8,
            "secao-150": 16.6,
            "secao-185": 18.1,
            "secao-240": 21
        }
        dnominal = tabelaDnominal[secaocabo] || dnominal;
    }
    else if (condutor === "sin-tetra"){
        const tabelaDnominal ={
            "secao-1.5": 1.5,
            "secao-2.5": 1.9,
            "secao-4": 2.4,
            "secao-6": 3,
            "secao-10": 3.9,
            "secao-16": 5.5,
            "secao-25": 6.2,
            "secao-35": 8.2,
            "secao-50": 9.6,
            "secao-70": 11.3,
            "secao-95": 13,
            "secao-120": 14.8,
            "secao-150": 16.6,
            "secao-185": 18.1,
            "secao-240": 21
        }
        dnominal = tabelaDnominal[secaocabo] || dnominal;
    }
    else if (condutor === "gsette-uni"){
        const tabelaDnominal ={
            "secao-70": 10.9,
            "secao-95": 12.6,
            "secao-120": 14.1,
            "secao-150": 16,
            "secao-185": 17.5,
            "secao-240": 20
        }
        dnominal = tabelaDnominal[secaocabo] || dnominal;
    }
    else if (condutor === "gsette-tri"){
        const tabelaDnominal ={
            "secao-1.5": 1.5,
            "secao-2.5": 1.9,
            "secao-4": 2.4,
            "secao-6": 3,
            "secao-10": 3.9,
            "secao-16": 5.5,
            "secao-25": 6.2,
            "secao-35": 8.2,
            "secao-50": 9.2,
            "secao-70": 10.9,
            "secao-95": 12.6,
            "secao-120": 14.1,
            "secao-150": 16,
            "secao-185": 17.5,
            "secao-240": 20
        }
        dnominal = tabelaDnominal[secaocabo] || dnominal;
    }

    //Distãncia entre eixos dos condutores
    let distanciaEixos = 0;

    if (condutor === "afu-uni"){
        const tabelaIsolação ={
            "secao-1.5": 0.7 + 0.9,
            "secao-2.5": 0.7 + 0.9,
            "secao-4": 0.7 + 0.9,
            "secao-6": 0.7 + 0.9,
            "secao-10": 0.7 + 1,
            "secao-16": 0.7 + 1,
            "secao-25": 0.9 + 1.1,
            "secao-35": 0.9 + 1.1,
            "secao-50": 1 + 1.2,
            "secao-70": 1.1 + 1.2,
            "secao-95": 1.1 + 1.3,
            "secao-120": 1.2 + 1.3,
            "secao-150": 1.4 + 1.4,
            "secao-185": 1.6 + 1.6,
            "secao-240": 1.7 + 1.7,
            "secao-300": 1.8 + 1.8,
            "secao-400": 2 + 2,
            "secao-500": 2.2 + 2.2
        };
        distanciaEixos = tabelaIsolação[secaocabo] + dnominal || distanciaEixos;
    }
    if (condutor === "afu-bi"){
        const tabelaIsolação ={
            "secao-1.5": 0.7,
            "secao-2.5": 0.7,
            "secao-4": 0.7,
            "secao-6": 0.7,
            "secao-10": 0.7,
            "secao-16": 0.7,
            "secao-25": 0.9,
            "secao-35": 0.9
        };
        distanciaEixos = tabelaIsolação[secaocabo] + dnominal || distanciaEixos;
    }
    else if (condutor === "afu-tri"){
        const tabelaIsolação ={
            "secao-1.5": 0.7,
            "secao-2.5": 0.7,
            "secao-4": 0.7,
            "secao-6": 0.7,
            "secao-10": 0.7,
            "secao-16": 0.7,
            "secao-25": 0.9,
            "secao-35": 0.9,
            "secao-50": 1,
            "secao-70": 1.1,
            "secao-95": 1.1,
            "secao-120": 1.2,
            "secao-150": 1.4,
            "secao-185": 1.6,
            "secao-240": 1.7
        };
        distanciaEixos = tabelaIsolação[secaocabo] + dnominal || distanciaEixos;
    }
    else if (condutor === "afu-tetra"){
        const tabelaIsolação ={
            "secao-1.5": 0.7,
            "secao-2.5": 0.7,
            "secao-4": 0.7,
            "secao-6": 0.7,
            "secao-10": 0.7,
            "secao-16": 0.7,
            "secao-25": 0.9,
            "secao-35": 0.9,
            "secao-50": 1,
            "secao-70": 1.1,
            "secao-95": 1.1,
            "secao-120": 1.2,
            "secao-150": 1.4,
            "secao-185": 1.6,
            "secao-240": 1.7
        };
        distanciaEixos = tabelaIsolação[secaocabo] + dnominal || distanciaEixos;
    }
    else if (condutor === "sin-uni"){
        const tabelaIsolação ={
            "secao-1.5": 0.8 + 0.9,
            "secao-2.5": 0.8 + 0.9,
            "secao-4": 1 + 1,
            "secao-6": 1 + 1,
            "secao-10": 1 + 1,
            "secao-16": 1 + 1,
            "secao-25": 1.2 + 1.1,
            "secao-35": 1.2 + 1.1,
            "secao-50": 1.4 + 1.2,
            "secao-70": 1.4 + 1.2,
            "secao-95": 1.6 + 1.3,
            "secao-120": 1.6 + 1.3,
            "secao-150": 1.8 + 1.4,
            "secao-185": 2 + 1.5,
            "secao-240": 2.2 + 1.6
        };
        distanciaEixos = tabelaIsolação[secaocabo] + dnominal || distanciaEixos;
    }
    else if (condutor === "sin-bi"){
        const tabelaIsolação ={
            "secao-1.5": 0.8,
            "secao-2.5": 0.8,
            "secao-4": 1,
            "secao-6": 1,
            "secao-10": 1,
            "secao-16": 1,
            "secao-25": 1.2,
            "secao-35": 1.2,
            "secao-50": 1.4,
            "secao-70": 1.4,
            "secao-95": 1.6 ,
            "secao-120": 1.6 ,
            "secao-150": 1.8,
            "secao-185": 2,
            "secao-240": 2.2
        };
        distanciaEixos = tabelaIsolação[secaocabo] + dnominal || distanciaEixos;
    }
    else if (condutor === "sin-tri"){
        const tabelaIsolação ={
            "secao-1.5": 0.8,
            "secao-2.5": 0.8,
            "secao-4": 1,
            "secao-6": 1,
            "secao-10": 1,
            "secao-16": 1,
            "secao-25": 1.2,
            "secao-35": 1.2,
            "secao-50": 1.4,
            "secao-70": 1.4,
            "secao-95": 1.6,
            "secao-120": 1.6,
            "secao-150": 1.8,
            "secao-185": 2,
            "secao-240": 2.2
        };
        distanciaEixos = tabelaIsolação[secaocabo] + dnominal || distanciaEixos;
    }
    else if (condutor === "sin-tetra"){
        const tabelaIsolação ={
            "secao-1.5": 0.8,
            "secao-2.5": 0.8,
            "secao-4": 1,
            "secao-6": 1,
            "secao-10": 1,
            "secao-16": 1,
            "secao-25": 1.2,
            "secao-35": 1.2,
            "secao-50": 1.4,
            "secao-70": 1.4,
            "secao-95": 1.6,
            "secao-120": 1.6 ,
            "secao-150": 1.8,
            "secao-185": 2,
            "secao-240": 2.2
        };
        distanciaEixos = tabelaIsolação[secaocabo] + dnominal || distanciaEixos;
    }
    else if (condutor === "gsette-uni"){
        const tabelaIsolação ={
            "secao-70": 1.4 + 1.9,
            "secao-95": 1.6 + 2,
            "secao-120": 1.6 + 2.2,
            "secao-150": 1.8 + 2.3,
            "secao-185": 2 + 2.5,
            "secao-240": 2.2 + 2.7
        };
        distanciaEixos = tabelaIsolação[secaocabo] + dnominal || distanciaEixos;
    }
    else if (condutor === "gsette-tri"){
        const tabelaIsolação ={
            "secao-1.5": 0.7,
            "secao-2.5": 0.7,
            "secao-4": 0.7,
            "secao-6": 0.7,
            "secao-10": 0.7,
            "secao-16": 0.7,
            "secao-25": 0.9,
            "secao-35": 0.9,
            "secao-50": 1,
            "secao-70": 1.1,
            "secao-95": 1.1,
            "secao-120": 1.2,
            "secao-150": 1.4,
            "secao-185": 1.6,
            "secao-240": 1.7
        };
        distanciaEixos = tabelaIsolação[secaocabo] + dnominal || distanciaEixos;
    }

    //diametro externo dos condutores em mm
    let dexterno = 0;

    if (condutor === "afu-uni"){
        const tabelaDexterno ={
            "secao-1.5": 4.8,
            "secao-2.5": 5.2,
            "secao-4": 5.7,
            "secao-6": 6.2,
            "secao-10": 7.4,
            "secao-16": 9,
            "secao-25": 10.3,
            "secao-35": 12.4,
            "secao-50": 13.8,
            "secao-70": 15.7,
            "secao-95": 17.5,
            "secao-120": 19.2,
            "secao-150": 21.7,
            "secao-185": 23.6,
            "secao-240": 26.6,
            "secao-300": 30.6,
            "secao-400": 34.3,
            "secao-500": 38.6
        };
        dexterno = tabelaDexterno[secaocabo] || dexterno;
    }
    else if (condutor === "afu-bi"){
        const tabelaDexterno ={
            "secao-1.5": 8.7,
            "secao-2.5": 9.6,
            "secao-4": 10.6,
            "secao-6": 11.7,
            "secao-10": 14.4,
            "secao-16": 17.5,
            "secao-25": 19.7,
            "secao-35": 23.8
        };
        dexterno = tabelaDexterno[secaocabo] || dexterno;
    }
    else if (condutor === "afu-tri"){
        const tabelaDexterno ={
            "secao-1.5": 9.2,
            "secao-2.5": 10.1,
            "secao-4": 11.2,
            "secao-6": 12.8,
            "secao-10": 15.2,
            "secao-16": 18.6,
            "secao-25": 21,
            "secao-35": 25.5,
            "secao-50": 29.1,
            "secao-70": 35.5,
            "secao-95": 37.3,
            "secao-120": 41.1,
            "secao-150": 47.1,
            "secao-185": 51.4,
            "secao-240": 57.8
        };
        dexterno = tabelaDexterno[secaocabo] || dexterno;
    }
    else if (condutor === "afu-tetra"){
        const tabelaDexterno ={
            "secao-1.5": 10,
            "secao-2.5": 11,
            "secao-4": 12.2,
            "secao-6": 13.9,
            "secao-10": 16.8,
            "secao-16": 21.6,
            "secao-25": 24.9,
            "secao-35": 30.5,
            "secao-50": 32.3,
            "secao-70": 37.1,
            "secao-95": 41.4,
            "secao-120": 46.4,
            "secao-150": 52.2,
            "secao-185": 57.2,
            "secao-240": 64.7
        };
        dexterno = tabelaDexterno[secaocabo] || dexterno;
    }
    else if (condutor === "sin-uni"){
        const tabelaDexterno ={
            "secao-1.5": 5,
            "secao-2.5": 5.4,
            "secao-4": 6.5,
            "secao-6": 7.1,
            "secao-10": 8,
            "secao-16": 9.6,
            "secao-25": 11,
            "secao-35": 13.1,
            "secao-50": 14.7,
            "secao-70": 16.4,
            "secao-95": 18.7,
            "secao-120": 21.1,
            "secao-150": 22.7,
            "secao-185": 24.8,
            "secao-240": 29.1
        };
        dexterno = tabelaDexterno[secaocabo] || dexterno;
    }
    else if (condutor === "sin-bi"){
        const tabelaDexterno ={
            "secao-1.5": 8.6,
            "secao-2.5": 9.7,
            "secao-4": 11.5,
            "secao-6": 12.8,
            "secao-10": 14.7,
            "secao-16": 18.3,
            "secao-25": 20.7,
            "secao-35": 26.3,
            "secao-50": 30.1,
            "secao-70": 33.8,
            "secao-95": 38.2,
            "secao-120": 42,
            "secao-150": 46.5,
            "secao-185": 51.1,
            "secao-240": 57.9
        };
        dexterno = tabelaDexterno[secaocabo] || dexterno;
    }
    else if (condutor === "sin-tri"){
        const tabelaDexterno ={
            "secao-1.5": 9.3,
            "secao-2.5": 10.2,
            "secao-4": 12.4,
            "secao-6": 13.6,
            "secao-10": 15.8,
            "secao-16": 19.4,
            "secao-25": 22,
            "secao-35": 27.4,
            "secao-50": 32.1,
            "secao-70": 36.3,
            "secao-95": 41.1,
            "secao-120": 45.2,
            "secao-150": 49.8,
            "secao-185": 54.9,
            "secao-240": 62.2
        };
        dexterno = tabelaDexterno[secaocabo] || dexterno;
    }
    else if (condutor === "sin-tetra"){
        const tabelaDexterno ={
            "secao-1.5": 10.4,
            "secao-2.5": 11.5,
            "secao-4": 14.1,
            "secao-6": 15.4,
            "secao-10": 18.4,
            "secao-16": 22.9,
            "secao-25": 25.9,
            "secao-35": 31,
            "secao-50": 35.6,
            "secao-70": 40.3,
            "secao-95": 45.6,
            "secao-120": 50.5,
            "secao-150": 55.9,
            "secao-185": 61.1,
            "secao-240": 69.3
        };
        dexterno = tabelaDexterno[secaocabo] || dexterno;
    }
    else if (condutor === "gsette-uni"){
        const tabelaDexterno ={
            "secao-70": 19.5,
            "secao-95": 21.2,
            "secao-120": 23.2,
            "secao-150": 25.8,
            "secao-185": 27.8,
            "secao-240": 31.2
        };
        dexterno = tabelaDexterno[secaocabo] || dexterno;
    }
    else if (condutor === "gsette-tri"){
        const tabelaDexterno ={
            "secao-1.5": 12.2,
            "secao-2.5": 13.2,
            "secao-4": 14.3,
            "secao-6": 15.6,
            "secao-10": 17.9,
            "secao-16": 21.5,
            "secao-25": 24.1,
            "secao-35": 29.4,
            "secao-50": 32.6,
            "secao-70": 38.1,
            "secao-95": 42.6,
            "secao-120": 46.4,
            "secao-150": 53.2,
            "secao-185": 57.5,
            "secao-240": 64.5
        };
        dexterno = tabelaDexterno[secaocabo] || dexterno;
    }

    //RESISTÊNCIA EM CORRENTE CONTÍNUA A 20°C  R'
    let rcc = 0;

    if (condutor === "afu-uni"){
        const tabelaRcc ={
            "secao-1.5": 13.3,
            "secao-2.5": 7.98,
            "secao-4": 4.95,
            "secao-6": 3.3,
            "secao-10": 1.91,
            "secao-16": 1.21,
            "secao-25": 0.78,
            "secao-35": 0.554,
            "secao-50": 0.386,
            "secao-70": 0.272,
            "secao-95": 0.202,
            "secao-120": 0.161,
            "secao-150": 0.129,
            "secao-185": 0.106,
            "secao-240": 0.08,
            "secao-300": 0.064,
            "secao-400": 0.048,
            "secao-500": 0.038
        };
        rcc = tabelaRcc[secaocabo] || rcc;
    }
    else if (condutor === "afu-bi"){
        const tabelaRcc ={
            "secao-1.5": 13.3,
            "secao-2.5": 7.98,
            "secao-4": 4.95,
            "secao-6": 3.3,
            "secao-10": 1.91,
            "secao-16": 1.21,
            "secao-25": 0.78,
            "secao-35": 0.554
        };
        rcc = tabelaRcc[secaocabo] || rcc;
    } 
    else if (condutor === "afu-tri" || condutor === "afu-tetra" || condutor === "sin-uni" || condutor === "sin-bi" || condutor === "sin-tri" || condutor === "sin-tetra" || condutor === "gsette-uni" || condutor === "gsette-tri"){
        const tabelaRcc ={
            "secao-1.5": 13.3,
            "secao-2.5": 7.98,
            "secao-4": 4.95,
            "secao-6": 3.3,
            "secao-10": 1.91,
            "secao-16": 1.21,
            "secao-25": 0.78,
            "secao-35": 0.554,
            "secao-50": 0.386,
            "secao-70": 0.272,
            "secao-95": 0.202,
            "secao-120": 0.161,
            "secao-150": 0.129,
            "secao-185": 0.106,
            "secao-240": 0.08
        };
        rcc = tabelaRcc[secaocabo] || rcc;
    }

    //Fator K (tabela 37)
    let fatorK = 143;

    const secaomenorigual300 = ["secao-1.5", "secao-2.5", "secao-4", "secao-6", "secao-10", "secao-16", "secao-25", "secao-35", "secao-50", "secao-70", "secao-95", "secao-120", "secao-150", "secao-185", "secao-240", "secao-300"];
    const secaomaior300 = ["secao-400", "secao-500"];

    if (tempisolacao === 70){
        if (materialcabo === "cabo-cobre"){
            if (secaomenorigual300.includes(secaocabo)){
                fatorK = 115;
            }
            else if (secaomaior300.includes(secaocabo)){
                fatorK = 103;
            }
        }
        else if (materialcabo === "cabo-alum"){
            if (secaomenorigual300.includes(secaocabo)){
                fatorK = 76;
            }
            else if (secaomaior300.includes(secaocabo)){
                fatorK = 68;
            }
        }
    }
    else if (tempisolacao === 90){
        if (materialcabo === "cabo-cobre"){
            fatorK = 143;
        }
        else if (materialcabo === "cabo-alum"){
            fatorK = 94;
        }
    }

    //temperatura final no condutor
    let tempfinalcondutor = 250;

    if(tempisolacao === 70){
        if(secaomenorigual300.includes(secaocabo)){
            tempfinalcondutor = 160;
        }
        else if(secaomaior300.includes(secaocabo)){
            tempfinalcondutor = 140;
        }
    }
    else if (tempisolacao === 90){
        tempfinalcondutor = 250;        
    }

    //argumento da função de Bessel (Xs²)
    let argumentoBessel = 0;

    argumentoBessel = ((8 * Math.PI * frequencia) / rcc) * (10 ** -4);

    //RESISTÊNCIA EM CORRENTE CONTÍNUA DO CONDUTOR NA TEMPERATURA MÁXIMA DE OPERAÇÃO (Ω/km) 
    let rccfinal = 0;

    rccfinal = rcc * (1 + (alpha20 * (tempisolacao - 20)));

    //FATOR DE EFEITO PELICULAR Ys
    let Ys = 0;

    Ys = ((argumentoBessel * argumentoBessel) / (192 + (0.8 * (argumentoBessel * argumentoBessel)))) / (cabosparalelos * cabosparalelos);
    
    //ARGUMENTO DA FUNÇÃO DE BESSEL PARA O EFEITO DE PROXIMIDADE (Xp²)
    let Xp2 = 0;

    Xp2 = ((8 * Math.PI * frequencia) / rcc) * (10 ** -4) * kp;

    //FATOR DE EFEITO DE PROXIMIDADE Yp
    let Yp = 0;

    if (sistema === "bifasico"){
        Yp = ((Xp2 * Xp2) / (192 + (0.8 * (Xp2 * Xp2))) * ((dnominal / distanciaEixos) * (dnominal / distanciaEixos)) * 2.9) / cabosparalelos;
    }
    else if (sistema === "trifasico"){
        Yp = ((Xp2 * Xp2) / (192 + (0.8 * (Xp2 * Xp2))) * ((dnominal / distanciaEixos) * (dnominal / distanciaEixos))) * (0.312 * ((dnominal / distanciaEixos) * (dnominal / distanciaEixos)) + (1.18 / (((Xp2 * Xp2) / (192 + (0.8 * (Xp2 * Xp2)))) + 0.27))) / cabosparalelos;
    }

    //Distancia média geométrica GMD
    let GMD = distanciaEixos;

    //Indutância L (mH/km)
    let Indutancia = 0;

    Indutancia = 0.05 + 0.2 * Math.log((2 * GMD) / dnominal);

    //tipo de isolação do cabo
    let tipoisolacao = "HEPR";

    if(tempisolacao === 70){
        tipoisolacao = "PVC";
    }
    else if(tempisolacao === 90){
        tipoisolacao = "HEPR";
    }

    //CORRENTE CORRIGIDA
    let Icorrigida = 0;

    Icorrigida = correnteNominal / (calresistermicasolo * caltemperatura * calfatoragrupamento);

    //RESISTÊNCIA DO CABO (Ω/km)
    let resistenciadoCabo = 0;

    resistenciadoCabo = (rccfinal * (1 + Ys + Yp)) / cabosparalelos;

    //REATÂNCIA DO CABO (Ω/km)
    let reatanciadoCabo = 0;

    reatanciadoCabo = 2 * Math.PI * frequencia * 0.001 * Indutancia;

    //QUEDA TENSÃO CALCULADA EM REGIME
    let quedaTensaoCalRegime = 0;
    let quedaTensaoCalPartida = 0;

    if (tipocorrente === "ca"){
        if (sistema === "trifasico"){
            quedaTensaoCalRegime = (Math.sqrt(3) * (resistenciadoCabo * fatorpotencia + reatanciadoCabo * (Math.sqrt(1 - Math.pow(fatorpotencia, 2)))) * (comprimentocircuito / 1000) * correnteNominal) / tensao * 100;
            //quedaTensaoCalRegime = ((Math.sqrt(3) * ((resistenciadoCabo * fatorpotencia) + (Math.sqrt(1 - (fatorpotencia * fatorpotencia)) * reatanciadoCabo)) * (comprimentocircuito / 1000) * correnteNominal) / tensao) * 100;
            quedaTensaoCalPartida = quedaTensaoCalRegime;
        }
        else if (sistema === "bifasico"){
            quedaTensaoCalRegime = (2 * (resistenciadoCabo * fatorpotencia + reatanciadoCabo * (Math.sqrt(1 - Math.pow(fatorpotencia, 2)))) * (comprimentocircuito / 1000) * correnteNominal) / tensao * 100;
            //quedaTensaoCalRegime = ((2 * ((resistenciadoCabo * fatorpotencia) + (Math.sqrt(1 - (fatorpotencia * fatorpotencia)) * reatanciadoCabo)) * (comprimentocircuito / 1000) * correnteNominal) / tensao) * 100;
            quedaTensaoCalPartida = quedaTensaoCalRegime;
        }
    }
    else if (tipocorrente === "cc"){
        quedaTensaoCalRegime = 2 * rccfinal * correnteNominal * (comprimentocircuito / 1000) / tensao * 100;
        quedaTensaoCalPartida = quedaTensaoCalRegime;
    }

    //CORRENTE CURTO SIMÉTRICA
    let correnteCurto = 0;

    correnteCurto = curtocircuito / Math.sqrt (((1 / (Math.sqrt(1 + (21 * 21)))) + ((resistenciadoCabo * comprimentocircuito) / ((tensao / Math.sqrt(3)) / curtocircuito))) * ((1 / (Math.sqrt(1 + (21 * 21)))) + ((resistenciadoCabo * comprimentocircuito) / ((tensao / Math.sqrt(3)) / curtocircuito))) + ((21 / (Math.sqrt(1 + (21 * 21)))) + ((reatanciadoCabo * comprimentocircuito) / ((tensao / Math.sqrt(3)) / curtocircuito))) * ((21 / (Math.sqrt(1 + (21 * 21)))) + ((reatanciadoCabo * comprimentocircuito) / ((tensao / Math.sqrt(3)) / curtocircuito))));
    
    //SEÇÃO MÍNIMA PARA CURTO-CIRCUITO
    let secaoMinimaCurto = 0;

    secaoMinimaCurto = (correnteCurto * 1000 * Math.sqrt(tempcurto)) / fatorK;



    //Escritas corretas nos calculos
    let escritaTipocarga = "ALIM";

    if (tipocarga === "alimentador"){
        escritaTipocarga = "ALIM";
    }
    else if (tipocarga === "partida_direta"){
        escritaTipocarga = "M";
    }
    else if (tipocarga === "soft_starter"){
        escritaTipocarga = "SS";
    }
    else if (tipocarga === "inversor_freq"){
        escritaTipocarga = "IFM";
    }

    let tipoCorrente = "CA";

    if (tipocorrente === "cc"){
        tipoCorrente = "CC";
    }
    else if (tipocorrente === "ca"){
        tipoCorrente = "CA";
    }

    let Sistema = "TRIFÁSICO";

    if (sistema === "bifasico"){
        Sistema = "BIFÁSICO";
    }
    else if (sistema === "trifasico"){
        Sistema = "TRIFÁSICO";
    }

    let resistividadeSolo = resistermicasolo.replace("resistividade-term-solo", "");

    let secaoCondutor = secaocabo.replace("secao-", "");

    let escritaCondutor = "";

    if (condutor === "afu-uni" || condutor === "sin-uni" || condutor === "gsette-uni"){
        escritaCondutor = "1";
    }
    else if (condutor === "afu-bi" || condutor === "sin-bi"){
        escritaCondutor = "2";
    }
    else if (condutor === "afu-tri" || condutor === "sin-tri" || condutor === "gsette-tri"){
        escritaCondutor = "3";
    }
    else if (condutor === "afu-tetra" || condutor === "sin-tetra"){
        escritaCondutor = "4"
    }

    let resultadoCaboFase = "";

    if (condutor === "gsette-uni" || condutor === "gsette-tri"){
        if (secaocabo === "secao-1.5" || secaocabo === "secao-2.5" || secaocabo === "secao-4" || secaocabo === "secao-6" || secaocabo === "secao-10" || secaocabo === "secao-16"){
            resultadoCaboFase = `${cabosparalelos}x ${escritaCondutor}x${secaocabo.replace("secao-", "")}+${secaocabo.replace("secao-", "")}mm² ${tipoisolacao}`;
        }
        else if (secaocabo === "secao-25" || secaocabo === "secao-35"){
            resultadoCaboFase = `${cabosparalelos}x ${escritaCondutor}x${secaocabo.replace("secao-", "")}+16mm² ${tipoisolacao}`;
        }
        else if (secaocabo === "secao-50"){
            resultadoCaboFase = `${cabosparalelos}x ${escritaCondutor}x${secaocabo.replace("secao-", "")}+25mm² ${tipoisolacao}`;
        }
        else if (secaocabo === "secao-70"){
            resultadoCaboFase = `${cabosparalelos}x ${escritaCondutor}x${secaocabo.replace("secao-", "")}+35mm² ${tipoisolacao}`;
        }
        else if (secaocabo === "secao-95"){
            resultadoCaboFase = `${cabosparalelos}x ${escritaCondutor}x${secaocabo.replace("secao-", "")}+50mm² ${tipoisolacao}`;
        }
        else if (secaocabo === "secao-120"){
            resultadoCaboFase = `${cabosparalelos}x ${escritaCondutor}x${secaocabo.replace("secao-", "")}+70mm² ${tipoisolacao}`;
        }
        else if (secaocabo === "secao-150" || secaocabo === "secao-185"){
            resultadoCaboFase = `${cabosparalelos}x ${escritaCondutor}x${secaocabo.replace("secao-", "")}+95mm² ${tipoisolacao}`;
        }
        else if (secaocabo === "secao-240"){
            resultadoCaboFase = `${cabosparalelos}x ${escritaCondutor}x${secaocabo.replace("secao-", "")}+120mm² ${tipoisolacao}`;
        }
    }
    else {
        resultadoCaboFase = `${cabosparalelos}x ${escritaCondutor}x${secaocabo.replace("secao-", "")}mm² ${tipoisolacao}`;
    }

    let resultadoCaboTerra = "";

    if (condutor === "afu-uni" || condutor === "sin-uni" || condutor === "gsette-uni"){
        if (mesmoCaboTerra === "sim"){
            resultadoCaboTerra = `${secaocabo.replace("secao-", "")}mm² ${tipoisolacao}`;
        }
        else{
            if (secaocabo === "secao-1.5" || secaocabo === "secao-2.5" || secaocabo === "secao-4" || secaocabo === "secao-6" || secaocabo === "secao-10" || secaocabo === "secao-16"){
                resultadoCaboTerra = `${secaocabo.replace("secao-", "")}mm² ${tipoisolacao}`;
            }
            else if (secaocabo === "secao-25" || secaocabo === "secao-35"){
                resultadoCaboTerra = `16mm² ${tipoisolacao}`;
            }
            else if (secaocabo === "secao-50"){
                resultadoCaboTerra = `25mm² ${tipoisolacao}`;
            }
            else if (secaocabo === "secao-70"){
                resultadoCaboTerra = `35mm² ${tipoisolacao}`;
            }
            else if (secaocabo === "secao-95"){
                resultadoCaboTerra = `50mm² ${tipoisolacao}`;
            }
            else if (secaocabo === "secao-120"){
                resultadoCaboTerra = `70mm² ${tipoisolacao}`;
            }
            else if (secaocabo === "secao-150" || secaocabo === "secao-185"){
                resultadoCaboTerra = `95mm² ${tipoisolacao}`;
            }
            else if (secaocabo === "secao-240"){
                resultadoCaboTerra = `120mm² ${tipoisolacao}`;
            }
            else if (secaocabo === "secao-300"){
                resultadoCaboTerra = `150mm² ${tipoisolacao}`;
            }
        }
    }

    
        




    //STATUS TABELAS

    let statusCapacidade = "N/A";
    let statusQueda = "N/A";
    let statusCurto = "N/A";
    let classeStatus1 = "";
    let classeStatus2 = "";
    let classeStatus3 = "";

    if (capcondutor >= Icorrigida){
        statusCapacidade = "OK";
        classeStatus1 = "status-aprovado";
    }
    else{
        statusCapacidade = "ERRO";
        classeStatus1 = "status-reprovado";
    }

    if (quedaTensaoCalRegime < quedaTensaoRegime){
        statusQueda = "OK";
        classeStatus2 = "status-aprovado";
    }
    else{
        statusQueda = "ERRO";
        classeStatus2 = "status-reprovado";
    }

    if (secaoMinimaCurto <= secaoCondutor){
        statusCurto = "OK";
        classeStatus3 = "status-aprovado";
    }
    else{
        statusCurto = "ERRO";
        classeStatus3 = "status-reprovado";
    }


    return {
        tag: tagcircuito,
        tipodecarga: escritaTipocarga,
        potencia: potencia,
        tipodecorrente: tipoCorrente,
        tensao: tensao,
        sistemacircuito: Sistema,
        numerodecabosporfase: cabosparalelos,
        isolacaodocabo: tipoisolacao,
        fatordepotencia: fatorpotencia,
        fatorpotenciapart: fatorpotenciaPart,
        rendimento: rendimento,
        ipin: ipinominal,
        correntenom: correnteNominal.toFixed(2),
        metododeInstalacao: maninst,
        resistividadeTermSolo: resistividadeSolo,
        fatorResistividadeSolo: calresistermicasolo,
        fatorTemperatura: caltemperatura,
        fatorAgrupamento: calfatoragrupamento,
        correnteCorrigida: Icorrigida.toFixed(2),
        secaoAdotada: secaoCondutor,
        capacidadeConducao: capcondutor,
        Status1: statusCapacidade,
        fundoStatus1: classeStatus1,
        fundoStatus2: classeStatus2,
        fundoStatus3: classeStatus3,
        resistenciaCabo: resistenciadoCabo.toFixed(3),
        reatanciaCabo: reatanciadoCabo.toFixed(3),
        comprimentoCircuito: comprimentocircuito,
        quedaTensaoAdmissivelRegime: quedaTensaoRegime,
        quedaTensaoAdmissivelPartida: quedaTensaoPartida,
        quedaTensaoCalculadaRegime: quedaTensaoCalRegime.toFixed(2),
        quedaTensaoCalculadaPartida: quedaTensaoCalPartida.toFixed(2),
        Status2: statusQueda,
        correnteCurtoSimetrica: correnteCurto.toFixed(3),
        tempoCurtoCircuito: tempcurto.toFixed(3),
        temperaturaMaxCurtoCircuito: tempfinalcondutor,
        temperaturaMaxServicoContinuo: tempisolacao,
        secaoMinimaCurtoCircuito: secaoMinimaCurto.toFixed(3),
        Status3: statusCurto,
        caboDimenssionado: resultadoCaboFase,
        caboTerraDimenssionado: resultadoCaboTerra,
    };
}