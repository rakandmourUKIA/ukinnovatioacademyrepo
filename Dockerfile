FROM node:22-alpine AS build
WORKDIR /app

COPY web/package*.json ./
RUN npm install --no-audit --no-fund

COPY web/ .
RUN npm run build

FROM nginx:1.27-alpine AS runtime
ENV PORT=80
ENV WEB_API_PROXY_URL=https://rktraining-api-production.up.railway.app
COPY web/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/rakan-training-web/browser /usr/share/nginx/html
EXPOSE 80
