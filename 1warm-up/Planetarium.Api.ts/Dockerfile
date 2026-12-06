FROM node:26-slim AS build-env
WORKDIR /Planetarium

# Copy the package files first, so npm ci is cached as its own layer
COPY package.json package-lock.json ./
# Restore everything: the compiler, express AND mssql
RUN npm ci
# Copy everything else
COPY . ./
# Compile TypeScript into the dist folder
RUN npm run build

# Build runtime image (no compiler)
FROM node:26-slim AS runtime
WORKDIR /Planetarium
COPY package.json package-lock.json ./
# Only the packages needed to RUN (express, mssql)
RUN npm ci --omit=dev
COPY --from=build-env /Planetarium/dist ./dist
# The seeder reads planets.json at startup
COPY planets.json .
ENV PORT=8080
EXPOSE 8080
ENTRYPOINT ["node", "dist/Program.js"]
