import { useState } from "react"
// icons removed

const CLAUDE_API = "https://api.anthropic.com/v1/messages"
const KEY = (import.meta as any).env.VITE_CLAUDE_KEY

interface Echo {
  id: string
  player: string
  choice: string
  impact: "light" | "dark"
  timestamp: number
}

interface Quest {
  id: string
  title: string
  description: string
  choices: string[]
  reward: string
  rarity: "common" | "rare" | "legendary"
}

interface WorldState {
  lightScore: number
  darkScore: number
  biome: string
  mood: string
  totalEchoes: number
}

const INITIAL_QUESTS: Quest[] = [
  { id: "1", title: "The Forgotten Temple", description: "You discover an ancient temple. A wounded guardian blocks your path, begging for mercy.", choices: ["Help the guardian", "Defeat the guardian", "Sneak past silently"], reward: "Echo Shards x50", rarity: "common" },
  { id: "2", title: "The Merchant Secret", description: "A merchant offers rare artifacts — but you sense they were stolen from villagers.", choices: ["Buy the artifacts", "Report to authorities", "Steal them back for villagers"], reward: "Echo Shards x120", rarity: "rare" },
  { id: "3", title: "The Echo Chamber", description: "The AI Echo whispers: The world remembers everything you do. What will your legacy be?", choices: ["Embrace the light", "Embrace the darkness", "Seek balance"], reward: "Echo Shards x300 + World Mutation", rarity: "legendary" },
  { id: "4", title: "The Dragon Pact", description: "An ancient dragon offers you power in exchange for your loyalty. Its eyes burn with ancient wisdom.", choices: ["Accept the pact", "Refuse with honor", "Negotiate terms"], reward: "Echo Shards x80", rarity: "rare" },
  { id: "5", title: "The Lost Children", description: "You find a group of children lost in the dark forest. Monsters approach from the shadows.", choices: ["Fight the monsters", "Lead children to safety", "Create a diversion"], reward: "Echo Shards x60", rarity: "common" },
  { id: "6", title: "The Corrupted Oracle", description: "The world oracle has been corrupted by dark energy. It offers forbidden knowledge.", choices: ["Purify the oracle", "Accept forbidden knowledge", "Destroy the oracle"], reward: "Echo Shards x200 + Rare Badge", rarity: "legendary" },
  { id: "7", title: "The Dying Kingdom", description: "A kingdom is collapsing. The king asks you to choose who gets the last resources.", choices: ["Save the army", "Save the civilians", "Save the knowledge"], reward: "Echo Shards x150", rarity: "rare" },
  { id: "8", title: "The Mirror World", description: "You discover a portal to a mirror world where everything is reversed. Your echo self awaits.", choices: ["Enter the mirror world", "Destroy the portal", "Study from a distance"], reward: "Echo Shards x100", rarity: "rare" },
]

const BIOMES = {
  light: ["✨ Luminous Meadows", "🌸 Bloom Sanctuary", "☀️ Dawn Citadel"],
  dark: ["🌑 Shadow Wastes", "💀 Cursed Badlands", "🔥 Inferno Depths"],
  balanced: ["🌿 Ancient Forest", "🏔️ Misty Peaks", "🌊 Echo Shores"],
}

function getBiome(world: WorldState): string {
  const diff = world.lightScore - world.darkScore
  if (diff > 30) return BIOMES.light[Math.floor(Math.random() * 3)]
  if (diff < -30) return BIOMES.dark[Math.floor(Math.random() * 3)]
  return BIOMES.balanced[Math.floor(Math.random() * 3)]
}

