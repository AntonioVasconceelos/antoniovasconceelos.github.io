(() => {
  'use strict';
  // Proposed actions by form and attribute number; observed data stay in Firebase.
  const discrimination = (publico, via) => [
    'Fazer escuta sigilosa e revisar os relatos de discriminação deste formulário.',
    'Preservar a dignidade e a confiança no cuidado. Neste item, Sim é um alerta; não se busca elevar o percentual de Sim.',
    via, 'Iniciar em até 15 dias; revisar encaminhamentos em 30 dias.',
    'Ouvidoria e Núcleo de Segurança do Paciente, com apoio da liderança assistencial.',
    'Oferecer canal reservado a '+publico+', apurar sem identificar respondentes no painel, orientar a equipe e acompanhar as providências. Na próxima rodada, analisar relatos e conhecimento do canal separadamente.',
    'Horas das equipes envolvidas; orçamento adicional somente se necessário.'
  ];
  const plans = {
    acompanhante: {
      7: discrimination('acompanhantes','Unidades de internação e Ouvidoria.'),
      9: ['Melhorar a sinalização das rotas de acompanhantes.','Reduzir desorientação e pedidos de ajuda para encontrar serviços.','Entrada, elevadores, corredores e acessos aos setores.','Mapear em 15 dias; corrigir e testar as rotas prioritárias em até 45 dias.','Infraestrutura e Experiência do Paciente.','Percorrer as rotas com acompanhantes, testar a legibilidade e instalar sinalização de alto contraste; repetir o percurso sem ajuda após os ajustes.','Horas de vistoria e cotação de impressão/instalação.'],
      16: ['Padronizar a orientação ao acompanhante sobre o tratamento em casa.','Evitar dúvidas sobre medicação, cuidados e sinais de alerta após a alta.','Leitos de internação e ponto de alta.','Pilotar em 30 dias; revisar a adesão semanalmente no primeiro mês.','Enfermagem, equipe médica e Farmácia.','Usar roteiro escrito e pedir ao acompanhante que explique os cuidados com suas palavras; verificar o registro da orientação em amostra semanal.','Tempo da equipe e impressão de material simples.'],
      17: ['Entregar ao acompanhante instruções de retorno e encaminhamento na alta.','Evitar perda de seguimento por falta de data, local ou orientação sobre como agendar.','Unidades de internação e fluxo de alta.','Pilotar em até 30 dias; revisar os registros após quatro semanas.','Enfermagem, equipe médica e setor de agendamento.','Registrar serviço, prazo, local e contato; quando não houver data, indicar como agendar. Pedir ao acompanhante que repita o próximo passo e auditar o roteiro de alta.','Tempo das equipes; usar o material de alta já existente.']
    },
    idoso: {
      6: discrimination('pessoas idosas','Unidades de internação e Ouvidoria.'),
      10: ['Garantir disponibilidade e localização de cadeiras de rodas e macas.','Reduzir espera e evitar transferências improvisadas.','Portaria, internação e pontos de transporte interno.','Inventariar em 15 dias; testar o fluxo revisado em até 30 dias.','Gestão de Leitos, Hotelaria e Transporte Interno.','Definir pontos identificados, checar disponibilidade por turno e medir o tempo entre solicitação e entrega. Avaliar compra só se houver falta comprovada.','Horas de organização e manutenção; eventual compra sob cotação.'],
      16: ['Orientar a pessoa idosa, durante a internação, sobre como seguir o tratamento em casa.','Reduzir dúvidas sobre medicação, autocuidado e sinais de alerta.','No leito, em momento adequado de escuta.','Pilotar em 30 dias; avaliar compreensão semanalmente no primeiro mês.','Enfermagem, equipe médica e Farmácia.','Dar instruções em linguagem simples e letra legível. Pedir que a pessoa descreva os cuidados com suas palavras e registrar dúvidas que exigem novo ensino.','Horas da equipe e impressão em formato acessível.'],
      17: ['Confirmar com a pessoa idosa o próximo passo após a alta.','Evitar atrasos de retorno e interrupção do acompanhamento.','Na alta, com participação do acompanhante quando a pessoa concordar.','Pilotar em 30 dias; avaliar uma amostra de altas após quatro semanas.','Enfermagem, equipe médica e setor de agendamento.','Entregar data ou instrução de agendamento, local e contato em formato legível; pedir que a pessoa indique onde e quando pretende retornar.','Horas das equipes e impressão.']
    },
    profissional: {
      8: discrimination('profissionais','Unidades assistenciais, Ouvidoria e Educação Continuada.'),
      9: ['Oferecer orientação breve de saúde e autocuidado para pessoas idosas.','Reduzir dúvidas e aumentar a autonomia no cuidado.','Internação e pontos de orientação ao paciente.','Preparar roteiro em 15 dias; testar em até 30 dias.','Educação Continuada e equipe multiprofissional.','Realizar sessões curtas em linguagem simples, registrar alcance sem nomes no painel e checar compreensão de um tema por sessão.','Horas da equipe e material educativo existente.'],
      10: ['Implantar capacitação prática para cuidadores.','Ajudar o cuidador a executar orientações e reconhecer quando pedir ajuda.','Unidades de internação, antes da alta.','Pilotar em 30 dias; reavaliar em 60 dias.','Enfermagem, Fisioterapia e Educação Continuada.','Demonstrar cuidados pertinentes ao caso e pedir retorno demonstrativo; registrar se a orientação ocorreu e o que precisou ser reforçado.','Horas de treinamento e materiais já usados no setor.'],
      11: ['Validar o público do atributo no formulário e oferecer a capacitação correspondente.','O enunciado do BI diz “idosos profissionais”. Confirmar o sentido evita direcionar a ação ao público errado.','Educação Continuada e coordenação do Selo.','Validar em 15 dias; oferecer a primeira turma em até 45 dias.','Coordenação do Selo e Educação Continuada.','Conferir o instrumento original, mapear a oferta atual e publicar agenda por turno para o público confirmado; acompanhar participação e conhecimento.','Horas de planejamento e sala/material existente.'],
      15: ['Padronizar o acesso das equipes a cadeiras de rodas e macas.','Reduzir atrasos e transferências inseguras.','Postos, pontos de guarda e transporte interno.','Organizar em 30 dias e verificar por turno.','Gestão de Leitos, Hotelaria e Transporte Interno.','Publicar pontos de guarda e contato de acionamento; registrar indisponibilidade e tempo de resposta para dimensionar a necessidade.','Horas de organização; manutenção ou compra sob cotação.'],
      19: ['Tornar visível a atuação multiprofissional e o fluxo de acionamento.','Evitar que necessidades assistenciais fiquem sem encaminhamento ou seguimento.','Passagens de plantão e unidades de internação.','Testar em até 30 dias; revisar chamados em 60 dias.','Coordenação multiprofissional e lideranças dos setores.','Definir contatos e critérios de acionamento; revisar uma amostra de encaminhamentos para verificar registro, prazo e devolutiva.','Horas de alinhamento; sem compra prevista.'],
      20: ['Padronizar a avaliação multidimensional da pessoa idosa com o instrumento validado adotado pela unidade.','Identificar precocemente fragilidade, perda funcional e necessidades de apoio.','Internação, começando por uma unidade piloto.','Definir fluxo em 15 dias, pilotar em 30 e reavaliar em 60.','Coordenação multiprofissional, liderança de Enfermagem e Educação Continuada.','Treinar por turno, definir quem aplica e registra; acompanhar avaliações completas sobre internações elegíveis e repetir a pergunta com a equipe.','Horas de treinamento e eventual ajuste do prontuário, a estimar.'],
      23: ['Divulgar e testar a aplicação do protocolo de prevenção de perda funcional.','Evitar atrasos nas medidas que preservam mobilidade e autonomia.','Unidades de internação.','Verificar protocolo em 15 dias; pilotar e auditar em até 45 dias.','Fisioterapia e Enfermagem.','Confirmar a versão vigente, definir critérios e sinalizar o fluxo no plantão; auditar registro de avaliação e medidas quando indicadas.','Horas de equipe; ajustes no material a estimar.'],
      25: ['Mapear e divulgar as medidas vigentes de prevenção de iatrogenias.','Reduzir a variação das práticas e o desconhecimento de medidas para prevenir danos evitáveis.','Unidades de internação e passagens de plantão.','Mapear em 15 dias; orientar por turno em 30; reavaliar em 60 dias.','Núcleo de Segurança do Paciente, Enfermagem, Medicina e Farmácia.','Identificar medidas já existentes, publicar roteiro e responsáveis e verificar entendimento com casos de treinamento; acompanhar a aplicação de medidas selecionadas.','Horas de treinamento e revisão dos materiais existentes.']
    }
  };
  const names=['what','why','where','when','who','how','cost'];
  window.portalPlanosIdoso80=Object.freeze({
    get(item){
      const num=Number(/^\s*(\d+)\s*\./.exec(item?.item??'')?.[1]);
      const row=Object.hasOwn(plans,item?.formulario)?plans[item.formulario][num]:null;
      return row ? Object.fromEntries(names.map((k,i)=>[k,row[i]])) : null;
    }
  });
})();
