import express from "express";
import pkg from "whatsapp-web.js";
const { Client, LocalAuth, MessageMedia } = pkg;
import qrcode from "qrcode";

const app = express();
app.use(express.json());

// Initialize WhatsApp Client with LocalAuth for session persistence
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        args: [
            "--no-sandbox",
            "--disable-setuid-sandbox",
        ],
    },
});

let qrCodeData = null;
let isReady = false;

// Event: QR Code Generated
client.on("qr", async (qr) => {
    qrCodeData = await qrcode.toDataURL(qr);
    console.log("QR Code Generated. Scan to log in.");
});

// Event: Client Ready
client.on("ready", () => {
    isReady = true;
    qrCodeData = null; // Clear QR code once authenticated
    console.log("WhatsApp Client is ready!");
});

// Event: Authentication Failure
client.on("auth_failure", (msg) => {
    console.error("Authentication failed:", msg);
    isReady = false;
});

// Event: Disconnected
client.on("disconnected", (reason) => {
    console.log("Client disconnected:", reason);
    isReady = false;
    // Reinitialize the client
    client.initialize();
});

// Initialize the WhatsApp client
client.initialize();

// ============ API ENDPOINTS ============

// Health Check Endpoint
app.get("/", (req, res) => {
    res.status(200).json({
        status: "running",
        whatsappConnected: isReady,
        message: "WhatsApp Message Sender API is running!"
    });
});

// Get QR Code for Authentication
app.get("/qr", (req, res) => {
    if (isReady) {
        return res.status(200).json({ 
            message: "Already authenticated. No QR code needed." 
        });
    }
    if (!qrCodeData) {
        return res.status(200).json({ 
            message: "QR Code not generated yet. Please wait and try again." 
        });
    }
    res.status(200).json({ qr: qrCodeData });
});

// Get Connection Status
app.get("/status", (req, res) => {
    res.status(200).json({
        connected: isReady,
        message: isReady ? "WhatsApp is connected and ready." : "WhatsApp is not connected."
    });
});

// Send Text Message
app.post("/send-message", async (req, res) => {
    if (!isReady) {
        return res.status(500).json({ 
            success: false, 
            message: "WhatsApp not connected. Please scan QR code first." 
        });
    }

    const { number, message } = req.body;

    if (!number || !message) {
        return res.status(400).json({ 
            success: false, 
            message: "Number and message are required." 
        });
    }

    try {
        // Format number: remove non-digits and append @c.us
        const formattedNumber = number.replace(/\D/g, "") + "@c.us";
        
        // Check if the number is registered on WhatsApp
        const isRegistered = await client.isRegisteredUser(formattedNumber);
        if (!isRegistered) {
            return res.status(400).json({
                success: false,
                message: "This number is not registered on WhatsApp."
            });
        }

        await client.sendMessage(formattedNumber, message);
        res.status(200).json({ 
            success: true, 
            message: "Message sent successfully!",
            to: number
        });
    } catch (error) {
        console.error("Error sending message:", error);
        res.status(500).json({ 
            success: false, 
            message: "Failed to send message.", 
            error: error.message 
        });
    }
});

// Send Media Message (Image/Document via URL)
app.post("/send-media", async (req, res) => {
    if (!isReady) {
        return res.status(500).json({ 
            success: false, 
            message: "WhatsApp not connected. Please scan QR code first." 
        });
    }

    const { number, mediaUrl, caption } = req.body;

    if (!number || !mediaUrl) {
        return res.status(400).json({ 
            success: false, 
            message: "Number and mediaUrl are required." 
        });
    }

    try {
        const formattedNumber = number.replace(/\D/g, "") + "@c.us";
        
        // Check if the number is registered on WhatsApp
        const isRegistered = await client.isRegisteredUser(formattedNumber);
        if (!isRegistered) {
            return res.status(400).json({
                success: false,
                message: "This number is not registered on WhatsApp."
            });
        }

        // Fetch media from URL
        const media = await MessageMedia.fromUrl(mediaUrl);
        
        await client.sendMessage(formattedNumber, media, { caption: caption || "" });
        res.status(200).json({ 
            success: true, 
            message: "Media sent successfully!",
            to: number
        });
    } catch (error) {
        console.error("Error sending media:", error);
        res.status(500).json({ 
            success: false, 
            message: "Failed to send media.", 
            error: error.message 
        });
    }
});

// Get WhatsApp Info (logged in user info)
app.get("/info", async (req, res) => {
    if (!isReady) {
        return res.status(500).json({ 
            success: false, 
            message: "WhatsApp not connected." 
        });
    }

    try {
        const info = client.info;
        res.status(200).json({
            success: true,
            info: {
                pushname: info.pushname,
                platform: info.platform,
                phone: info.wid.user
            }
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: "Failed to get info.", 
            error: error.message 
        });
    }
});

// Logout and clear session
app.post("/logout", async (req, res) => {
    if (!isReady) {
        return res.status(400).json({ 
            success: false, 
            message: "Not logged in." 
        });
    }

    try {
        await client.logout();
        isReady = false;
        qrCodeData = null;
        res.status(200).json({ 
            success: true, 
            message: "Logged out successfully." 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: "Failed to logout.", 
            error: error.message 
        });
    }
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/`);
    console.log(`QR Code: http://localhost:${PORT}/qr`);
    console.log(`Status: http://localhost:${PORT}/status`);
});
