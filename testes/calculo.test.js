'use strict';
const assert=require('node:assert');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'..','simulador-parcelamento-v2.4.html'),'utf8');
const m=html.match(/<script id="core">([\s\S]*?)<\/script>/);
assert(m,'script core não encontrado');
const sandbox={module:{exports:{}},console};
vm.runInNewContext(m[1],sandbox);
const C=sandbox.module.exports;

// parseMoney pt-BR
assert.strictEqual(C.parseMoney('1.250,00'),1250);
assert.strictEqual(C.parseMoney('R$ 1.250,00'),1250);
assert.strictEqual(C.parseMoney('1250.50'),1250.5);
assert.strictEqual(C.parseMoney('1.250.000'),1250000);
assert.strictEqual(C.parseMoney(''),0);
assert.strictEqual(C.parseMoney('abc'),0);

// BR: entrada 20%, Price 1,5% a.m., até 11
let r=C.simulate({perfil:'BR',tipo:'comum',faturas:2,divida:1000,parcelas:3,negociacao:false});
assert(!r.erro,JSON.stringify(r));
assert.strictEqual(r.entry,200);
assert.strictEqual(r.balance,800);
assert.strictEqual(r.payment,274.71); // pmt(800,1.5%,3)=274.71...
assert.strictEqual(r.rows.length,3);
assert.strictEqual(r.rows[2].remaining,0);
assert.strictEqual(r.total,C.round(r.entry+r.totalInstallments));
assert(r.interest>0);

// RX: entrada 8%, mínimo 1 fatura
r=C.simulate({perfil:'RX',tipo:'comum',faturas:1,divida:500,parcelas:11,negociacao:false});
assert(!r.erro);assert.strictEqual(r.entry,40);assert.strictEqual(r.pct,8);

// IR: exatamente 1 fatura, até 23
r=C.simulate({perfil:'IR',tipo:'fraude',faturas:1,divida:2300,parcelas:23,negociacao:false});
assert(!r.erro);assert.strictEqual(r.entry,460);assert.strictEqual(r.rows.length,23);
r=C.simulate({perfil:'IR',tipo:'fraude',faturas:2,divida:2300,parcelas:23,negociacao:false});
assert(r.erro&&r.avisoFaturas);

// KIT: entrada 4%, sem juros de financiamento
r=C.simulate({perfil:'KIT',tipo:'comum',faturas:1,divida:1000,parcelas:10,negociacao:false});
assert(!r.erro);assert.strictEqual(r.entry,40);assert.strictEqual(r.interest,0);
assert.strictEqual(r.payment,96);assert.strictEqual(r.total,1000);

// Mesma data: sem entrada/juros, parcelas = dobro das faturas, outra negociação não bloqueia
r=C.simulate({perfil:'BR',tipo:'mesma',faturas:3,divida:900,parcelas:6,negociacao:true});
assert(!r.erro,JSON.stringify(r));
assert.strictEqual(r.entry,0);assert.strictEqual(r.interest,0);
assert.strictEqual(r.payment,150);assert.strictEqual(r.total,900);assert.strictEqual(r.documento,'PD');
r=C.simulate({perfil:'BR',tipo:'mesma',faturas:3,divida:900,parcelas:5,negociacao:false});
assert(r.erro&&/exatamente 6/.test(r.erro));
r=C.simulate({perfil:'BR',tipo:'mesma',faturas:1,divida:900,parcelas:2,negociacao:false});
assert(r.erro);

// Bloqueio por outra negociação ativa (fora da modalidade mesma data)
r=C.simulate({perfil:'BN',tipo:'comum',faturas:2,divida:1000,parcelas:3,negociacao:true});
assert(r.erro&&/BLOQUEADA/.test(r.erro));

// Limites e validações
assert(C.simulate({perfil:'BR',tipo:'comum',faturas:1,divida:1000,parcelas:3}).erro); // mínimo 2
assert(C.simulate({perfil:'BR',tipo:'comum',faturas:2,divida:1000,parcelas:12}).erro); // máx 11
assert(C.simulate({perfil:'BR',tipo:'comum',faturas:2,divida:0,parcelas:3}).erro);
assert(C.simulate({perfil:'BR',tipo:'comum',faturas:2.5,divida:1000,parcelas:3}).erro);
assert(C.simulate({perfil:'XX',tipo:'comum',faturas:2,divida:1000,parcelas:3}).erro);

// Última parcela absorve arredondamento; soma fecha com o total
r=C.simulate({perfil:'BN',tipo:'comum',faturas:4,divida:3333.33,parcelas:11,negociacao:false});
assert(!r.erro);
const soma=C.round(r.rows.reduce((a,x)=>a+x.actual,0));
assert.strictEqual(soma,r.totalInstallments);
assert.strictEqual(r.rows[10].remaining,0);

// Resumo pronto para atendimento
const txt=C.resumo(C.simulate({perfil:'BR',tipo:'comum',faturas:2,divida:1000,parcelas:3,negociacao:false}));
assert(/SIMULAÇÃO DE PARCELAMENTO/.test(txt));
assert(/Entrada \(20%\): R\$\s200,00/.test(txt));
assert(/3x de R\$\s274,71/.test(txt));
assert(/não estão incluídos/.test(txt));

console.log('OK: regras por categoria, mesma data, Price, bloqueios, limites e resumo passaram.');
