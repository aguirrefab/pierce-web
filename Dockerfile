# Multi-stage build: compile the Angular SPA, then serve it (and reverse-proxy the API)
# with nginx. Angular 22's CLI requires Node 20.19+/22.12+/24+; node:22-alpine satisfies
# that and keeps the build stage small (discarded entirely -- only the compiled output is
# copied into the final image, so node_modules never ships in the runtime image).
FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# `production` is the default build configuration (angular.json); explicit for clarity.
RUN npm run build -- --configuration production

# ---- runtime image ----
FROM nginx:1.27-alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/pierce-web/browser /usr/share/nginx/html

EXPOSE 80

# BusyBox wget ignores no_proxy, so a build-time HTTP(S)_PROXY would route the probe through
# the proxy (-Y off disables it). 127.0.0.1 because `localhost` resolves to ::1 and nginx
# only listens on IPv4.
HEALTHCHECK --interval=10s --timeout=3s --retries=5 --start-period=5s \
    CMD wget -qO- -Y off http://127.0.0.1/healthz || exit 1
