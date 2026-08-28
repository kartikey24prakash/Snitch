# STAGE 1: Build the frontend
FROM node:20-alpine AS frontend_builder

WORKDIR /app

COPY ./frontend/package*.json ./
RUN npm install

COPY ./frontend ./
RUN npm run build

# STAGE 2: Build the backend and serve
FROM node:20-alpine AS backend_builder

WORKDIR /app

COPY ./backend/package*.json ./
RUN npm install

COPY ./backend ./

# Copy built frontend assets to the backend's public folder
COPY --from=frontend_builder /app/dist ./public

# Ensure the app runs on port 3000
ENV PORT=3000
EXPOSE 3000

CMD ["node", "server.js"]
