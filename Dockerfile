# Pinned by digest for reproducible builds. Dependabot keeps it up to date.
FROM node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f AS base
WORKDIR /usr/src/app
COPY package.json ./

FROM base AS build
COPY .npmrc package-lock.json ./
RUN npm ci --ignore-scripts
COPY svelte.config.js tsconfig.json vite.config.js ./
COPY src ./src
COPY static ./static
RUN npm run build

# The build contains all dependencies, so `node_modules` is not needed.
FROM base AS runtime
ENV NODE_ENV=production
COPY --from=build /usr/src/app/build ./build

EXPOSE 3000

# Run as non-root. Kubernetes can only verify this with a numeric id.
USER 1000

CMD ["node", "build"]
