FROM node:20-bullseye-slim as build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npx expo export -p web

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
