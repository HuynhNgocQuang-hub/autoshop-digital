FROM node:22-alpine
RUN apk add --no-cache python3
WORKDIR /app
COPY . .
RUN python3 scripts/build_bundles.py
EXPOSE 3080
CMD ["node", "scripts/supervisor.js"]
