# Stage 1: Install dependencies
FROM node:22-bookworm-slim AS builder

WORKDIR /app

COPY backend/package.json ./
COPY backend/package-lock.json ./

RUN npm ci --omit=dev


# Stage 2: Production image
FROM node:22-bookworm-slim

WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules

COPY backend/ ./backend/
COPY frontend/ ./frontend/

WORKDIR /app/backend

EXPOSE 8080

CMD ["npm", "start"]