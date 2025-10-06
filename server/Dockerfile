# ---- Builder ----
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .

# ---- Runtime ----
FROM node:20-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=builder /app ./
# expose your API port
EXPOSE 5000
# change to your actual start command if different
CMD ["node", "server.js"]
