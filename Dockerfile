# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Копируем package files
COPY package*.json ./

# Устанавливаем зависимости
RUN npm ci

# Копируем исходный код
COPY . .

# Устанавливаем переменные окружения для сборки
ENV VITE_LDAP_ENABLED=true
ENV VITE_LDAP_API_URL=http://localhost:3003
ENV VITE_LDAP_URL=ldap://localhost:389
ENV VITE_LDAP_BASE_DN=dc=netvision,dc=local

# Собираем приложение
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Устанавливаем только production зависимости
COPY package*.json ./
RUN npm ci --only=production

# Копируем собранное приложение
COPY --from=builder /app/dist ./dist

# Устанавливаем serve для раздачи статики
RUN npm install -g serve

# Создаем директорию для данных
RUN mkdir -p /app/data

# Открываем порт
EXPOSE 3002

# Запускаем приложение
CMD ["serve", "-s", "dist", "-l", "3002"]
