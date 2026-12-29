# Simulador de Parcelamento — versão 2.4


**Usar online:** https://brunochavante.github.io/simulador-parcelamento/  
**Usar offline:** baixe `simulador-parcelamento-v2.4.html` e abra no navegador, sem internet.

Aplicativo de Bruno Eugênio Teixeira dos Santos Chavante para apoiar atendentes na simulação prévia de parcelamento de débitos de energia elétrica.

Arquivo único: `simulador-parcelamento-v2.4.html`. Sem custo, sem CDN e sem dependência externa: basta abrir o HTML no navegador, inclusive offline. Os dados digitados ficam só na memória da página e não são enviados a servidor.

## O problema e as decisões

No sistema corporativo, a simulação de parcelamento só podia ser feita uma vez: se o cliente mudasse as condições — mais parcelas, outra entrada, outra categoria — era preciso reiniciar todo o processo, com o cliente esperando. Este simulador nasceu para agilizar o atendimento: simular várias condições em segundos, na frente do cliente, antes de negociar no sistema oficial.

Decisões centrais:

- **Simular sem reiniciar.** Qualquer condição alterada recalcula na hora; não há botão "calcular" nem processo para refazer.
- **Comparar cenários lado a lado.** Guarde uma simulação, mude as condições, guarde outra e compare entrada, parcela e total na mesma tabela — é assim que a negociação anda na prática.
- **Regras da matriz embutidas, não decoradas.** Categoria e tipo de débito preenchem entrada, limites e encargos automaticamente; o atendente não precisa consultar tabela.
- **Estimativa honesta.** Multa, juros de mora e correção são exibidos como regra, mas não entram no cálculo sem datas de vencimento e índice — e a tela diz isso. A confirmação final é sempre no sistema oficial.
- **Arquivo único, gratuito e offline**, sem conta e sem custo para a equipe usar.

Desenvolvimento com IA como ferramenta, com revisão e testes; limitações declaradas abaixo.

## Regras preservadas da v2.3

| Categoria | Entrada | Máx. parcelas | Juros de financiamento | Faturas |
|---|---|---|---|---|
| BN – Grupo B Não Residencial (comercial) | 20% | 11 | 1,5% a.m. | mínimo 2 |
| BR – Grupo B Residencial | 20% | 11 | 1,5% a.m. | mínimo 2 |
| RX – Grupo B – Baixa Renda | 8% | 11 | 1,5% a.m. | mínimo 1 |
| IR – Fatura Irregularidade (TOI) | 20% | 23 | 1,5% a.m. | exatamente 1 |
| Kit padrão de entrada | 4% | 23 | isento | exatamente 1 |

- **Faturas com a mesma data de vencimento (Art. 323, plano PD / categoria RM):** sem entrada, sem multa, sem juros e sem encargos; quantidade de parcelas exatamente o dobro da quantidade de faturas (mínimo 2 faturas, sem limite máximo); outra negociação ativa não impede esta modalidade.
- **Outra negociação ativa** bloqueia a simulação nas demais modalidades.
- Parcelas fixas pelo sistema Price; a última parcela absorve o ajuste de arredondamento.
- Multa/juros/correção da matriz (2% + 1% a.m. + inflação; Kit: 2% + 1% a.m.) são apenas exibidos — não calculados, por falta de datas e índice.
- Tipo de documento PB, ou PD na modalidade mesma data.

### Correção feita na v2.4

Na v2.3, IR e Kit forçavam a quantidade de faturas para 1, mas a validação do cálculo exigia mínimo de 2 faturas também para essas categorias — na prática, **IR e Kit nunca calculavam**. A v2.4 alinha o mínimo à regra já declarada na tela (exatamente 1 fatura). Nenhuma outra regra ou matemática foi alterada.

## O que mudou na 2.4

- **Recálculo ao vivo:** mudou categoria, tipo, faturas, valor, parcelas ou negociação ativa, o resultado atualiza na hora. O botão "Calcular simulação" saiu.
- **Cenários comparáveis:** "Guardar como cenário" congela condições e resultado; a tabela compara faturas, valor, entrada, parcelas, valor da parcela, juros e total. Cada cenário pode ser **carregado** de volta para edição, **copiado** ou **removido**. Cenários vivem só com a tela aberta (privacidade).
- **Copiar resumo** pronto para colar no atendimento ou enviar ao cliente, com a observação de que multa/juros/correção não estão incluídos.
- Demonstrativo de parcelas ganhou a coluna **saldo após** cada parcela.
- Validação com `aria-invalid` no campo do erro e mensagens claras em pt-BR; valor monetário formatado ao sair do campo.
- Impressão/PDF, identidade verde, tema escuro, responsivo e autoria preservados da v2.3.

## Como usar

1. Escolha a **categoria** e o **tipo de débito** — entrada e limites se ajustam sozinhos.
2. Informe **quantidade de faturas** e **valor total**; ajuste as **parcelas** dentro do limite. O resultado aparece e muda na hora.
3. Para comparar condições, toque em **Guardar como cenário**, mude o que o cliente pedir e guarde de novo.
4. Use **Copiar resumo** para registrar a proposta, ou **Imprimir / Salvar PDF** para entregar ao cliente.
5. Confirme valores e condições no sistema oficial antes de concluir a negociação.

## Testes executados

Com Node, na pasta `testes/`:

```bash
node testes/calculo.test.js
node testes/interface.test.js
```

- `calculo.test.js`: extrai o núcleo de cálculo do HTML e testa leitura de valor em pt-BR, cada categoria (entrada, limites, mínimo/exato de faturas), Price a 1,5% a.m., Kit sem juros, modalidade mesma data (dobro de parcelas, sem encargos, sem bloqueio), bloqueio por outra negociação, última parcela absorvendo arredondamento e o texto do resumo. **Resultado: passou.**
- `interface.test.js`: sintaxe dos scripts, ausência de recurso externo (offline, CSP sem rede), recálculo ao vivo, cenários, copiar, acessibilidade, autoria e ausência de nome interno de sistema/empresa. **Resultado: passou.**
- Hash do arquivo original v2.3 conferido antes e depois: inalterado.

Não executado: teste de interação em navegador real e comparação com simulações reais do sistema oficial. A validação final é Bruno conferir alguns casos conhecidos, especialmente IR e Kit após a correção do mínimo de faturas.

## Limitações conhecidas

- É **estimativa de apoio**: multa, juros de mora e correção monetária não entram no cálculo (sem datas de vencimento e índice de inflação), então o total real no sistema oficial tende a ser maior nas modalidades com encargos.
- As regras da matriz são as da v2.3; se a matriz mudar, os percentuais e limites precisam ser atualizados no código.
- Cenários não persistem ao fechar a página, por privacidade.
- Sem integração com o sistema corporativo: a negociação continua sendo concluída lá.

## Arquivos

- `simulador-parcelamento-v2.4.html` — aplicativo completo em arquivo único.
- `README.md` — este guia.
- `testes/calculo.test.js` e `testes/interface.test.js` — testes automatizados locais.
