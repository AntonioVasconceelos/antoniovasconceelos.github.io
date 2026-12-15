# Piloto local de análise do Protocolo de Londres (Gemini)

Este piloto está separado do painel publicado e não usa o Firebase. Ele escuta apenas em 127.0.0.1. A interface não aceita uploads: a única entrada é um PDF de uma página, inteiramente fictício, gerado pelo servidor.

## Teste no Mac

1. Use Node.js 20 ou mais recente.
2. Crie uma chave no [Google AI Studio](https://aistudio.google.com/apikey) em um projeto pessoal de teste **sem faturamento ativado**. Não use a chave em código público, no chat ou em um arquivo versionado.
3. No Terminal (zsh), dentro da cópia desta branch, execute:

```zsh
read -rs 'GEMINI_API_KEY?Chave Gemini (não aparece): '; printf '\n'
export GEMINI_API_KEY
export PILOT_USER=piloto
export PILOT_PASSWORD="$(openssl rand -hex 18)"
printf 'Senha local do piloto: %s\n' "$PILOT_PASSWORD"
node piloto-londres/server.mjs
```

4. Abra http://127.0.0.1:8787/ no mesmo computador, entre com o usuário piloto e a senha local mostrada no Terminal. Clique em **Analisar exemplo fictício**. Encerre com Control+C; depois, use `unset GEMINI_API_KEY PILOT_PASSWORD`. A opção GEMINI_MODEL permite trocar o modelo; o padrão é gemini-3.1-flash-lite.

Confira se a análise cita a página 1, distingue primeira ciência documentada de comunicação efetiva e não inventa prazo, dano, desfecho, horários ou profissional. Depois valide amostras sintéticas maiores e digitalizadas antes de decidir qualquer ampliação.

O Google pode processar dados da faixa gratuita para melhorar seus serviços. Não use dados reais ou identificáveis neste piloto. Não há persistência de PDFs no Firebase nem envio para Interact ou Notivisa.