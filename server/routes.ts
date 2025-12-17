import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertTeamSchema, insertGuildSchema, insertPlayerSchema,
  insertObjectiveSchema, insertTransactionSchema, insertRevenueSchema,
  insertExpenseSchema, insertShopItemSchema, insertSystemLogSchema,
  insertServerSettingSchema, insertVipPricingSchema, insertVipBenefitSchema
} from "@shared/schema";

const MAX_GUILDS_PER_TEAM = 6;

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Initialize fixed teams if not exist
  async function initializeTeams() {
    const solar = await storage.getTeamByName("Solar");
    const lunar = await storage.getTeamByName("Lunar");
    if (!solar) {
      await storage.createTeam({ name: "Solar", points: 0, buffActive: false });
    }
    if (!lunar) {
      await storage.createTeam({ name: "Lunar", points: 0, buffActive: false });
    }
  }
  await initializeTeams();

  // Initialize VIP pricing if not exist
  async function initializeVipPricing() {
    const existing = await storage.getAllVipPricing();
    if (existing.length === 0) {
      await storage.upsertVipPricing({ tier: "Guerreiro", price: 15.0, durationDays: 30 });
      await storage.upsertVipPricing({ tier: "Lorde", price: 25.0, durationDays: 30 });
      await storage.upsertVipPricing({ tier: "Mago", price: 40.0, durationDays: 30 });
    }
  }
  await initializeVipPricing();

  // Initialize VIP benefits if not exist
  async function initializeVipBenefits() {
    const existing = await storage.getAllVipBenefits();
    if (existing.length === 0) {
      // Guerreiro benefits (entrada)
      await storage.createVipBenefit({ tier: "Guerreiro", benefit: "+2 slots de venda na loja", active: true });
      await storage.createVipBenefit({ tier: "Guerreiro", benefit: "+20% nas recompensas diarias", active: true });
      await storage.createVipBenefit({ tier: "Guerreiro", benefit: "1 item raro semanal", active: true });
      await storage.createVipBenefit({ tier: "Guerreiro", benefit: "XP 1.2x", active: true });
      await storage.createVipBenefit({ tier: "Guerreiro", benefit: "Fila prioritaria", active: true });
      await storage.createVipBenefit({ tier: "Guerreiro", benefit: "Acesso a area VIP no spawn", active: true });
      
      // Lorde benefits (intermediario)
      await storage.createVipBenefit({ tier: "Lorde", benefit: "+4 slots de venda", active: true });
      await storage.createVipBenefit({ tier: "Lorde", benefit: "+30% nas recompensas diarias", active: true });
      await storage.createVipBenefit({ tier: "Lorde", benefit: "2 itens raros semanais", active: true });
      await storage.createVipBenefit({ tier: "Lorde", benefit: "XP 1.5x", active: true });
      await storage.createVipBenefit({ tier: "Lorde", benefit: "Tag colorida no chat", active: true });
      await storage.createVipBenefit({ tier: "Lorde", benefit: "Bonus de coins ao destruir Nexus", active: true });
      
      // Mago benefits (topo)
      await storage.createVipBenefit({ tier: "Mago", benefit: "+6 slots de venda", active: true });
      await storage.createVipBenefit({ tier: "Mago", benefit: "+80% nas recompensas diarias", active: true });
      await storage.createVipBenefit({ tier: "Mago", benefit: "3 itens raros semanais", active: true });
      await storage.createVipBenefit({ tier: "Mago", benefit: "XP 1.8x", active: true });
      await storage.createVipBenefit({ tier: "Mago", benefit: "Maior bonus de coins ao destruir Nexus", active: true });
      await storage.createVipBenefit({ tier: "Mago", benefit: "Area VIP especial no spawn", active: true });
    }
  }
  await initializeVipBenefits();

  // Initialize server config if not exist
  async function initializeServerConfig() {
    const existingSettings = await storage.getAllSettings();
    if (existingSettings.length === 0) {
      // Shield settings per nexus level
      await storage.upsertSetting({
        category: "shield",
        key: "levels",
        value: {
          "1": { cost: 1000, maxHours: 6 },
          "2": { cost: 2000, maxHours: 12 },
          "3": { cost: 3500, maxHours: 18 },
          "4": { cost: 5000, maxHours: 24 },
          "5": { cost: 7500, maxHours: 48 }
        }
      });
      
      // Nexus settings per level
      await storage.upsertSetting({
        category: "nexus",
        key: "levels",
        value: {
          "1": { health: 100, maxMembers: 5, upgradeCost: 5000 },
          "2": { health: 200, maxMembers: 10, upgradeCost: 15000 },
          "3": { health: 350, maxMembers: 15, upgradeCost: 35000 },
          "4": { health: 500, maxMembers: 20, upgradeCost: 75000 },
          "5": { health: 750, maxMembers: 30, upgradeCost: 0 }
        }
      });
      
      // Placement timer (minutes)
      await storage.upsertSetting({
        category: "nexus",
        key: "placementTimer",
        value: { minutes: 30 }
      });
      
      // VIP multipliers
      await storage.upsertSetting({
        category: "vip",
        key: "multipliers",
        value: {
          "Guerreiro": { xp: 1.2, rewards: 1.2, sellSlots: 2 },
          "Lorde": { xp: 1.5, rewards: 1.3, sellSlots: 4 },
          "Mago": { xp: 1.8, rewards: 1.8, sellSlots: 6 }
        }
      });
      
      // Economy settings
      await storage.upsertSetting({
        category: "economy",
        key: "rewards",
        value: {
          killReward: 50,
          assistReward: 25,
          dailyReward: 100,
          weeklyVipReward: 500,
          miningRewardPerBlock: 1,
          objectiveCompletionMultiplier: 1.0
        }
      });
      
      // API settings
      await storage.upsertSetting({
        category: "api",
        key: "sync",
        value: {
          syncIntervalSeconds: 30,
          webhookEnabled: false,
          webhookUrl: ""
        }
      });
    }
  }
  await initializeServerConfig();

  // === TEAMS ===
  app.get("/api/teams", async (req, res) => {
    try {
      const teams = await storage.getAllTeams();
      res.json(teams);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch teams" });
    }
  });

  app.get("/api/teams/:id", async (req, res) => {
    try {
      const team = await storage.getTeam(req.params.id);
      if (!team) return res.status(404).json({ error: "Team not found" });
      res.json(team);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch team" });
    }
  });

  app.patch("/api/teams/:id", async (req, res) => {
    try {
      const updated = await storage.updateTeam(req.params.id, req.body);
      if (!updated) return res.status(404).json({ error: "Team not found" });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update team" });
    }
  });

  // === GUILDS ===
  app.get("/api/guilds", async (req, res) => {
    try {
      const guilds = await storage.getAllGuilds();
      res.json(guilds);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch guilds" });
    }
  });

  app.get("/api/guilds/:id", async (req, res) => {
    try {
      const guild = await storage.getGuild(req.params.id);
      if (!guild) return res.status(404).json({ error: "Guild not found" });
      res.json(guild);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch guild" });
    }
  });

  app.get("/api/teams/:teamId/guilds", async (req, res) => {
    try {
      const guilds = await storage.getGuildsByTeam(req.params.teamId);
      res.json(guilds);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch guilds" });
    }
  });

  app.post("/api/guilds", async (req, res) => {
    try {
      const parsed = insertGuildSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
      
      const guildCount = await storage.countGuildsByTeam(parsed.data.teamId);
      if (guildCount >= MAX_GUILDS_PER_TEAM) {
        return res.status(400).json({ error: `Maximum ${MAX_GUILDS_PER_TEAM} guilds per team allowed` });
      }
      
      const guild = await storage.createGuild(parsed.data);
      await storage.createLog({ type: "guild", message: `Guild "${guild.name}" created`, outcome: "success" });
      res.status(201).json(guild);
    } catch (error) {
      res.status(500).json({ error: "Failed to create guild" });
    }
  });

  app.patch("/api/guilds/:id", async (req, res) => {
    try {
      const updated = await storage.updateGuild(req.params.id, req.body);
      if (!updated) return res.status(404).json({ error: "Guild not found" });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update guild" });
    }
  });

  app.delete("/api/guilds/:id", async (req, res) => {
    try {
      const guild = await storage.getGuild(req.params.id);
      if (!guild) return res.status(404).json({ error: "Guild not found" });
      await storage.deleteGuild(req.params.id);
      await storage.createLog({ type: "guild", message: `Guild "${guild.name}" deleted`, outcome: "success" });
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete guild" });
    }
  });

  // === PLAYERS ===
  app.get("/api/players", async (req, res) => {
    try {
      const players = await storage.getAllPlayers();
      res.json(players);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch players" });
    }
  });

  app.get("/api/players/online", async (req, res) => {
    try {
      const players = await storage.getOnlinePlayers();
      res.json(players);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch online players" });
    }
  });

  app.get("/api/players/rankings/kills", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const players = await storage.getTopPlayersByKills(limit);
      res.json(players);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rankings" });
    }
  });

  app.get("/api/players/rankings/kd", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const players = await storage.getTopPlayersByKD(limit);
      res.json(players);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rankings" });
    }
  });

  app.get("/api/players/rankings/mining", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const players = await storage.getTopPlayersByMining(limit);
      res.json(players);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rankings" });
    }
  });

  app.get("/api/players/rankings/points", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const players = await storage.getTopPlayersByPoints(limit);
      res.json(players);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rankings" });
    }
  });

  app.get("/api/players/uuid/:uuid", async (req, res) => {
    try {
      const player = await storage.getPlayerByUuid(req.params.uuid);
      if (!player) return res.status(404).json({ error: "Player not found" });
      res.json(player);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch player" });
    }
  });

  app.patch("/api/players/uuid/:uuid", async (req, res) => {
    try {
      const player = await storage.getPlayerByUuid(req.params.uuid);
      if (!player) return res.status(404).json({ error: "Player not found" });
      const updated = await storage.updatePlayer(player.id, req.body);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update player" });
    }
  });

  app.patch("/api/players/uuid/:uuid/stats", async (req, res) => {
    try {
      const player = await storage.getPlayerByUuid(req.params.uuid);
      if (!player) return res.status(404).json({ error: "Player not found" });
      
      const updates: any = {};
      
      if (req.body.incrementKills) {
        updates.kills = (player.kills || 0) + req.body.incrementKills;
      }
      if (req.body.incrementDeaths) {
        updates.deaths = (player.deaths || 0) + req.body.incrementDeaths;
      }
      if (req.body.addXp) {
        updates.xp = (player.xp || 0) + req.body.addXp;
      }
      if (req.body.addMiningBlocks) {
        updates.miningBlocks = (player.miningBlocks || 0) + req.body.addMiningBlocks;
      }
      if (req.body.addPoints) {
        updates.points = (player.points || 0) + req.body.addPoints;
      }
      
      const updated = await storage.updatePlayer(player.id, updates);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update player stats" });
    }
  });

  app.post("/api/players/uuid/:uuid/vip", async (req, res) => {
    try {
      const player = await storage.getPlayerByUuid(req.params.uuid);
      if (!player) return res.status(404).json({ error: "Player not found" });
      
      const { tier, durationDays } = req.body;
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + (durationDays || 30));
      
      const updated = await storage.updatePlayer(player.id, {
        vipTier: tier,
        vipExpiresAt: expiresAt
      });
      
      await storage.createLog({ 
        type: "vip", 
        message: `VIP ${tier} set for player ${player.name} (${durationDays} days)`, 
        outcome: "success" 
      });
      
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to set VIP" });
    }
  });

  app.delete("/api/players/uuid/:uuid/vip", async (req, res) => {
    try {
      const player = await storage.getPlayerByUuid(req.params.uuid);
      if (!player) return res.status(404).json({ error: "Player not found" });
      
      await storage.updatePlayer(player.id, {
        vipTier: null,
        vipExpiresAt: null
      });
      
      await storage.createLog({ 
        type: "vip", 
        message: `VIP removed from player ${player.name}`, 
        outcome: "success" 
      });
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to remove VIP" });
    }
  });

  app.get("/api/players/:id", async (req, res) => {
    try {
      const player = await storage.getPlayer(req.params.id);
      if (!player) return res.status(404).json({ error: "Player not found" });
      res.json(player);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch player" });
    }
  });

  app.get("/api/guilds/:guildId/players", async (req, res) => {
    try {
      const players = await storage.getPlayersByGuild(req.params.guildId);
      res.json(players);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch players" });
    }
  });

  app.post("/api/players", async (req, res) => {
    try {
      const parsed = insertPlayerSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
      const player = await storage.createPlayer(parsed.data);
      res.status(201).json(player);
    } catch (error) {
      res.status(500).json({ error: "Failed to create player" });
    }
  });

  app.patch("/api/players/:id", async (req, res) => {
    try {
      const updated = await storage.updatePlayer(req.params.id, req.body);
      if (!updated) return res.status(404).json({ error: "Player not found" });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update player" });
    }
  });

  app.delete("/api/players/:id", async (req, res) => {
    try {
      await storage.deletePlayer(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete player" });
    }
  });

  // === OBJECTIVES ===
  app.get("/api/objectives", async (req, res) => {
    try {
      const objectives = await storage.getAllObjectives();
      res.json(objectives);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch objectives" });
    }
  });

  app.get("/api/objectives/active", async (req, res) => {
    try {
      const objectives = await storage.getActiveObjectives();
      res.json(objectives);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch active objectives" });
    }
  });

  app.get("/api/objectives/completed", async (req, res) => {
    try {
      const objectives = await storage.getCompletedObjectives();
      res.json(objectives);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch completed objectives" });
    }
  });

  app.get("/api/objectives/:id", async (req, res) => {
    try {
      const objective = await storage.getObjective(req.params.id);
      if (!objective) return res.status(404).json({ error: "Objective not found" });
      res.json(objective);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch objective" });
    }
  });

  app.post("/api/objectives", async (req, res) => {
    try {
      const body = { ...req.body };
      if (body.despawnAt && typeof body.despawnAt === 'string') {
        body.despawnAt = new Date(body.despawnAt);
      }
      if (body.spawnedAt && typeof body.spawnedAt === 'string') {
        body.spawnedAt = new Date(body.spawnedAt);
      }
      if (body.completedAt && typeof body.completedAt === 'string') {
        body.completedAt = new Date(body.completedAt);
      }
      const parsed = insertObjectiveSchema.safeParse(body);
      if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
      const objective = await storage.createObjective(parsed.data);
      await storage.createLog({ type: "objective", message: `Objective "${objective.mobName}" spawned`, outcome: "success" });
      res.status(201).json(objective);
    } catch (error) {
      res.status(500).json({ error: "Failed to create objective" });
    }
  });

  app.patch("/api/objectives/:id", async (req, res) => {
    try {
      const updated = await storage.updateObjective(req.params.id, req.body);
      if (!updated) return res.status(404).json({ error: "Objective not found" });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update objective" });
    }
  });

  app.delete("/api/objectives/:id", async (req, res) => {
    try {
      await storage.deleteObjective(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete objective" });
    }
  });

  // === TRANSACTIONS ===
  app.get("/api/transactions", async (req, res) => {
    try {
      const transactions = await storage.getAllTransactions();
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  app.post("/api/transactions", async (req, res) => {
    try {
      const parsed = insertTransactionSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
      const transaction = await storage.createTransaction(parsed.data);
      res.status(201).json(transaction);
    } catch (error) {
      res.status(500).json({ error: "Failed to create transaction" });
    }
  });

  // === REVENUES ===
  app.get("/api/revenues", async (req, res) => {
    try {
      const revenues = await storage.getAllRevenues();
      res.json(revenues);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch revenues" });
    }
  });

  app.get("/api/revenues/total", async (req, res) => {
    try {
      const total = await storage.getTotalRevenue();
      res.json({ total });
    } catch (error) {
      res.status(500).json({ error: "Failed to get total revenue" });
    }
  });

  app.post("/api/revenues", async (req, res) => {
    try {
      const parsed = insertRevenueSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
      const revenue = await storage.createRevenue(parsed.data);
      res.status(201).json(revenue);
    } catch (error) {
      res.status(500).json({ error: "Failed to create revenue" });
    }
  });

  app.delete("/api/revenues/:id", async (req, res) => {
    try {
      await storage.deleteRevenue(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete revenue" });
    }
  });

  // === EXPENSES ===
  app.get("/api/expenses", async (req, res) => {
    try {
      const expenses = await storage.getAllExpenses();
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch expenses" });
    }
  });

  app.get("/api/expenses/total", async (req, res) => {
    try {
      const total = await storage.getTotalExpenses();
      res.json({ total });
    } catch (error) {
      res.status(500).json({ error: "Failed to get total expenses" });
    }
  });

  app.get("/api/expenses/recurring", async (req, res) => {
    try {
      const expenses = await storage.getRecurringExpenses();
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recurring expenses" });
    }
  });

  app.post("/api/expenses", async (req, res) => {
    try {
      const parsed = insertExpenseSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
      const expense = await storage.createExpense(parsed.data);
      res.status(201).json(expense);
    } catch (error) {
      res.status(500).json({ error: "Failed to create expense" });
    }
  });

  app.delete("/api/expenses/:id", async (req, res) => {
    try {
      await storage.deleteExpense(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete expense" });
    }
  });

  // === SHOP ITEMS ===
  app.get("/api/shop-items", async (req, res) => {
    try {
      const items = await storage.getAllShopItems();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch shop items" });
    }
  });

  app.post("/api/shop-items", async (req, res) => {
    try {
      const parsed = insertShopItemSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
      const item = await storage.createShopItem(parsed.data);
      res.status(201).json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to create shop item" });
    }
  });

  app.patch("/api/shop-items/:id", async (req, res) => {
    try {
      const updated = await storage.updateShopItem(req.params.id, req.body);
      if (!updated) return res.status(404).json({ error: "Shop item not found" });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update shop item" });
    }
  });

  app.delete("/api/shop-items/:id", async (req, res) => {
    try {
      await storage.deleteShopItem(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete shop item" });
    }
  });

  // === LOGS ===
  app.get("/api/logs", async (req, res) => {
    try {
      const logs = await storage.getAllLogs();
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch logs" });
    }
  });

  app.get("/api/logs/recent", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const logs = await storage.getRecentLogs(limit);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recent logs" });
    }
  });

  app.post("/api/logs", async (req, res) => {
    try {
      const parsed = insertSystemLogSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
      const log = await storage.createLog(parsed.data);
      res.status(201).json(log);
    } catch (error) {
      res.status(500).json({ error: "Failed to create log" });
    }
  });

  // === SETTINGS ===
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getAllSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.get("/api/config/:category", async (req, res) => {
    try {
      const settings = await storage.getSettingsByCategory(req.params.category);
      const result: Record<string, any> = {};
      settings.forEach(s => {
        result[s.key] = s.value;
      });
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch config" });
    }
  });

  app.put("/api/config/:category/:key", async (req, res) => {
    try {
      const setting = await storage.upsertSetting({
        category: req.params.category,
        key: req.params.key,
        value: req.body
      });
      await storage.createLog({ 
        type: "config", 
        message: `Config ${req.params.category}/${req.params.key} updated`, 
        outcome: "success" 
      });
      res.json(setting);
    } catch (error) {
      res.status(500).json({ error: "Failed to save config" });
    }
  });

  app.get("/api/settings/:category/:key", async (req, res) => {
    try {
      const setting = await storage.getSetting(req.params.category, req.params.key);
      if (!setting) return res.status(404).json({ error: "Setting not found" });
      res.json(setting);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch setting" });
    }
  });

  app.post("/api/settings", async (req, res) => {
    try {
      const parsed = insertServerSettingSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
      const setting = await storage.upsertSetting(parsed.data);
      res.json(setting);
    } catch (error) {
      res.status(500).json({ error: "Failed to save setting" });
    }
  });

  // === VIP PRICING ===
  app.get("/api/vip-pricing", async (req, res) => {
    try {
      const pricing = await storage.getAllVipPricing();
      res.json(pricing);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch VIP pricing" });
    }
  });

  app.post("/api/vip-pricing", async (req, res) => {
    try {
      const parsed = insertVipPricingSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
      const pricing = await storage.upsertVipPricing(parsed.data);
      res.json(pricing);
    } catch (error) {
      res.status(500).json({ error: "Failed to save VIP pricing" });
    }
  });

  // === VIP BENEFITS ===
  app.get("/api/vip-benefits", async (req, res) => {
    try {
      const benefits = await storage.getAllVipBenefits();
      res.json(benefits);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch VIP benefits" });
    }
  });

  app.get("/api/vip-benefits/:tier", async (req, res) => {
    try {
      const benefits = await storage.getVipBenefitsByTier(req.params.tier);
      res.json(benefits);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch VIP benefits" });
    }
  });

  app.post("/api/vip-benefits", async (req, res) => {
    try {
      const parsed = insertVipBenefitSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
      const benefit = await storage.createVipBenefit(parsed.data);
      res.json(benefit);
    } catch (error) {
      res.status(500).json({ error: "Failed to create VIP benefit" });
    }
  });

  app.patch("/api/vip-benefits/:id", async (req, res) => {
    try {
      const benefit = await storage.updateVipBenefit(req.params.id, req.body);
      if (!benefit) return res.status(404).json({ error: "Benefit not found" });
      res.json(benefit);
    } catch (error) {
      res.status(500).json({ error: "Failed to update VIP benefit" });
    }
  });

  app.delete("/api/vip-benefits/:id", async (req, res) => {
    try {
      await storage.deleteVipBenefit(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete VIP benefit" });
    }
  });

  // === VIP PLAYERS ===
  app.get("/api/vip-players", async (req, res) => {
    try {
      const players = await storage.getVipPlayers();
      res.json(players);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch VIP players" });
    }
  });

  app.get("/api/vip-stats", async (req, res) => {
    try {
      const vipPlayers = await storage.getVipPlayers();
      const guerreiros = await storage.countVipPlayersByTier("Guerreiro");
      const lordes = await storage.countVipPlayersByTier("Lorde");
      const magos = await storage.countVipPlayersByTier("Mago");
      
      const pricing = await storage.getAllVipPricing();
      const priceMap: Record<string, number> = {};
      pricing.forEach(p => priceMap[p.tier] = p.price);
      
      const monthlyRevenue = 
        (guerreiros * (priceMap["Guerreiro"] || 0)) +
        (lordes * (priceMap["Lorde"] || 0)) +
        (magos * (priceMap["Mago"] || 0));
      
      res.json({
        totalVips: vipPlayers.length,
        guerreiros,
        lordes,
        magos,
        monthlyRevenue
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch VIP stats" });
    }
  });

  // Assign VIP to player
  app.post("/api/players/:id/vip", async (req, res) => {
    try {
      const { tier, durationDays } = req.body;
      if (!tier) return res.status(400).json({ error: "VIP tier is required" });
      
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + (durationDays || 30));
      
      const player = await storage.updatePlayer(req.params.id, {
        vipTier: tier,
        vipExpiresAt: expiresAt
      });
      if (!player) return res.status(404).json({ error: "Player not found" });
      res.json(player);
    } catch (error) {
      res.status(500).json({ error: "Failed to assign VIP" });
    }
  });

  // Remove VIP from player
  app.delete("/api/players/:id/vip", async (req, res) => {
    try {
      const player = await storage.updatePlayer(req.params.id, {
        vipTier: null,
        vipExpiresAt: null
      });
      if (!player) return res.status(404).json({ error: "Player not found" });
      res.json(player);
    } catch (error) {
      res.status(500).json({ error: "Failed to remove VIP" });
    }
  });

  // === DASHBOARD STATS ===
  app.get("/api/stats/dashboard", async (req, res) => {
    try {
      const teams = await storage.getAllTeams();
      const guilds = await storage.getAllGuilds();
      const players = await storage.getAllPlayers();
      const onlinePlayers = await storage.getOnlinePlayers();
      const objectives = await storage.getActiveObjectives();
      const totalRevenue = await storage.getTotalRevenue();
      const totalExpenses = await storage.getTotalExpenses();

      const solar = teams.find(t => t.name === "Solar");
      const lunar = teams.find(t => t.name === "Lunar");

      res.json({
        teams: {
          solar: {
            ...solar,
            guildCount: guilds.filter(g => g.teamId === solar?.id).length,
            playerCount: players.filter(p => {
              const guild = guilds.find(g => g.id === p.guildId);
              return guild?.teamId === solar?.id;
            }).length
          },
          lunar: {
            ...lunar,
            guildCount: guilds.filter(g => g.teamId === lunar?.id).length,
            playerCount: players.filter(p => {
              const guild = guilds.find(g => g.id === p.guildId);
              return guild?.teamId === lunar?.id;
            }).length
          }
        },
        totalGuilds: guilds.length,
        totalPlayers: players.length,
        onlineCount: onlinePlayers.length,
        activeObjectives: objectives.length,
        balance: totalRevenue - totalExpenses
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  return httpServer;
}
