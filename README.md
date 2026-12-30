# Juiz de Fora Online

Jogo de mundo aberto em 3D nas ruas de Juiz de Fora, feito para o celular. Dá para jogar sozinho (até sem internet, depois da primeira abertura) ou online, com conta e progresso salvo.

## O que tem aqui

| Pasta | O que é |
|---|---|
| `servidor/` | O servidor: arquivos do site, contas, progresso salvo e salas online. Um processo só, em Bun, sem dependências |
| `publico/` | O site pronto: a página do jogo, os modelos, sons e texturas (`g/`), a fonte e o three.js (`lib/`) |
| `jogo/src/` | O código do jogo, em partes. `jogo/monta.sh` junta tudo em uma página |
| `site/` | Ícones, manifesto e o arquivo que guarda o jogo no aparelho |
| `monta.py` | Pega o jogo montado e gera a pasta `publico/` |
| `testes/` | Testes do servidor (`bun test`) e robôs para encher uma sala |

## Rodar no computador

```sh
bun install
LOCAL=1 PORT=3900 bun servidor/servidor.ts   # abre em http://localhost:3900
bun test                                     # testa contas, progresso e salas
```

## No Railway

Hoje o serviço `jogo` roda a imagem pública `oven/bun:1.3.14-alpine`. O comando de início busca `servidor/arranque.ts`, que baixa deste repositório a versão que está na variável `VERSAO_GIT`, guarda no volume e liga o servidor:

```sh
/bin/sh -c "wget -qO /tmp/a.ts https://raw.githubusercontent.com/devrenanferrari/juiz-de-fora-online/$VERSAO_GIT/servidor/arranque.ts && cp /tmp/a.ts /data/arranque.ts; exec bun --smol /data/arranque.ts"
```

- **Atualizar:** envie para o GitHub e troque `VERSAO_GIT` pelo novo commit. O Railway reinicia sozinho, com alguns segundos fora do ar.
- **Voltar atrás:** ponha em `VERSAO_GIT` o commit anterior. Ele continua guardado no volume.
- O banco (SQLite) e o jogo ficam no volume montado em `/data`. Sem o volume, as contas somem a cada atualização.
- `PORT` e `RAILWAY_VOLUME_MOUNT_PATH` são do próprio Railway. Não há senha nem chave para configurar.
- Só pode existir uma cópia do servidor: as salas vivem na memória dele.
- Se um dia o Railway tiver acesso a este repositório no GitHub, dá para ligar o serviço direto nele: o `Dockerfile` já está pronto.

## O que o servidor guarda

Apelido, senha embaralhada (argon2id), código de recuperação embaralhado, progresso do jogo e placar online. Não pede e-mail nem telefone. A pessoa pode apagar a conta no próprio jogo.

## Como o online funciona

Cada aparelho conta 15 vezes por segundo onde está e o que faz, e o servidor repassa para quem está na mesma sala (até 16). Quem atira diz se acertou; o servidor confere alcance, ritmo e se a outra pessoa está protegida (modo passivo, escola, loja, recém-chegada). Moradores, trânsito, bando e polícia são de cada aparelho.

Mudou alguma coisa no formato das mensagens? Suba o número em `PROTO` (`jogo/src/21_rede.js`) e em `VERSAO` (`servidor/salas.ts`), para quem está com a página velha ser avisado.

## Créditos

A lista completa de modelos, sons, músicas e licenças está em [CREDITOS.md](CREDITOS.md) e no próprio jogo, em "Créditos e licenças". Mapa © colaboradores do OpenStreetMap.
