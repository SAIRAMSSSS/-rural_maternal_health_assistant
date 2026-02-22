# MAMA-SAFE Docker Deployment
# Multi-stage build for optimized production image

FROM python:3.9-slim as backend

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    libsqlcipher-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy backend requirements
COPY src/backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend code
COPY src/backend/ ./backend/
COPY models/ ./models/

# Create data directory
RUN mkdir -p data

EXPOSE 8000

CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]

# Frontend build stage
FROM node:18-alpine as frontend-build

WORKDIR /app

COPY src/frontend/package*.json ./
RUN npm ci

COPY src/frontend/ ./
RUN npm run build

# Production stage with nginx
FROM nginx:alpine as production

# Copy built frontend
COPY --from=frontend-build /app/build /usr/share/nginx/html

# Copy nginx config
COPY deployment/nginx.conf /etc/nginx/conf.d/default.conf

# Copy backend (for simple deployment)
COPY --from=backend /app /app

EXPOSE 80 8000

CMD ["sh", "-c", "nginx -g 'daemon off;' & cd /app && uvicorn backend.main:app --host 0.0.0.0 --port 8000"]