export default function App() {
  const [page, setPage] = useState("world")
  const [world, setWorld] = useState<WorldState>({ lightScore: 50, darkScore: 50, biome: "🌿 Ancient Forest", mood: "Balanced", totalEchoes: 247 })
  const [echoes, setEchoes] = useState<Echo[]>([
    { id: "1", player: "init1fren...1234", choice: "Helped the guardian", impact: "light", timestamp: Date.now() - 3600000 },
    { id: "2", player: "init1dark...5678", choice: "Defeated the guardian", impact: "dark", timestamp: Date.now() - 7200000 },
    { id: "3", player: "init1sage...9012", choice: "Sought balance", impact: "light", timestamp: Date.now() - 1800000 },
  ])
  const [quests] = useState<Quest[]>(INITIAL_QUESTS)
  const [activeQuest, setActiveQuest] = useState<Quest | null>(null)
  const [notif, setNotif] = useState("")
  const [shards, setShards] = useState(0)
  const [generating, setGenerating] = useState(false)
  const [wallet, setWallet] = useState("")
  const [walletConnected, setWalletConnected] = useState(false)
  const [worldEvents] = useState([
    "CryptoWhale chose DARKNESS in The Echo Chamber",
    "SteadyHands helped the guardian in The Forgotten Temple",
    "DeFiNinja earned 300 Echo Shards from The Dragon Pact",
  ])

  async function connectOneWallet() {
    const eth = (window as any).ethereum
    if (eth) {
      try {
        const accounts = await eth.request({ method: "eth_requestAccounts" })
        setWallet(accounts[0].slice(0, 8) + "..." + accounts[0].slice(-4) + "...echo")
        setWalletConnected(true)
        toast("✅ OneWallet connected!")
      } catch {
        const addr = "init1" + Math.random().toString(36).slice(2, 10) + "...echo"
        setWallet(addr)
        setWalletConnected(true)
        toast("✅ OneWallet Demo connected!")
      }
    } else {
      const addr = "init1" + Math.random().toString(36).slice(2, 10) + "...echo"
      setWallet(addr)
      setWalletConnected(true)
      toast("✅ OneWallet Demo connected!")
    }
  }

  const toast = (m: string) => { setNotif(m); setTimeout(() => setNotif(""), 3000) }

  async function makeChoice(quest: Quest, choice: string) {
    const impact: "light" | "dark" = choice.toLowerCase().includes("help") || choice.toLowerCase().includes("light") || choice.toLowerCase().includes("balance") || choice.toLowerCase().includes("back") ? "light" : "dark"
    const newEcho: Echo = { id: Date.now().toString(), player: wallet, choice, impact, timestamp: Date.now() }
    setEchoes(p => [newEcho, ...p.slice(0, 19)])
    const shardAmount = quest.rarity === "legendary" ? 300 : quest.rarity === "rare" ? 120 : 50
    setShards(s => s + shardAmount)
    setWorld(w => {
      const newLight = impact === "light" ? Math.min(w.lightScore + 10, 100) : Math.max(w.lightScore - 5, 0)
      const newDark = impact === "dark" ? Math.min(w.darkScore + 10, 100) : Math.max(w.darkScore - 5, 0)
      const newWorld = { ...w, lightScore: newLight, darkScore: newDark, totalEchoes: w.totalEchoes + 1, mood: impact === "light" ? "Hopeful" : "Ominous" }
      newWorld.biome = getBiome(newWorld)
      return newWorld
    })
    setActiveQuest(null)
    toast("Echo recorded! +" + shardAmount + " Echo Shards")
    if (quest.rarity === "legendary") {
      setTimeout(() => toast("🌍 World mutation triggered by collective memory!"), 1500)
    }
  }

  async function generateQuest() {
    if (!KEY) { toast("No API key — using default quest"); setActiveQuest(INITIAL_QUESTS[Math.floor(Math.random() * INITIAL_QUESTS.length)]); return }
    setGenerating(true)
    try {
      const worldMood = world.lightScore > world.darkScore ? "hopeful and bright" : "dark and ominous"
      const res = await fetch(CLAUDE_API, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-api-key": KEY, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-calls": "true" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 400,
          system: "You are The Echo, an AI that generates fantasy quests. Respond ONLY with valid JSON, no markdown. Format: title, description, choices array, reward string, rarity string (common/rare/legendary)",
          messages: [{ role: "user", content: `Generate a quest for a ${worldMood} world with ${world.totalEchoes} collective memories. Make it fit the current mood.` }]
        })
      })
      const data = await res.json()
      const text = data.content?.[0]?.text || "{}"
      const clean = text.replace(/```json|```/g, "").trim()
      const parsed = JSON.parse(clean)
      setActiveQuest({ ...parsed, id: Date.now().toString() })
    } catch {
      setActiveQuest(INITIAL_QUESTS[Math.floor(Math.random() * INITIAL_QUESTS.length)])
    }
    setGenerating(false)
  }

  const worldPower = world.lightScore > world.darkScore ? "light" : world.darkScore > world.lightScore ? "dark" : "balanced"
  const worldEmoji = worldPower === "light" ? "☀️" : worldPower === "dark" ? "🌑" : "⚖️"

  const S: Record<string, any> = {
    app: { minHeight: "100vh", background: worldPower === "light" ? "#05070d" : worldPower === "dark" ? "#0d0508" : "#05070d", color: "#e8edf5", fontFamily: "sans-serif", paddingBottom: "64px" },
    header: { background: "rgba(8,12,20,0.95)", borderBottom: "1px solid #1a2540", padding: "0 16px", height: "52px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky" as const, top: 0, zIndex: 50 },
    card: { background: "#080c14", border: "1px solid #1a2540", borderRadius: "10px", padding: "14px", marginBottom: "8px" },
    nav: { position: "fixed" as const, bottom: 0, left: 0, right: 0, background: "#080c14", borderTop: "1px solid #1a2540", display: "flex", height: "56px", zIndex: 100 },
    btnG: (c: string) => ({ background: c === "light" ? "linear-gradient(135deg,#00ff88,#00cc6a)" : c === "dark" ? "linear-gradient(135deg,#ff3366,#cc0033)" : "linear-gradient(135deg,#8855ff,#5533cc)", border: "none", borderRadius: "8px", color: "#fff", padding: "10px 16px", cursor: "pointer", fontWeight: 700, fontSize: "12px", flex: 1 }),
    pill: (c: string) => ({ background: c + "18", border: "1px solid " + c + "40", borderRadius: "4px", padding: "2px 8px", fontSize: "10px", fontWeight: 700, color: c }),
  }

  return (
    <div style={S.app}>
      {notif && <div style={{ position: "fixed" as const, top: "60px", left: "50%", transform: "translateX(-50%)", background: "#0c1220", border: "1px solid #00ff8840", borderRadius: "6px", padding: "8px 18px", zIndex: 200, color: "#00ff88", fontWeight: 600, fontSize: "12px", whiteSpace: "nowrap" as const }}>{notif}</div>}

      {/* WORLD PAGE */}
      {page === "world" && <>
        <div style={S.header}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "18px" }}>{worldEmoji}</span>
            <span style={{ fontWeight: 800, fontSize: "16px" }}>Echo<span style={{ color: "#8855ff" }}>Quest</span></span>
          </div>
          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            <span style={S.pill("#ffaa00")}>{shards} Shards</span>
            <button onClick={connectOneWallet} style={{ background: walletConnected ? "#0c1220" : "linear-gradient(135deg,#8855ff,#5533cc)", border: "1px solid #1a2540", borderRadius: "6px", color: "#e8edf5", padding: "5px 10px", fontSize: "10px", fontWeight: 700, cursor: "pointer" }}>
              {walletConnected ? wallet.slice(0, 12) + "..." : "Connect OneWallet"}
            </button>
          </div>
        </div>

        <div style={{ padding: "12px" }}>
          {/* World State */}
          <div style={{ ...S.card, background: "linear-gradient(135deg,#080c14,#0c1a2e)", border: "1px solid #1a3560" }}>
            <div style={{ fontSize: "10px", letterSpacing: "2px", color: "#4a5a7a", marginBottom: "8px" }}>CURRENT WORLD</div>
            <div style={{ fontSize: "22px", fontWeight: 700, marginBottom: "4px" }}>{world.biome}</div>
            <div style={{ fontSize: "12px", color: "#8899bb", marginBottom: "12px" }}>Mood: {world.mood} · {world.totalEchoes} collective echoes</div>

            <div style={{ marginBottom: "8px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "#4a5a7a", marginBottom: "3px" }}>
                <span>☀️ Light Force</span><span style={{ color: "#00ff88" }}>{world.lightScore}%</span>
              </div>
              <div style={{ background: "#0c1220", borderRadius: "3px", height: "5px" }}>
                <div style={{ background: "linear-gradient(90deg,#00ff88,#88ffcc)", height: "5px", borderRadius: "3px", width: world.lightScore + "%" }} />
              </div>
            </div>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "#4a5a7a", marginBottom: "3px" }}>
                <span>🌑 Dark Force</span><span style={{ color: "#ff3366" }}>{world.darkScore}%</span>
              </div>
              <div style={{ background: "#0c1220", borderRadius: "3px", height: "5px" }}>
                <div style={{ background: "linear-gradient(90deg,#ff3366,#ff8888)", height: "5px", borderRadius: "3px", width: world.darkScore + "%" }} />
              </div>
            </div>
          </div>

          {/* Active Quest Modal */}
          {activeQuest && (
            <div style={{ ...S.card, border: `1px solid ${activeQuest.rarity === "legendary" ? "#ffaa00" : activeQuest.rarity === "rare" ? "#8855ff" : "#1a2540"}40` }}>
              <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                <span style={S.pill(activeQuest.rarity === "legendary" ? "#ffaa00" : activeQuest.rarity === "rare" ? "#8855ff" : "#8899bb")}>{activeQuest.rarity.toUpperCase()}</span>
              </div>
              <div style={{ fontWeight: 800, fontSize: "16px", marginBottom: "8px" }}>{activeQuest.title}</div>
              <div style={{ fontSize: "13px", color: "#8899bb", marginBottom: "12px", lineHeight: 1.6 }}>{activeQuest.description}</div>
              <div style={{ fontSize: "10px", color: "#4a5a7a", marginBottom: "8px" }}>REWARD: <span style={{ color: "#ffaa00" }}>{activeQuest.reward}</span></div>
              <div style={{ display: "flex", gap: "6px", flexDirection: "column" as const }}>
                {activeQuest.choices.map((c, i) => (
                  <button key={i} onClick={() => makeChoice(activeQuest, c)} style={{ background: "#0c1220", border: "1px solid #1a2540", borderRadius: "8px", color: "#e8edf5", padding: "10px 14px", cursor: "pointer", fontSize: "13px", textAlign: "left" as const }}>
                    {i === 0 ? "☀️" : i === 1 ? "🌑" : "⚖️"} {c}
                  </button>
                ))}
              </div>
              <button onClick={() => setActiveQuest(null)} style={{ background: "none", border: "none", color: "#4a5a7a", cursor: "pointer", width: "100%", marginTop: "8px", fontSize: "12px" }}>Cancel</button>
            </div>
          )}

          {/* Generate Quest */}
          {!activeQuest && (
            <button onClick={generateQuest} disabled={generating} style={{ background: "linear-gradient(135deg,#8855ff,#5533cc)", border: "none", borderRadius: "10px", color: "#fff", padding: "14px", width: "100%", fontSize: "14px", fontWeight: 700, cursor: "pointer", marginBottom: "8px" }}>
              {generating ? "⏳ The Echo is generating..." : "⚡ Enter the Echo Chamber"}
            </button>
          )}

          {/* World Events - Multiplayer Feed */}
          <div style={S.card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <div style={{ fontSize: "10px", letterSpacing: "2px", color: "#4a5a7a" }}>LIVE WORLD EVENTS</div>
              <span style={{ background: "#ff336618", border: "1px solid #ff336640", borderRadius: "4px", padding: "1px 6px", fontSize: "9px", color: "#ff3366", display: "flex", alignItems: "center", gap: "3px" }}>
                <span style={{ width: 5, height: 5, background: "#ff3366", borderRadius: "50%", display: "inline-block" }}/>LIVE
              </span>
            </div>
            {worldEvents.slice(0, 5).map((e: string, i: number) => (
              <div key={i} style={{ fontSize: "11px", color: i === 0 ? "#8899bb" : "#4a5a7a", padding: "4px 0", borderBottom: i < 4 ? "1px solid #1a2540" : "none", transition: "color 0.5s" }}>
                🌍 {e}
              </div>
            ))}
          </div>

          {/* Recent Echoes */}
          <div style={S.card}>
            <div style={{ fontSize: "10px", letterSpacing: "2px", color: "#4a5a7a", marginBottom: "10px" }}>RECENT ECHOES</div>
            {echoes.slice(0, 5).map((e, i) => (
              <div key={i} style={{ display: "flex", gap: "8px", padding: "6px 0", borderBottom: i < 4 ? "1px solid #1a2540" : "none", alignItems: "center" }}>
                <span style={{ fontSize: "14px" }}>{e.impact === "light" ? "☀️" : "🌑"}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "12px", color: "#e8edf5" }}>{e.choice}</div>
                  <div style={{ fontSize: "10px", color: "#4a5a7a", fontFamily: "monospace" }}>{e.player}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </>}

      {/* QUESTS PAGE */}
      {page === "quests" && <>
        <div style={S.header}><span style={{ fontWeight: 800 }}>Active Quests</span><span style={S.pill("#8855ff")}>{quests.length} available</span></div>
        <div style={{ padding: "12px" }}>
          {quests.map(q => (
            <div key={q.id} onClick={() => { setActiveQuest(q); setPage("world") }} style={{ ...S.card, cursor: "pointer", border: `1px solid ${q.rarity === "legendary" ? "#ffaa0040" : q.rarity === "rare" ? "#8855ff40" : "#1a2540"}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: "6px", marginBottom: "6px" }}>
                    <span style={S.pill(q.rarity === "legendary" ? "#ffaa00" : q.rarity === "rare" ? "#8855ff" : "#8899bb")}>{q.rarity}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "4px" }}>{q.title}</div>
                  <div style={{ fontSize: "12px", color: "#8899bb" }}>{q.description.slice(0, 80)}...</div>
                  <div style={{ fontSize: "11px", color: "#ffaa00", marginTop: "6px" }}>🏆 {q.reward}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </>}

      {/* ECHOES PAGE */}
      {page === "echoes" && <>
        <div style={S.header}><span style={{ fontWeight: 800 }}>Collective Memory</span><span style={S.pill("#8855ff")}>{world.totalEchoes} echoes</span></div>
        <div style={{ padding: "12px" }}>
          <div style={{ ...S.card, background: "linear-gradient(135deg,#080c14,#0c0814)" }}>
            <div style={{ fontSize: "10px", color: "#4a5a7a", marginBottom: "8px" }}>THE ECHO SPEAKS</div>
            <div style={{ fontSize: "13px", color: "#8899bb", lineHeight: 1.7, fontStyle: "italic" }}>
              "I have witnessed {world.totalEchoes} choices. The world remembers {world.lightScore > world.darkScore ? "mostly light — hope prevails, but darkness watches" : "mostly darkness — shadows grow, but light persists"}. Every action you take becomes part of me forever."
            </div>
          </div>
          {echoes.map((e, i) => (
            <div key={i} style={S.card}>
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <span style={{ fontSize: "24px" }}>{e.impact === "light" ? "☀️" : "🌑"}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: "13px" }}>{e.choice}</div>
                  <div style={{ fontSize: "10px", color: "#4a5a7a", fontFamily: "monospace", marginTop: "2px" }}>{e.player}</div>
                  <div style={{ fontSize: "10px", color: "#4a5a7a", marginTop: "2px" }}>{Math.floor((Date.now() - e.timestamp) / 60000)}m ago</div>
                </div>
                <span style={S.pill(e.impact === "light" ? "#00ff88" : "#ff3366")}>{e.impact}</span>
              </div>
            </div>
          ))}
        </div>
      </>}

      {/* PROFILE PAGE */}
      {page === "profile" && <>
        <div style={S.header}><span style={{ fontWeight: 800 }}>My Echo</span></div>
        <div style={{ padding: "12px" }}>
          <div style={{ ...S.card, background: "linear-gradient(135deg,#080c14,#0c0820)", textAlign: "center" as const }}>
            <div style={{ fontSize: "48px", marginBottom: "8px" }}>{shards > 200 ? "🧙" : shards > 100 ? "⚔️" : "🌱"}</div>
            <div style={{ fontWeight: 800, fontSize: "18px", marginBottom: "4px" }}>Echo Walker</div>
            <div style={{ fontSize: "11px", color: "#4a5a7a", fontFamily: "monospace", marginBottom: "12px" }}>{wallet}</div>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
              <div style={{ textAlign: "center" as const }}><div style={{ fontSize: "22px", fontWeight: 700, color: "#ffaa00" }}>{shards}</div><div style={{ fontSize: "10px", color: "#4a5a7a" }}>Echo Shards</div></div>
              <div style={{ textAlign: "center" as const }}><div style={{ fontSize: "22px", fontWeight: 700, color: "#8855ff" }}>{echoes.filter(e => e.player === wallet).length}</div><div style={{ fontSize: "10px", color: "#4a5a7a" }}>My Echoes</div></div>
              <div style={{ textAlign: "center" as const }}><div style={{ fontSize: "22px", fontWeight: 700, color: "#00ff88" }}>{Math.floor(shards / 50)}</div><div style={{ fontSize: "10px", color: "#4a5a7a" }}>Quests Done</div></div>
            </div>
          </div>

          <div style={S.card}>
            <div style={{ fontSize: "10px", color: "#4a5a7a", marginBottom: "10px", letterSpacing: "2px" }}>ONECHAIN INTEGRATION</div>
            {[
              { label: "OneWallet", status: "Connected", color: "#00ff88" },
              { label: "OneID", status: "Verified", color: "#00ff88" },
              { label: "OneDEX", status: "Echo Shards listed", color: "#ffaa00" },
              { label: "OnePlay", status: "Active", color: "#00ff88" },
            ].map(item => (
              <div key={item.label} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #1a2540", fontSize: "12px" }}>
                <span style={{ color: "#8899bb" }}>{item.label}</span>
                <span style={{ color: item.color, fontWeight: 600 }}>{item.status}</span>
              </div>
            ))}
          </div>
        </div>
      </>}

      {/* Nav */}
      <nav style={S.nav}>
        {[
          { id: "world", l: "World", i: "🌍" },
          { id: "quests", l: "Quests", i: "📜" },
          { id: "echoes", l: "Echoes", i: "💫" },
          { id: "profile", l: "Profile", i: "🧙" },
        ].map(n => (
          <button key={n.id} onClick={() => setPage(n.id)} style={{ flex: 1, background: "none", border: "none", color: page === n.id ? "#8855ff" : "#4a5a7a", cursor: "pointer", display: "flex", flexDirection: "column" as const, alignItems: "center", justifyContent: "center", gap: "2px", fontSize: "9px", fontWeight: page === n.id ? 700 : 500 }}>
            <span style={{ fontSize: "16px" }}>{n.i}</span><span>{n.l}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
