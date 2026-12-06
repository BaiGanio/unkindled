FROM node:26-slim AS build-env
WORKDIR /Console

# Copy the package files first, so npm ci is cached as its own layer
COPY package.json package-lock.json ./
# Restore the tools (TypeScript compiler)
RUN npm ci
# Copy everything else
COPY . ./
# Compile TypeScript into the dist folder
RUN npm run build

# Build runtime image (no compiler, no node_modules)
FROM node:26-slim AS runtime
WORKDIR /Console
COPY --from=build-env /Console/package.json .
COPY --from=build-env /Console/dist ./dist
COPY --from=build-env /Console/planets.json .
ENTRYPOINT ["node", "dist/Program.js"]
