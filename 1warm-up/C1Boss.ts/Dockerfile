FROM node:26-slim AS build-env
WORKDIR /C1Boss

# Copy the package files first, so npm ci is cached as its own layer
COPY package.json package-lock.json ./
RUN npm ci
# Copy everything else
COPY . ./
# Compile TypeScript into the dist folder
RUN npm run build

# Build runtime image (no compiler)
FROM node:26-slim AS runtime
WORKDIR /C1Boss
COPY package.json package-lock.json ./
# Only the packages needed to RUN (mssql)
RUN npm ci --omit=dev
COPY --from=build-env /C1Boss/dist ./dist
ENTRYPOINT ["node", "dist/Program.js"]
