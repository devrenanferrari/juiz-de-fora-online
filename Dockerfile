# etapa 1: comprime os arquivos do jogo
FROM oven/bun:1.3-alpine AS monta
WORKDIR /app
COPY servidor ./servidor
COPY publico ./publico
RUN bun servidor/comprime.ts publico

# etapa 2: só o que roda
FROM oven/bun:1.3-alpine
WORKDIR /app
ENV NODE_ENV=production PUBLICO=/app/publico
COPY --from=monta /app/servidor ./servidor
COPY --from=monta /app/publico ./publico
EXPOSE 3000
CMD ["bun", "--smol", "servidor/servidor.ts"]
