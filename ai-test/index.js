import fetch from "node-fetch";

const API_KEY = process.env.GROQ_API_KEY; // Set this in your .env file
const url = "https://api.groq.com/openai/v1/chat/completions";

async function run() {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "groq-chat-1", // Make sure to use a valid model
        messages: [
          { role: "system", content: "You are a helpful AI." },
          { role: "user", content: "Hello!" }
        ],
        temperature: 0.7
      })
    });

    const data = await res.json();

    console.log("FULL RESPONSE:");
    console.log(JSON.stringify(data, null, 2));

    if (data.choices?.length) {
      console.log("\n🤖 AI:", data.choices[0].message.content);
    } else {
      console.error("❌ API did not return choices. Response:");
      console.error(data);
    }

  } catch (err) {
    console.error("❌ Fetch error:", err);
  }
}

run();

