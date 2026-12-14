(() => {
  const map = Object.freeze({
    acompanhante: [
      'Maior espera ou desconforto para a pessoa idosa, especialmente em caso de dor, fadiga ou mobilidade reduzida.',
      'Horários pouco compatíveis com necessidades individuais podem prejudicar descanso, alimentação e participação no cuidado.',
      'A ausência de acompanhante pode reduzir o apoio emocional e dificultar a comunicação de necessidades e orientações.',
      'Condições inadequadas de permanência podem causar cansaço e reduzir a disponibilidade do acompanhante para apoiar o cuidado.',
      'Não considerar preferências pode reduzir autonomia, conforto e adesão à rotina de cuidado.',
      'Sem orientação sobre a rotina, o acompanhante pode não saber como se preparar ou a quem recorrer.',
      'A discriminação pode ferir a dignidade, reduzir a confiança e inibir pedidos de ajuda.',
      'Não saber onde registrar uma dúvida ou reclamação pode atrasar a identificação e a correção de problemas.',
      'Sinalização pouco clara pode causar desorientação, atrasos e dependência de terceiros.',
      'Dificuldade no trajeto pode restringir a mobilidade e elevar o risco de tropeços ou quedas.',
      'O deslocamento pode atrasar e levar a transferências improvisadas.',
      'Banheiros sem adaptações podem reduzir a autonomia no uso do sanitário e elevar o risco de quedas.',
      'Sem campainha no leito, pedidos de ajuda podem demorar a chegar à equipe.',
      'Campainha fora de alcance pode levar a pessoa idosa a tentar se levantar sem ajuda.',
      'Orientação insuficiente sobre quedas pode dificultar a adoção de medidas preventivas e a solicitação de ajuda.',
      'Podem surgir dúvidas sobre medicação, sinais de alerta e cuidados em casa.',
      'O retorno pode atrasar e o encaminhamento pode não ser realizado.'
    ],
    idoso: [
      'Maior espera ou desconforto, sobretudo para quem tem dor, fadiga ou mobilidade reduzida.',
      'Horários pouco adequados podem interferir no descanso e dificultar a participação na rotina de cuidado.',
      'Desconhecer direitos, rotinas e procedimentos pode reduzir autonomia e dificultar a comunicação de dúvidas.',
      'A ausência de acompanhante pode aumentar ansiedade e reduzir o apoio à compreensão das orientações.',
      'Condições inadequadas para o acompanhante podem dificultar sua permanência e a continuidade do apoio ao paciente.',
      'A discriminação pode ferir a dignidade e reduzir a confiança na equipe.',
      'Desconhecer os canais de atendimento pode dificultar o esclarecimento de dúvidas e o registro seguro de reclamações.',
      'Sinalização pouco legível pode dificultar a localização de setores e aumentar a dependência de terceiros.',
      'Barreiras no deslocamento podem restringir a mobilidade e elevar o risco de quedas.',
      'Os deslocamentos podem atrasar e as transferências podem ficar menos seguras.',
      'Precisar sair do quarto para usar o banheiro pode aumentar o esforço, a dependência e o risco de quedas.',
      'Banheiros sem barras ou assento adequado podem dificultar transferências e aumentar o risco de quedas.',
      'A ausência de campainha pode atrasar o atendimento a pedidos de ajuda.',
      'Campainha difícil de alcançar pode levar a tentativas de levantar sem apoio.',
      'Orientação insuficiente sobre quedas pode dificultar o reconhecimento de situações de risco.',
      'Pode ficar mais difícil seguir o tratamento e reconhecer sinais de alerta.',
      'O acompanhamento pode ser interrompido e a reavaliação pode atrasar.'
    ],
    profissional: [
      'A falta de prioridade adequada pode prolongar esperas; a prioridade deve respeitar a urgência clínica.',
      'Sem classificação de risco conhecida, o atendimento pode atrasar para quem mais precisa.',
      'Horários pouco ajustados às necessidades da pessoa idosa podem prejudicar descanso e participação no cuidado.',
      'Não ouvir preferências pode reduzir autonomia e gerar rotinas pouco toleradas.',
      'Confundir o direito ao acompanhante com uma obrigação pode gerar barreiras para quem não tem rede de apoio.',
      'Condições inadequadas podem reduzir a permanência do acompanhante e a continuidade do apoio.',
      'Orientações inconsistentes podem aumentar ansiedade, dúvidas e desencontros na rotina do cuidado.',
      'A discriminação pode ferir a dignidade e prejudicar a confiança no atendimento.',
      'Dúvidas e dificuldades no autocuidado podem persistir.',
      'Cuidadores podem ter dificuldade com medicação, cuidados em casa e sinais de alerta.',
      'As práticas de cuidado à pessoa idosa podem variar entre profissionais.',
      'Desconhecer o canal de atendimento pode atrasar o encaminhamento de reclamações e sugestões.',
      'Sinalização pouco acessível pode dificultar a circulação e aumentar a dependência da equipe.',
      'Um trajeto pouco seguro pode limitar a mobilidade e aumentar o risco de queda.',
      'As transferências podem atrasar ou ser feitas de forma improvisada.',
      'Banheiros sem adaptações podem comprometer a autonomia e a segurança nas transferências.',
      'Sem campainha no leito, a equipe pode demorar a perceber que o paciente precisa de ajuda.',
      'Campainha fora de alcance pode aumentar tentativas de mobilização sem apoio.',
      'Necessidades de cuidado podem passar despercebidas ou ficar sem acompanhamento.',
      'A fragilidade, a perda funcional e as necessidades de apoio podem ser identificadas tarde.',
      'Desconhecimento do protocolo de quedas pode levar a medidas preventivas inconsistentes.',
      'Desconhecer o protocolo de permanência pode dificultar a identificação de atrasos evitáveis na alta.',
      'A mobilização pode atrasar, com risco de perda de autonomia.',
      'Desconhecer o protocolo de lesão por pressão pode atrasar a avaliação de risco e a implementação de medidas preventivas.',
      'As medidas de prevenção podem variar entre equipes, aumentando o risco de danos evitáveis.',
      'Desconhecer ações para prevenir delirium pode atrasar o reconhecimento de fatores de risco e as medidas de prevenção.',
      'As orientações de alta podem divergir sobre medicação, exames e retornos.'
    ]
  });
  window.portalImpactosIdoso=Object.freeze({
    get(item){
      const n = /^\s*(\d{1,2})\s*\./.exec(item?.item ?? '');
      return n && Object.hasOwn(map,item.formulario) ? map[item.formulario][Number(n[1])-1] ?? '' : '';
    }
  });
})();
