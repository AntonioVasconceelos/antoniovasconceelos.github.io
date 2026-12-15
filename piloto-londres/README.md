# Piloto de análise do Protocolo de Londres

Este piloto separado não faz parte da publicação do painel. Rode apenas em ambiente local, com Node.js 20 ou superior, configurando PILOT_USER, PILOT_PASSWORD (mínimo de 24 caracteres), OPENAI_API_KEY e OPENAI_MODEL no ambiente. Não envie segredos ao repositório. Execute `node piloto-londres/server.mjs` e abra http://127.0.0.1:8787/ após iniciar. O piloto escuta apenas na interface local.

O único PDF aceito é o exemplo sintético gerado pelo próprio servidor. Não há upload pelo navegador, persistência em Firebase, publicação ou envio ao Interact/Notivisa. A chamada com store:false não equivale a retenção zero; confira os controles de dados do serviço antes de qualquer uso institucional.

Antes de implantar, validar com a Hapvida o serviço, a autenticação institucional, o tratamento de dados, a retenção, acesso, auditoria, custos e contrato. Não expor este piloto à internet. Para análise de documentos reais no futuro, implementar autenticação institucional, controles de acesso, validação de PDF e limites, rastreio de citações, revisão pelo NSP e política de retenção aprovada. Provar com PDFs sintéticos de múltiplas páginas e digitalizados antes de receber dados de pacientes.

Critérios iniciais: fonte na página 1; diferenciar primeira ciência documentada de comunicação efetiva; não inventar prazo, desfecho, horários ou profissionais; não afirmar dano ou PPC confirmado só pelo intervalo.