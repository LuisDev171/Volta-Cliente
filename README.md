# Volta Cliente

App para salão, barbearia, clínica, oficina, pet shop e qualquer negócio que vive de clientes que voltam. Ele mostra **quem está sumindo** e deixa você chamar cada um no **WhatsApp** com a mensagem pronta. Funciona no celular como app (PWA), sem instalar nada e sem servidor.

## Como fica

| Radar | Chamar | Clientes | Detalhe |
|:-:|:-:|:-:|:-:|
| <img src="prints/1painel.jpg" width="200"> | <img src="prints/3visita.jpg" width="200"> | <img src="prints/4lista.jpg" width="200"> | <img src="prints/6detalhe.jpg" width="200"> |

## O que faz

- **Radar de retorno:** cada cliente tem um intervalo (ex.: corte a cada 30 dias). O app calcula quem está em dia, quem volta em breve, quem está atrasado e quem sumiu (mais que o dobro do intervalo).
- **Chame hoje:** lista dos atrasados, do mais urgente ao menos, com botão de WhatsApp. Ao chamar, o app marca "chamado há X dias" para você não repetir a mensagem.
- **Mensagens prontas e editáveis:** retorno, pós-atendimento e aniversário, com {nome}, {negocio} e {servico} trocados automaticamente.
- **Aniversários da semana** com botão de parabéns.
- **Visitas:** registre data, serviço e valor. Veja o histórico e o total gasto por cliente.
- **Resultados do mês:** valor recebido, número de atendimentos, ticket médio e quantos clientes **voltaram** depois de atrasados.
- Cópia de segurança (baixar e restaurar), dados de exemplo e modo escuro automático.

## Como abrir

**VS Code:** instale a extensão *Live Server*, clique com o botão direito em `index.html` e escolha *Open with Live Server*.

**Publicar (Netlify):** arraste a pasta em *Add new site > Deploy manually*. Para atualizar depois, use *Deploys* e arraste de novo (o endereço e os dados dos usuários continuam).

## Estrutura

```
index.html          tela única
css/style.css       estilos
js/data.js          dados e regras (situação do cliente, mensagens, backup)
js/app.js           interface
sw.js, manifest     funcionamento offline e instalação como app
supabase.sql        modelo para a versão em nuvem (ainda não ligado)
```

## Limitações (seja transparente com o cliente)

- Os dados ficam **no navegador do aparelho**. Trocar de celular ou limpar o navegador apaga tudo, a menos que baixe a cópia de segurança (Ajustes > Baixar cópia).
- O app **não envia mensagens sozinho**: ele abre o WhatsApp com o texto pronto e a pessoa toca em enviar.
- Não há login, vários usuários ou sincronização entre aparelhos. O `supabase.sql` traz o modelo (com RLS) para a próxima fase.
- Não há importação de planilha de clientes ainda.

## Próximos passos sugeridos

1. Importar clientes de planilha (CSV).
2. Login e sincronização com Supabase.
3. Link de agendamento junto da mensagem de retorno (integrar com a Agenda Barber).
4. Mensagens agendadas por um serviço de WhatsApp oficial.

Feito por Luis Dev · (12) 99249-8702 · @luisrlq171
