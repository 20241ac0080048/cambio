// Configuração da sua API Key fornecida
const API_KEY = 'daab9506bb092662162f7fac';
const BASE_URL = `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/USD`;

// Seletores do HTML
const amountInput = document.getElementById('amount');
const fromSelect = document.getElementById('fromCurrency');
const toSelect = document.getElementById('toCurrency');
const convertBtn = document.getElementById('convertBtn');
const swapBtn = document.getElementById('swapBtn');
const resultContainer = document.getElementById('resultContainer');
const finalValueText = document.getElementById('finalValue');
const exchangeRateText = document.getElementById('exchangeRateText');
const btnText = document.getElementById('btnText');
const loader = document.getElementById('loader');

// Hacker Nível 3: Carregar preferências do LocalStorage
window.addEventListener('DOMContentLoaded', () => {
    const savedFrom = localStorage.getItem('fromCurrency');
    const savedTo = localStorage.getItem('toCurrency');
    if (savedFrom) fromSelect.value = savedFrom;
    if (savedTo) toSelect.value = savedTo;
});

// Função principal de conversão
async function performConversion() {
    const amount = parseFloat(amountInput.value);
    const from = fromSelect.value;
    const to = toSelect.value;

    // Validação de entrada (Fase 4 - UX)
    if (!amount || amount <= 0) {
        // Se o campo estiver vazio, não faz nada para não gastar API à toa
        return; 
    }

    // Feedback Visual: Ativar Loading
    btnText.classList.add('hidden');
    loader.classList.remove('hidden');
    convertBtn.disabled = true;

    try {
        const response = await fetch(BASE_URL);
        const data = await response.json();

        // Verificação de erro da API (Ex: Chave expirada ou inativa)
        if (data.result === "error") {
            if(data['error-type'] === "invalid-key") {
                alert("Erro: Sua chave da API é inválida ou expirou.");
            } else {
                alert("Erro na API: " + data['error-type']);
            }
            return;
        }

        if (data.result === "success") {
            // Na API V6, o objeto se chama conversion_rates
            const rates = data.conversion_rates;

            // Lógica Algorítmica (O Pulo do Gato - Cross Rate Math)
            // 1. Converter Moeda Origem para Dólar (Divisão)
            // 2. Converter Dólar para Moeda Destino (Multiplicação)
            const valueInUsd = amount / rates[from];
            const finalResult = valueInUsd * rates[to];

            // Formatação de UI (Intl.NumberFormat)
            const formatter = new Intl.NumberFormat(getLocale(to), {
                style: 'currency',
                currency: to
            });

            // Exibir o resultado formatado
            finalValueText.innerText = formatter.format(finalResult);
            
            // Exibir a taxa informativa (ex: 1 USD = 5.00 BRL)
            const rateToday = (rates[to] / rates[from]).toFixed(4);
            exchangeRateText.innerText = `1 ${from} = ${rateToday} ${to}`;
            
            // Mostrar o painel de resultado
            resultContainer.classList.remove('hidden');

            // Salvar no LocalStorage para a próxima vez
            localStorage.setItem('fromCurrency', from);
            localStorage.setItem('toCurrency', to);
        }

    } catch (error) {
        console.error("Erro de conexão:", error);
        alert("Não foi possível conectar aos servidores financeiros.");
    } finally {
        // Voltar o botão ao estado normal
        btnText.classList.remove('hidden');
        loader.classList.add('hidden');
        convertBtn.disabled = false;
    }
}

// Hacker Nível 1: Botão de Inverter Moedas
swapBtn.addEventListener('click', () => {
    const temp = fromSelect.value;
    fromSelect.value = toSelect.value;
    toSelect.value = temp;
    
    // Converte automaticamente ao inverter se houver valor
    if (amountInput.value > 0) performConversion();
});

// Hacker Nível 2: Reatividade Total (Tempo Real enquanto digita)
amountInput.addEventListener('input', () => {
    // Debounce: Espera 500ms após o usuário parar de digitar
    clearTimeout(window.conversionTimeout);
    
    if (amountInput.value > 0) {
        window.conversionTimeout = setTimeout(performConversion, 500);
    } else {
        resultContainer.classList.add('hidden');
    }
});

// Clique no botão Converter
convertBtn.addEventListener('click', performConversion);

// Função para formatar moedas de acordo com o país
function getLocale(currencyCode) {
    const locales = {
        'BRL': 'pt-BR',
        'USD': 'en-US',
        'EUR': 'de-DE',
        'GBP': 'en-GB',
        'JPY': 'ja-JP'
    };
    return locales[currencyCode] || 'en-US';
}