FROM node:22-alpine
RUN apk add --no-cache python3 && ln -sf /usr/bin/python3 /usr/bin/python
WORKDIR /app
COPY . .
RUN python3 scripts/build_bundles.py
EXPOSE 3080
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -qO- http://127.0.0.1:${PORT:-3080}/api/health || exit 1
CMD ["node", "scripts/supervisor.js"]
