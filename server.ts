import express from "express";
import path from "path";
import fs from "fs/promises";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize the GoogleGenAI client safely
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  console.log("Gemini API Client initialized successfully.");
} else {
  console.warn("WARNING: GEMINI_API_KEY is not defined in the environment. Chatbot responses will fall back to simulation.");
}

// Ensure the request body can hold large document uploads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

const DB_PATH = path.join(process.cwd(), "chatbots.json");

// Default seed data
const DEFAULT_CHATBOTS = [
  {
    id: "physics-101",
    name: "Physics 101 Grounded Tutor",
    description: "A specialized assistant for Kinematics and Newton's Laws of Motion.",
    welcomeMessage: "Hello! I am your Physics 101 learning assistant. I have been trained on the Kinematics study guide. Ask me any questions about formulas, free body diagrams, or velocity!",
    systemInstruction: "You are an expert Physics 101 Teaching Assistant. Explain physics concepts step-by-step using first principles. Make sure your answers are friendly, encouraging, and clear.",
    accentColor: "indigo",
    enableThinking: true, // Enables gemini-3.1-pro-preview with high reasoning
    avatar: "Atom",
    createdAt: new Date().toISOString(),
    documents: [
      {
        id: "doc-kinematics-guide",
        name: "Physics_101_Kinematics_Formulas.md",
        type: "pasted",
        content: `## Kinematics Study Guide & Formula Reference

### 1. One-Dimensional Motion Equations
- **Velocity Equation:** $v = v_0 + at$
- **Displacement Equation 1:** $x = x_0 + v_0t + \\frac{1}{2}at^2$
- **Velocity Squared Equation:** $v^2 = v_0^2 + 2a(x - x_0)$
- **Average Velocity:** $v_{avg} = \\frac{v + v_0}{2}$

*Where:*
- $x$ = final position (m)
- $x_0$ = initial position (m)
- $v$ = final velocity (m/s)
- $v_0$ = initial velocity (m/s)
- $a$ = constant acceleration (m/s²)
- $t$ = time interval (s)

### 2. Free Fall Principles
- Near Earth's surface, all objects in free fall accelerate downwards at $g = 9.8 \\text{ m/s}^2$ (ignoring air resistance).
- Acceleration due to gravity is always directed downwards towards the center of the Earth.
- At the maximum height of a vertical projectile, instantaneous velocity $v = 0$ m/s, but acceleration remains $a = -9.8 \\text{ m/s}^2$.

### 3. Newton's Three Laws of Motion
1. **Law of Inertia:** An object at rest remains at rest, and an object in motion remains in constant straight-line motion, unless acted upon by a net external force.
2. **Force and Acceleration:** The acceleration of an object is directly proportional to the net force acting on it and inversely proportional to its mass.
   $$\\sum \\vec{F} = m\\vec{a}$$
3. **Action-Reaction:** Whenever one object exerts a force on a second object, the second object exerts an equal and opposite force on the first. ($\\vec{F}_{AB} = -\\vec{F}_{BA}$)`,
        charCount: 1450,
        uploadedAt: new Date().toISOString()
      }
    ]
  },
  {
    id: "cs-python-tutor",
    name: "CS101 Python Mentor",
    description: "Your friendly virtual peer tutor for Python loops, lists, and basic syntax.",
    welcomeMessage: "Hey there! Ready to write some code? I am trained on our CS101 syllabus and core programming guidelines. Hit me with any python questions, debugging tasks, or logic queries!",
    systemInstruction: "You are a friendly, encouraging CS101 peer programmer. Do not write the full code for the student; instead, point out their logic errors, explain why code behaves the way it does, and guide them to write the correct syntax on their own.",
    accentColor: "emerald",
    enableThinking: false, // Standard fast mode (gemini-3.5-flash)
    avatar: "BookOpen",
    createdAt: new Date().toISOString(),
    documents: [
      {
        id: "doc-python-standards",
        name: "CS101_Python_Programming_Syllabus.md",
        type: "pasted",
        content: `## CS101 Programming Standards and Guidelines

### 1. Variables and Naming Rules
- Use snake_case for variable names (e.g., \`user_age\`, \`total_score\`).
- Variable names must be descriptive. Avoid single letters like \`x\` or \`y\` except as simple loop counters.
- Constants should be in ALL_CAPS (e.g., \`MAX_TRIES = 5\`).

### 2. Control Flow & Indentation
- Python uses 4 spaces for indentation. Consistent spacing is strictly required for block scoping.
- **Good conditional layout:**
\`\`\`python
if score >= 90:
    print("Grade: A")
elif score >= 80:
    print("Grade: B")
else:
    print("Grade: C")
\`\`\`

### 3. Python List Operations
- To add elements: \`list.append(item)\`
- To find length: \`len(list)\`
- To slice a list: \`list[start:end]\` where end index is exclusive.
- List indexes start at 0. Accessing an index out of bounds raises an \`IndexError\`.`,
        charCount: 920,
        uploadedAt: new Date().toISOString()
      }
    ]
  }
];

// Helper to load chatbots database
async function getChatbots() {
  try {
    const fileContent = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(fileContent);
  } catch (error) {
    // If file does not exist, seed with defaults
    await saveChatbots(DEFAULT_CHATBOTS);
    return DEFAULT_CHATBOTS;
  }
}

// Helper to save chatbots database
async function saveChatbots(chatbots: any[]) {
  await fs.writeFile(DB_PATH, JSON.stringify(chatbots, null, 2), "utf-8");
}

