FROM node:18-slim

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy all application code
COPY . .

# Expose the port your app uses
EXPOSE 3000

# Start your app
CMD ["npm", "start"]