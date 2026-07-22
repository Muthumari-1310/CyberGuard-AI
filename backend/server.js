const express = require("express");
const mongoose =require("mongoose");
const cors = require("cors");
require("dotenv").config();
const { GoogleGenAI } = require("@google/genai");
const scamIndicators = require("./scamIndicators");
const ai = new GoogleGenAI({
  apiKey:"AQ.Ab8RN6KQcknXaVN-TLq00SoFMDWas1JqZBmhdQmBrnkJ8ZWdmQ"
});

const app = express();

const PORT = 5000;
/*mongoose.connect("mongodb+srv://25cyse14_db_user:muthumari1310@cluster0.yshtaeh.mongodb.net/cyberguard?retryWrites=true&w=majority&appName=Cluster0", {
    serverSelectionTimeoutMS: 10000
})
.then(() => {
    console.log("MongoDB Connected");
})
.catch((err) => {
    console.log("MongoDB Error:");
    console.log(err);
});*/
// Middleware
app.use(cors());
app.use(express.json());


// Test API
app.get("/", (req, res) => {
    res.send("CyberGuard AI Backend Server Running");
});


// Threat scanning API
app.post("/scan", (req, res) => {

    const message = req.body.message;

    const scamWords = [
        "password",
        "click",
        "money",
        "win",
        "prize",
        "urgent",
        "verify",
        "bank",
        "otp",
        "claim",
        "free",
        "reward",
        "gift",
        "lottery"
    ];


    let found = scamWords.some(word =>
        message.toLowerCase().includes(word)
    );


    if(found){
        res.json({
            result: "Possible Phishing Attack Detected",
            risk: "High Risk"
        });
    }
    else{
        res.json({
            result: "No suspicious activity found",
            risk: "Low Risk"
        });
    }

});
app.post("/check-scam", (req, res) => {

    const { message } = req.body;

    const msg = message.toLowerCase();

    let score = 0;
    let result = "Safe Message";
    let category = "Safe";
let confidence = 0;
    // Calculate score
    for (const word in scamIndicators) {

        if (msg.includes(word)) {

            score += scamIndicators[word];

        }

    }

    // Maximum 100
    score = Math.min(score,100);

    // Detect Category

    if (
        msg.includes("otp") ||
        msg.includes("password") ||
        msg.includes("pin") ||
        msg.includes("cvv") ||
        msg.includes("bank") ||
        msg.includes("login")
    ) {

        category = "Account / OTP Scam";

    }

    else if (

        msg.includes("winner") ||
        msg.includes("lottery") ||
        msg.includes("prize") ||
        msg.includes("gift")

    ) {

        category = "Prize Scam";

    }

    else if (

        msg.includes("money") ||
        msg.includes("payment") ||
        msg.includes("refund") ||
        msg.includes("investment")

    ) {

        category = "Money Scam";

    }

    else if (

        msg.includes("job") ||
        msg.includes("work from home") ||
        msg.includes("part time")

    ) {

        category = "Job Scam";

    }

    else if (

        msg.includes("parcel") ||
        msg.includes("delivery") ||
        msg.includes("courier")

    ) {

        category = "Delivery Scam";

    }

    else if (

        msg.includes("bitcoin") ||
        msg.includes("crypto") ||
        msg.includes("wallet")

    ) {

        category = "Crypto Scam";

    }

    else if (

        msg.includes("virus") ||
        msg.includes("technical support") ||
        msg.includes("microsoft")

    ) {

        category = "Tech Support Scam";

    }

    else if (

        msg.includes("love") ||
        msg.includes("dating") ||
        msg.includes("relationship")

    ) {

        category = "Romance Scam";

    }

    else if (

        msg.includes("click") ||
        msg.includes("http") ||
        msg.includes("https") ||
        msg.includes("link")

    ) {

        category = "Phishing Scam";

    }

    if (score > 0) {

    result = "Scam Detected";

    confidence = Math.min(score + 10, 100);

}
else{

    confidence = 95;

}

    res.json({

    message,

    result,

    score,

    confidence,

    category

});

});
app.post("/ai-explain", async (req, res) => {

        const { message } = req.body;
        
        try {
        const response = await ai.models.generateContent({
            model: "gemini-2.0-flash",
            contents: `Explain whether this message is a scam or safe in simple English. Message: ${message}`
        });

        res.json({
            explanation: response.text || "No explanation generated."
        });

    } catch (error) {

    const msg = message.toLowerCase();

    let explanation = "";

    // Account / OTP Scam
    if (
        msg.includes("otp") ||
        msg.includes("password") ||
        msg.includes("pin") ||
        msg.includes("cvv") ||
        msg.includes("login") ||
        msg.includes("verify account") ||
        msg.includes("account suspended") ||
        msg.includes("bank") ||
        msg.includes("net banking")
    ) {
        explanation =
        "⚠️ AI Analysis: This message is attempting to collect your banking or account credentials such as OTP, password, PIN or login details. Genuine organizations never ask for these details through SMS, email or phone calls. Do not share any confidential information.";

    }

    // Prize / Lottery Scam
    else if (
        msg.includes("winner") ||
        msg.includes("won") ||
        msg.includes("prize") ||
        msg.includes("lottery") ||
        msg.includes("jackpot") ||
        msg.includes("gift") ||
        msg.includes("reward") ||
        msg.includes("congratulations")
    ) {
        explanation =
        "🎁 AI Analysis: This message promises a prize or reward. Scammers frequently use fake lottery and reward schemes to steal personal information or ask victims to pay processing fees.";

    }

    // Money Scam
    else if (
        msg.includes("money") ||
        msg.includes("payment") ||
        msg.includes("claim") ||
        msg.includes("cash") ||
        msg.includes("bonus") ||
        msg.includes("salary") ||
        msg.includes("refund") ||
        msg.includes("income") ||
        msg.includes("investment") ||
        msg.includes("profit")
    ) {
        explanation =
        "💰 AI Analysis: This message involves money, payments or financial offers. Verify every financial request before responding. Never transfer money to unknown people.";

    }

    // Phishing Link
    else if (
        msg.includes("click") ||
        msg.includes("link") ||
        msg.includes("http") ||
        msg.includes("https") ||
        msg.includes(".com") ||
        msg.includes("tinyurl") ||
        msg.includes("bit.ly") ||
        msg.includes("scan qr") ||
        msg.includes("qr code")
    ) {
        explanation =
        "🔗 AI Analysis: The message encourages you to open a link or QR code. Phishing websites often imitate genuine websites to steal usernames, passwords and banking information.";

    }

    // Urgency Scam
    else if (
        msg.includes("urgent") ||
        msg.includes("immediately") ||
        msg.includes("limited time") ||
        msg.includes("expire") ||
        msg.includes("last chance") ||
        msg.includes("act now") ||
        msg.includes("within 24 hours")
    ) {
        explanation =
        "⏳ AI Analysis: The message creates urgency to pressure you into making quick decisions. This psychological technique is commonly used by cyber criminals.";

    }

    // Delivery Scam
    else if (
        msg.includes("parcel") ||
        msg.includes("courier") ||
        msg.includes("delivery") ||
        msg.includes("fedex") ||
        msg.includes("dhl") ||
        msg.includes("amazon") ||
        msg.includes("tracking")
    ) {
        explanation =
        "📦 AI Analysis: Fake parcel delivery scams ask victims to click malicious links or pay fake delivery charges. Verify shipment information using the official website.";

    }

    // Job Scam
    else if (
        msg.includes("job") ||
        msg.includes("work from home") ||
        msg.includes("part time") ||
        msg.includes("earn daily") ||
        msg.includes("easy income") ||
        msg.includes("hiring") ||
        msg.includes("vacancy")
    ) {
        explanation =
        "💼 AI Analysis: This appears to be a job or work-from-home offer. Be cautious if the employer asks for registration fees, deposits or personal banking details.";

    }

    // Crypto Scam
    else if (
        msg.includes("crypto") ||
        msg.includes("bitcoin") ||
        msg.includes("ethereum") ||
        msg.includes("usdt") ||
        msg.includes("wallet") ||
        msg.includes("blockchain")
    ) {
        explanation =
        "🪙 AI Analysis: Cryptocurrency scams often promise unrealistic profits or request transfers to unknown wallets. Always verify investment platforms.";

    }

    // Romance Scam
    else if (
        msg.includes("love") ||
        msg.includes("relationship") ||
        msg.includes("marriage") ||
        msg.includes("dating")
    ) {
        explanation =
        "❤️ AI Analysis: This message may be part of a romance scam. Scammers build trust before requesting money or personal information.";

    }

    // Tech Support Scam
    else if (
        msg.includes("virus") ||
        msg.includes("microsoft") ||
        msg.includes("technical support") ||
        msg.includes("your computer") ||
        msg.includes("security alert")
    ) {
        explanation =
        "💻 AI Analysis: Fake technical support scams try to convince users that their devices are infected and ask them to install remote access software or pay money.";

    }

    // Default
    else {
        explanation =
        "✅ AI Analysis: No strong scam indicators were detected. However, always verify unknown senders, avoid suspicious links and never share confidential information.";
    }

    res.json({
        explanation: explanation
    
    });
}
});
// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});