// ---------------- API ENDPOINTS ----------------

// Get all chatbots
app.get("/api/chatbots", async (req, res) => {
  try {
    const bots = await getChatbots();
    res.json(bots);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to read chatbots database", message: err.message });
  }
});

// Create/update a chatbot
app.post("/api/chatbots", async (req, res) => {
  try {
    const bots = await getChatbots();
    const updatedBot = req.body;

    if (!updatedBot.id) {
      updatedBot.id = "bot-" + Math.random().toString(36).substr(2, 9);
      updatedBot.createdAt = new Date().toISOString();
      updatedBot.documents = updatedBot.documents || [];
      bots.push(updatedBot);
    } else {
      const idx = bots.findIndex((b: any) => b.id === updatedBot.id);
      if (idx > -1) {
        // Keep documents if not provided in the update
        updatedBot.documents = updatedBot.documents || bots[idx].documents || [];
        updatedBot.createdAt = bots[idx].createdAt || new Date().toISOString();
        bots[idx] = updatedBot;
      } else {
        updatedBot.createdAt = new Date().toISOString();
        updatedBot.documents = updatedBot.documents || [];
        bots.push(updatedBot);
      }
    }

    await saveChatbots(bots);
    res.json(updatedBot);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to save chatbot", message: err.message });
  }
});

// Delete a chatbot
app.delete("/api/chatbots/:id", async (req, res) => {
  try {
    const bots = await getChatbots();
    const filtered = bots.filter((b: any) => b.id !== req.params.id);
    await saveChatbots(filtered);
    res.json({ success: true, id: req.params.id });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to delete chatbot", message: err.message });
  }
});

// Start/continue a chat session
app.post("/api/chatbots/:id/chat", async (req, res) => {
  const { id } = req.params;
  const { message, history } = req.body; // message: string, history: Array of { role: 'user'|'model', text: string }

  try {
    const bots = await getChatbots();
    const bot = bots.find((b: any) => b.id === id);

    if (!bot) {
      return res.status(404).json({ error: "Chatbot not found" });
    }

    // 1. Gather document grounding context
    let groundingContext = "";
    if (bot.documents && bot.documents.length > 0) {
      groundingContext = "\n\n=== GROUNDING COURSE DOCUMENTATION ===\n";
      bot.documents.forEach((doc: any) => {
        groundingContext += `\nDocument name: ${doc.name}\nContent:\n${doc.content}\n-----------------\n`;
      });
      groundingContext += "\nStudents expect you to answer questions using the guidelines above. If a concept is not covered in the document, answer accurately using your best knowledge, but clearly state that it is not explicitly mentioned in the official study documents.";
    }

    // 2. Setup full system instructions
    const systemInstruction = `${bot.systemInstruction || "You are a helpful study assistant."}${groundingContext}`;

    // 3. Format message contents for the @google/genai SDK
    // Conversational turns should match role: 'user' and role: 'model'
    const formattedContents: any[] = [];
    
    if (history && history.length > 0) {
      history.forEach((h: any) => {
        formattedContents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }]
        });
      });
    }

    // Append current message
    formattedContents.push({
      role: "user",
      parts: [{ text: message }]
    });

    // 4. Fallback to simulation if GEMINI_API_KEY is missing
    if (!ai) {
      console.log("Simulating chatbot response (API Key not available)");
      let simulatedResponse = `[Demo Mode] I received your query: "${message}".\n\n`;
      if (bot.documents && bot.documents.length > 0) {
        simulatedResponse += `Normally, I would reason over the pre-loaded study documents: ${bot.documents.map((d: any) => d.name).join(", ")}. Please add your GEMINI_API_KEY to the secrets menu to activate live AI generation.`;
      } else {
        simulatedResponse += `Please add your GEMINI_API_KEY to the secrets menu to activate live AI generation.`;
      }

      // Add a simulated pause for realism
      await new Promise((resolve) => setTimeout(resolve, 1000));
      return res.json({ text: simulatedResponse });
    }

    // 5. Select model and configure High Thinking mode if selected
    // Standard fast is 'gemini-3.5-flash'. High Thinking is 'gemini-3.1-pro-preview'.
    const modelToUse = bot.enableThinking ? "gemini-3.1-pro-preview" : "gemini-3.5-flash";
    
    const config: any = {
      systemInstruction: systemInstruction,
    };

    if (bot.enableThinking) {
      config.thinkingConfig = {
        thinkingLevel: ThinkingLevel.HIGH
      };
      // Do NOT set maxOutputTokens for High Thinking models (as requested in specifications)
    } else {
      // Standard config
      config.temperature = 0.7;
    }

    console.log(`Calling Gemini API using model: ${modelToUse} (Thinking: ${!!bot.enableThinking})`);

    const response = await ai.models.generateContent({
      model: modelToUse,
      contents: formattedContents,
      config: config
    });

    const replyText = response.text || "I was unable to generate a response. Please try again.";
    res.json({ text: replyText });

  } catch (err: any) {
    console.error("Gemini API Error:", err);
    res.status(500).json({ 
      error: "Gemini API failed to process request", 
      message: err.message,
      details: err.toString()
    });
  }
});

// ---------------- VITE MIDDLEWARE & STATIC FILE ROUTING ----------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Mount Vite dev server middleware in development
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve production build static files from dist directory
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`LMS Document Chatbot Builder running on http://localhost:${PORT}`);
  });
}

startServer();
