'use strict';
const assert=require('node:assert');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','simulador-parcelamento-v2.4.html'),'utf8');

// Sintaxe dos scripts embutidos
const scripts=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
assert.strictEqual(scripts.length,2);
for(const s of scripts)new Function(s);

// Offline: sem recurso externo, CSP sem rede
assert(!/<script[^>]+src=|<link[^>]+href=|<img[^>]+src=["']https?:/i.test(html),'recurso externo encontrado');
assert(/connect-src 'none'/.test(html));
assert(!/https?:\/\//.test(html),'URL externa no arquivo');

// Sem nome interno de sistema/empresa
assert(!/SAP|Neoenergia|Meireles/i.test(html));

// Recálculo ao vivo, cenários, copiar resumo
for(const trecho of ['recalcular','GUARDAR COMO CENÁRIO','COPIAR RESUMO','cenariosCorpo','Carregar','Remover','navigator.clipboard'])
  assert(html.includes(trecho),'faltou: '+trecho);
assert(!html.includes('CALCULAR SIMULAÇÃO'),'botão calcular deveria ter saído (recálculo ao vivo)');

// Acessibilidade e autoria
for(const trecho of ['aria-live','aria-invalid','aria-describedby','BRUNO CHAVANTE','Bruno Eugênio Teixeira dos Santos Chavante','Versão 2.4','lang="pt-BR"'])
  assert(html.includes(trecho),'faltou: '+trecho);

// Regras declaradas na interface
for(const trecho of ['Art. 323','plano PD','categoria RM','dobro','1,5% a.m.','sistema oficial'])
  assert(html.includes(trecho),'faltou regra: '+trecho);

console.log('OK: sintaxe, offline, recálculo ao vivo, cenários, acessibilidade e autoria conferidos.');
