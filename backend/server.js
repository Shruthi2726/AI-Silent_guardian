const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// 🔴 Put your Fast2SMS API key here
const FAST2SMS_API_KEY = "YOUR_API_KEY_HERE";

app.post("/send-sms", async (req, res) => {

    const { numbers, message } = req.body;

    try {

        await axios.post(
            "https://www.fast2sms.com/dev/bulkV2",
            {
                route: "q",
                message: message,
                language: "english",
                numbers: numbers
            },
            {
                headers: {
                    authorization: FAST2SMS_API_KEY,
                    "Content-Type": "application/json"
                }
            }
        );

        res.send({ success: true });

    } catch (error) {

        console.log(error);
        res.send({ success: false });
    }
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});