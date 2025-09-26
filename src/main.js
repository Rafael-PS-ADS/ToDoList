let tarefas = JSON.parse(localStorage.getItem('tarefas')) || [];
let tarefaSelecionada = null;
let acaoAtual = '';

function atualizarRelogio() {
    const agora = new Date();
    const horas = agora.getHours().toString().padStart(2, '0');
    const minutos = agora.getMinutes().toString().padStart(2, '0');
    const segundos = agora.getSeconds().toString().padStart(2, '0');
    const relogioElement = document.getElementById('relogio');
    relogioElement.textContent = horas + ':' + minutos + ':' + segundos;
}

function carregarTarefas(filtro = 'todas') {
    const tabelaTarefas = document.getElementById('tabelaTarefas');
    let tarefasFiltradas = tarefas;
    if (filtro === 'pendente') {
        tarefasFiltradas = tarefas.filter(function(tarefa) {
            return tarefa.status === 'Pendente';
        });
    } else if (filtro === 'concluida') {
        tarefasFiltradas = tarefas.filter(function(tarefa) {
            return tarefa.status === 'Concluída';
        });
    }
    tabelaTarefas.innerHTML = '';
    if (tarefasFiltradas.length === 0) {
        tabelaTarefas.innerHTML = '<tr><td colspan="5" class="p-2 text-center">Nenhuma tarefa encontrada</td></tr>';
        return;
    }
    tarefasFiltradas.forEach(function(tarefa, index) {
        const tr = document.createElement('tr');
        tr.className = 'border-b';
        const data = new Date(tarefa.dataCriacao);
        const dataFormatada = data.toLocaleString('pt-BR');
        tr.innerHTML = `
            <td class="p-2">${tarefa.titulo}</td>
            <td class="p-2">${tarefa.descricao}</td>
            <td class="p-2">${dataFormatada}</td>
            <td class="p-2">
                <span class="px-2 py-1 rounded text-xs ${
                    tarefa.status === 'Pendente' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                }">
                    ${tarefa.status}
                </span>
            </td>
            <td class="p-2">
                ${tarefa.status === 'Pendente' ? 
                    `<button onclick="prepararConclusao(${index})" class="bg-green-500 text-white px-2 py-1 rounded text-xs mr-1">
                        Concluir
                    </button>` : ''
                }
                <button onclick="prepararExclusao(${index})" class="bg-red-500 text-white px-2 py-1 rounded text-xs">
                    Excluir
                </button>
            </td>
        `;
        tabelaTarefas.appendChild(tr);
    });
}

function salvarTarefas() {
    localStorage.setItem('tarefas', JSON.stringify(tarefas));
}

function abrirModalNovaTarefa() {
    document.getElementById('modalNovaTarefa').classList.remove('hidden');
    document.getElementById('modalNovaTarefa').classList.add('flex');
}

function fecharModalNovaTarefa() {
    document.getElementById('modalNovaTarefa').classList.add('hidden');
    document.getElementById('modalNovaTarefa').classList.remove('flex');
    document.getElementById('formNovaTarefa').reset();
}

function abrirModalConfirmacao(mensagem) {
    document.getElementById('mensagemConfirmacao').textContent = mensagem;
    document.getElementById('modalConfirmacao').classList.remove('hidden');
    document.getElementById('modalConfirmacao').classList.add('flex');
}

function fecharModalConfirmacao() {
    document.getElementById('modalConfirmacao').classList.add('hidden');
    document.getElementById('modalConfirmacao').classList.remove('flex');
    tarefaSelecionada = null;
    acaoAtual = '';
}

function adicionarTarefa(titulo, descricao) {
    const novaTarefa = {
        titulo: titulo,
        descricao: descricao,
        dataCriacao: new Date().toISOString(),
        status: 'Pendente'
    };
    tarefas.push(novaTarefa);
    salvarTarefas();
    carregarTarefas();
}

function prepararExclusao(index) {
    tarefaSelecionada = index;
    acaoAtual = 'excluir';
    abrirModalConfirmacao('Deseja realmente excluir esta tarefa?');
}

function prepararConclusao(index) {
    tarefaSelecionada = index;
    acaoAtual = 'concluir';
    abrirModalConfirmacao('Deseja realmente concluir esta tarefa?');
}

function confirmarAcao() {
    if (acaoAtual === 'excluir') {
        tarefas.splice(tarefaSelecionada, 1);
    } else if (acaoAtual === 'concluir') {
        tarefas[tarefaSelecionada].status = 'Concluída';
    }
    salvarTarefas();
    carregarTarefas();
    fecharModalConfirmacao();
}

document.addEventListener('DOMContentLoaded', function() {
    atualizarRelogio();
    setInterval(atualizarRelogio, 1000);
    carregarTarefas();
    document.getElementById('novaTarefaBtn').addEventListener('click', abrirModalNovaTarefa);
    document.getElementById('cancelarNovaTarefa').addEventListener('click', fecharModalNovaTarefa);
    document.getElementById('formNovaTarefa').addEventListener('submit', function(e) {
        e.preventDefault();
        const titulo = document.getElementById('tituloTarefa').value;
        const descricao = document.getElementById('descricaoTarefa').value;
        adicionarTarefa(titulo, descricao);
        fecharModalNovaTarefa();
    });
    document.getElementById('cancelarAcao').addEventListener('click', fecharModalConfirmacao);
    document.getElementById('confirmarAcao').addEventListener('click', confirmarAcao);
    document.querySelectorAll('.filtro-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
            const filtro = this.getAttribute('data-filtro');
            carregarTarefas(filtro);
        });
    });
    document.getElementById('modalNovaTarefa').addEventListener('click', function(e) {
        if (e.target === this) {
            fecharModalNovaTarefa();
        }
    });
    document.getElementById('modalConfirmacao').addEventListener('click', function(e) {
        if (e.target === this) {
            fecharModalConfirmacao();
        }
    });
});

window.prepararExclusao = prepararExclusao;
window.prepararConclusao = prepararConclusao;
