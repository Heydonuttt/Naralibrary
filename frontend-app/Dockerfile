FROM node:20-alpine

WORKDIR /app

# Install dependencies needed for Expo Web
COPY package*.json ./

RUN npm install

# Copy the rest of the application
COPY . .

# Expo web default port is often 8081 for newer versions
EXPOSE 8081

# Run expo web in non-interactive mode
CMD ["npx", "expo", "start", "--web", "--non-interactive"]
