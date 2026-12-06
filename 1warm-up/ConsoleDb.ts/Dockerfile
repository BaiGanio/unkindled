FROM node:26-slim AS build-env
WORKDIR /ConsoleDb

# Copy the package files first, so npm ci is cached as its own layer
COPY package.json package-lock.json ./
# Restore everything: the compiler AND mssql
RUN npm ci
# Copy everything else
COPY . ./
# Compile TypeScript into the dist folder
RUN npm run build

# Build runtime image (no compiler)
FROM node:26-slim AS runtime
WORKDIR /ConsoleDb
COPY package.json package-lock.json ./
# Only the packages needed to RUN (mssql). No TypeScript, no @types.
RUN npm ci --omit=dev
COPY --from=build-env /ConsoleDb/dist ./dist
ENTRYPOINT ["node", "dist/Program.js"]
