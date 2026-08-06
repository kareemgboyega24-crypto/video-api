FROM node:20-alpine
WORKDIR /app

# Copy dependency manifests first so Docker can cache this layer -
# rebuilds are much faster when you only change app code afterwards.
COPY package*.json ./
RUN npm install --production

COPY . .

EXPOSE 8080
CMD ["node", "server.js"]
