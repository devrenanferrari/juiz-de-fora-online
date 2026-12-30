#!/bin/bash
# junta as partes do jogo em uma página só: jogo/pub/index.html. Depois rode: python3 monta.py
set -e
cd "$(dirname "$0")";mkdir -p pub
cat src/00_pagina.html src/00b_perfil.js src/01_mapa.js src/02_satelite.js src/03_motor.js src/03b_pecas.js src/03c_quadro.js src/03d_noite.js src/03e_sombra.js src/03f_hora.js src/04_ruas.js src/05a_reais.js src/05_casas.js src/05b_real.js src/05d_campo.js src/05e_escola.js src/05g_menini.js src/05h_escadao.js src/05c_corrente.js src/05f_medidas.js src/06_atores.js src/06b_cabine.js src/06c_porta.js src/07_efeitos.js src/07b_som.js src/06d_visao.js src/08_jogo.js src/09a_vagas.js src/09_veiculos.js src/09b_objetos.js src/09c_miudo.js src/10_missoes.js src/10b_passeio.js src/10c_medidor.js src/12_sala.js src/13_lojas.js src/14_casa.js src/15_trampo.js src/16_celular.js src/17_negocio.js src/18_cidade.js src/19_bairros.js src/19a_posto.js src/20b_personagem.js src/20_conta.js src/21_rede.js src/10d_menu.js src/11_tela.js > pub/index.html
printf '</script>\n</body>\n</html>\n' >> pub/index.html
# confere se o código abre sem erro de escrita
python3 - <<'PY'
s=open('pub/index.html',encoding='utf8').read();a=s.index('<script type="module">')+22;open('pub/confere.mjs','w',encoding='utf8').write(s[a:s.rindex('</script>')])
PY
(command -v node >/dev/null && node --check pub/confere.mjs || true);rm -f pub/confere.mjs;ls -la pub/index.html
