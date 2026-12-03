# One image per app: docker build --build-arg APP=shop -t webshop-shop .
# APP is shop or admin. The app builds to static files that nginx serves on port 8080, and nginx
# passes /graphql on to GATEWAY_URL (default http://gateway:4000), set when the container starts.
FROM node:26-slim AS build
ARG APP
RUN test "${APP}" = shop || test "${APP}" = admin || (echo "Set --build-arg APP=shop or APP=admin" && exit 1)
RUN npm install --global pnpm@12.23.0
WORKDIR /repo
COPY . .
RUN pnpm install --frozen-lockfile
# The build prerenders the SPA shell through a short-lived local server. In the container the
# prerender only reaches that server when Node resolves addresses IPv4 first.
RUN NODE_OPTIONS=--dns-result-order=ipv4first pnpm --filter "@webshop/${APP}" build

FROM nginx:1.30-alpine
ARG APP
ENV GATEWAY_URL=http://gateway:4000
# The nginx image runs envsubst on /etc/nginx/templates/*.template into /etc/nginx/conf.d at start.
COPY docker/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /repo/apps/${APP}/dist/client /usr/share/nginx/html
EXPOSE 8080
