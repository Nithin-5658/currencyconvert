# Use official Node LTS
FROM node:18-alpine

WORKDIR /usr/src/app

# copy package files first for caching
COPY package.json package-lock.json* ./

RUN npm install --production

COPY . .

# OpenShift likes port 8080; ensure app listens on 0.0.0.0 and PORT
EXPOSE 8080
CMD ["node", "index.js"]
