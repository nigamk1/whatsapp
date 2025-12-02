# WhatsApp Message Sender API

A zero-cost, developer-friendly WhatsApp automation API built with Node.js and the open-source `whatsapp-web.js` library.

## Features

- 🔐 **QR Code Authentication** - Authenticate via WhatsApp QR code scan
- 💬 **Send Text Messages** - Send messages to any WhatsApp number
- 📎 **Send Media** - Send images, documents via URL
- 🔄 **Persistent Sessions** - Session persists across restarts
- 🚀 **Lightweight** - Minimal CPU/memory usage
- 💰 **Zero-Cost Hosting** - Works with free-tier platforms

## Prerequisites

- Node.js v16 or higher
- npm or yarn

## Installation

1. Clone the repository or create a new folder:
```bash
mkdir whatsapp-api
cd whatsapp-api
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

## API Endpoints

### Health Check
```
GET /
```
Returns the server status and WhatsApp connection status.

**Response:**
```json
{
  "status": "running",
  "whatsappConnected": true,
  "message": "WhatsApp Message Sender API is running!"
}
```

### Get QR Code
```
GET /qr
```
Returns the QR code as a Base64 data URL for authentication.

**Response (when QR is available):**
```json
{
  "qr": "data:image/png;base64,..."
}
```

### Check Status
```
GET /status
```
Returns the current WhatsApp connection status.

**Response:**
```json
{
  "connected": true,
  "message": "WhatsApp is connected and ready."
}
```

### Send Text Message
```
POST /send-message
```
Send a text message to a WhatsApp number.

**Request Body:**
```json
{
  "number": "+14151234567",
  "message": "Hello from the API!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Message sent successfully!",
  "to": "+14151234567"
}
```

### Send Media
```
POST /send-media
```
Send media (image/document) to a WhatsApp number via URL.

**Request Body:**
```json
{
  "number": "+14151234567",
  "mediaUrl": "https://example.com/image.png",
  "caption": "Check out this image!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Media sent successfully!",
  "to": "+14151234567"
}
```

### Get Logged-in User Info
```
GET /info
```
Returns information about the logged-in WhatsApp account.

**Response:**
```json
{
  "success": true,
  "info": {
    "pushname": "John Doe",
    "platform": "android",
    "phone": "14151234567"
  }
}
```

### Logout
```
POST /logout
```
Logs out of the current WhatsApp session.

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully."
}
```

## Authentication Flow

1. Start the server: `npm start`
2. Open `http://localhost:3000/qr` in your browser or fetch the endpoint
3. Render the Base64 QR code in your application
4. Open WhatsApp on your phone → Settings → Linked Devices → Link a Device
5. Scan the QR code
6. Once authenticated, the session is saved and persists across restarts

## Deployment

### Render (Free Tier)
1. Push your code to GitHub
2. Create a new Web Service on Render
3. Connect your repository
4. Set build command: `npm install`
5. Set start command: `npm start`

### Railway (Free Tier)
1. Push your code to GitHub
2. Create a new project on Railway
3. Deploy from GitHub repository

### Docker
```dockerfile
FROM node:18-slim

# Install dependencies for Puppeteer
RUN apt-get update && apt-get install -y \
    chromium \
    --no-install-recommends && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

EXPOSE 3000
CMD ["npm", "start"]
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |

## Project Structure

```
whatsapp-api/
├── index.js          # Main API server
├── package.json      # Dependencies and scripts
├── README.md         # Documentation
└── .wwebjs_auth/     # Session data (auto-generated)
```

## Error Handling

The API returns appropriate HTTP status codes:
- `200` - Success
- `400` - Bad request (missing parameters, invalid number)
- `500` - Server error (WhatsApp not connected, send failure)

## Monetization on RapidAPI

1. Deploy your API to a hosting platform
2. Create an account on [RapidAPI](https://rapidapi.com)
3. Add your API with the base URL
4. Configure pricing tiers:
   - Free: 50 messages/month
   - Basic: $9.99 - 500 messages/month
   - Pro: $29.99 - 2000 messages/month
5. Add documentation and examples
6. Publish and promote!

## Future Enhancements

- [ ] Message scheduling
- [ ] Chatbot integration
- [ ] Webhook callbacks
- [ ] Group messaging
- [ ] Template messages
- [ ] AI-powered auto-replies

## Disclaimer

This project is for educational purposes. Make sure to comply with WhatsApp's Terms of Service. Avoid spamming or misusing the API. WhatsApp may ban accounts that violate their policies.

## License

MIT License
