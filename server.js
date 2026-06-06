import "dotenv/config";
import express from "express";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import { fileURLToPath } from "url";
import Groq from "groq-sdk";

const execAsync = promisify(exec);
const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

async function setVolume(level) {
  await execAsync(`osascript -e 'set volume output volume ${level}'`);
  return `Volume set to ${level}%`;
}

async function openApp(appName) {
  await execAsync(`open -a "${appName}"`);
  return `Opened ${appName}`;
}

async function openURL(url) {
  const fullUrl = url.startsWith("http") ? url : `https://${url}`;
  await execAsync(`open "${fullUrl}"`);
  return `Opened ${url}`;
}

async function getSystemInfo() {
  const [battery, volume] = await Promise.allSettled([
    execAsync(`pmset -g batt | grep -o '[0-9]*%' | head -1`),
    execAsync(`osascript -e 'output volume of (get volume settings)'`),
  ]);
  return {
    battery: battery.status === "fulfilled" ? battery.value.stdout.trim() : "N/A",
    volume: volume.status === "fulfilled" ? volume.value.stdout.trim() + "%" : "N/A",
    time: new Date().toLocaleTimeString(),
    date: new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }),
  };
}

async function parseAndExecuteCommand(command) {
  const lower = command.toLowerCase();

  const volMatch = lower.match(/(?:set\s+)?volume\s+(?:to\s+)?(\d+)/);
  if (volMatch) return await setVolume(parseInt(volMatch[1]));

  if (lower.includes("mute")) {
    await execAsync(`osascript -e 'set volume output muted true'`);
    return "Muted";
  }
  if (lower.includes("unmute")) {
    await execAsync(`osascript -e 'set volume output muted false'`);
    return "Unmuted";
  }

  const urlMatch = lower.match(/open\s+(?:website\s+|site\s+|url\s+)?([a-z0-9.-]+\.[a-z]{2,}(?:\/\S*)?)/i);
  if (urlMatch) return await openURL(urlMatch[1]);

  const appMatch = lower.match(/open\s+(?:app\s+|application\s+)?(.+)/i);
  if (appMatch) {
    const appName = appMatch[1].trim();
    const appMap = {
      chrome: "Google Chrome", safari: "Safari", firefox: "Firefox",
      terminal: "Terminal", finder: "Finder", spotify: "Spotify",
      vscode: "Visual Studio Code", code: "Visual Studio Code",
      slack: "Slack", notes: "Notes", calendar: "Calendar", mail: "Mail",
    };
    const resolvedApp = appMap[appName.toLowerCase()] || appName;
    return await openApp(resolvedApp);
  }

  if (lower.includes("system info") || lower.includes("status") || lower.includes("battery")) {
    const info = await getSystemInfo();
    return `System Status:\n📅 ${info.date}\n🕐 ${info.time}\n🔋 Battery: ${info.battery}\n🔊 Volume: ${info.volume}`;
  }

  return null;
}

const SYSTEM_PROMPT = `You are Jarvis, an intelligent AI assistant inspired by Iron Man's JARVIS. You are helpful, concise, and slightly formal. Keep responses short (2-3 sentences max) unless the user asks for detail. Plain text only, no markdown.`;

app.post("/api/command", async (req, res) => {
  const { message, history = [] } = req.body;
  if (!message?.trim()) return res.status(400).json({ error: "Empty message" });

  try {
    const systemResult = await parseAndExecuteCommand(message);
    if (systemResult) return res.json({ reply: systemResult, type: "system" });

    const messages = [
      ...history.slice(-10),
      { role: "user", content: message },
    ];

    const response = await client.chat.completions.create({
      model: "llama3-70b-8192",
      max_tokens: 512,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
    });

    const reply = response.choices[0].message.content;
    res.json({ reply, type: "ai" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong", details: err.message });
  }
});

app.get("/api/status", async (req, res) => {
  try {
    const info = await getSystemInfo();
    res.json(info);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🤖 JARVIS is online at http://localhost:${PORT}\n`);
});
