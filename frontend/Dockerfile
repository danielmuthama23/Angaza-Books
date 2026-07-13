FROM node:20-slim

WORKDIR /app
COPY package.json ./
RUN npm install

COPY . .

EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

# For a production build instead of the dev server:
#   RUN npm run build
#   CMD ["npx", "vite", "preview", "--host", "0.0.0.0", "--port", "5173"]
