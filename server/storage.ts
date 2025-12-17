import { 
  type User, type InsertUser,
  type Team, type InsertTeam,
  type Guild, type InsertGuild,
  type Player, type InsertPlayer,
  type Objective, type InsertObjective,
  type Transaction, type InsertTransaction,
  type Revenue, type InsertRevenue,
  type Expense, type InsertExpense,
  type ShopItem, type InsertShopItem,
  type SystemLog, type InsertSystemLog,
  type ServerSetting, type InsertServerSetting,
  type VipPricing, type InsertVipPricing,
  type VipBenefit, type InsertVipBenefit,
  users, teams, guilds, players, objectives, transactions,
  revenues, expenses, shopItems, systemLogs, serverSettings, vipPricing, vipBenefits
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Teams
  getAllTeams(): Promise<Team[]>;
  getTeam(id: string): Promise<Team | undefined>;
  getTeamByName(name: string): Promise<Team | undefined>;
  createTeam(team: InsertTeam): Promise<Team>;
  updateTeam(id: string, data: Partial<InsertTeam>): Promise<Team | undefined>;

  // Guilds
  getAllGuilds(): Promise<Guild[]>;
  getGuild(id: string): Promise<Guild | undefined>;
  getGuildsByTeam(teamId: string): Promise<Guild[]>;
  createGuild(guild: InsertGuild): Promise<Guild>;
  updateGuild(id: string, data: Partial<InsertGuild>): Promise<Guild | undefined>;
  deleteGuild(id: string): Promise<boolean>;
  countGuildsByTeam(teamId: string): Promise<number>;

  // Players
  getAllPlayers(): Promise<Player[]>;
  getPlayer(id: string): Promise<Player | undefined>;
  getPlayerByUuid(uuid: string): Promise<Player | undefined>;
  getPlayersByGuild(guildId: string): Promise<Player[]>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  updatePlayer(id: string, data: Partial<InsertPlayer>): Promise<Player | undefined>;
  deletePlayer(id: string): Promise<boolean>;
  getOnlinePlayers(): Promise<Player[]>;
  getTopPlayersByKills(limit: number): Promise<Player[]>;
  getTopPlayersByKD(limit: number): Promise<Player[]>;
  getTopPlayersByMining(limit: number): Promise<Player[]>;
  getTopPlayersByPoints(limit: number): Promise<Player[]>;

  // Objectives
  getAllObjectives(): Promise<Objective[]>;
  getObjective(id: string): Promise<Objective | undefined>;
  getActiveObjectives(): Promise<Objective[]>;
  getCompletedObjectives(): Promise<Objective[]>;
  createObjective(objective: InsertObjective): Promise<Objective>;
  updateObjective(id: string, data: Partial<InsertObjective>): Promise<Objective | undefined>;
  deleteObjective(id: string): Promise<boolean>;

  // Transactions
  getAllTransactions(): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;

  // Revenues
  getAllRevenues(): Promise<Revenue[]>;
  createRevenue(revenue: InsertRevenue): Promise<Revenue>;
  deleteRevenue(id: string): Promise<boolean>;
  getTotalRevenue(): Promise<number>;

  // Expenses
  getAllExpenses(): Promise<Expense[]>;
  createExpense(expense: InsertExpense): Promise<Expense>;
  deleteExpense(id: string): Promise<boolean>;
  getTotalExpenses(): Promise<number>;
  getRecurringExpenses(): Promise<Expense[]>;

  // Shop Items
  getAllShopItems(): Promise<ShopItem[]>;
  createShopItem(item: InsertShopItem): Promise<ShopItem>;
  updateShopItem(id: string, data: Partial<InsertShopItem>): Promise<ShopItem | undefined>;
  deleteShopItem(id: string): Promise<boolean>;

  // System Logs
  getAllLogs(): Promise<SystemLog[]>;
  getRecentLogs(limit: number): Promise<SystemLog[]>;
  createLog(log: InsertSystemLog): Promise<SystemLog>;

  // Server Settings
  getAllSettings(): Promise<ServerSetting[]>;
  getSetting(category: string, key: string): Promise<ServerSetting | undefined>;
  getSettingsByCategory(category: string): Promise<ServerSetting[]>;
  upsertSetting(setting: InsertServerSetting): Promise<ServerSetting>;

  // VIP Pricing
  getAllVipPricing(): Promise<VipPricing[]>;
  upsertVipPricing(pricing: InsertVipPricing): Promise<VipPricing>;
  
  // VIP Benefits
  getAllVipBenefits(): Promise<VipBenefit[]>;
  getVipBenefitsByTier(tier: string): Promise<VipBenefit[]>;
  createVipBenefit(benefit: InsertVipBenefit): Promise<VipBenefit>;
  updateVipBenefit(id: string, data: Partial<InsertVipBenefit>): Promise<VipBenefit | undefined>;
  deleteVipBenefit(id: string): Promise<boolean>;
  
  // VIP Players
  getVipPlayers(): Promise<Player[]>;
  countVipPlayersByTier(tier: string): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  // Teams
  async getAllTeams(): Promise<Team[]> {
    return db.select().from(teams);
  }

  async getTeam(id: string): Promise<Team | undefined> {
    const [team] = await db.select().from(teams).where(eq(teams.id, id));
    return team;
  }

  async getTeamByName(name: string): Promise<Team | undefined> {
    const [team] = await db.select().from(teams).where(eq(teams.name, name));
    return team;
  }

  async createTeam(team: InsertTeam): Promise<Team> {
    const [created] = await db.insert(teams).values(team).returning();
    return created;
  }

  async updateTeam(id: string, data: Partial<InsertTeam>): Promise<Team | undefined> {
    const [updated] = await db.update(teams).set(data).where(eq(teams.id, id)).returning();
    return updated;
  }

  // Guilds
  async getAllGuilds(): Promise<Guild[]> {
    return db.select().from(guilds);
  }

  async getGuild(id: string): Promise<Guild | undefined> {
    const [guild] = await db.select().from(guilds).where(eq(guilds.id, id));
    return guild;
  }

  async getGuildsByTeam(teamId: string): Promise<Guild[]> {
    return db.select().from(guilds).where(eq(guilds.teamId, teamId));
  }

  async createGuild(guild: InsertGuild): Promise<Guild> {
    const [created] = await db.insert(guilds).values(guild).returning();
    return created;
  }

  async updateGuild(id: string, data: Partial<InsertGuild>): Promise<Guild | undefined> {
    const [updated] = await db.update(guilds).set(data).where(eq(guilds.id, id)).returning();
    return updated;
  }

  async deleteGuild(id: string): Promise<boolean> {
    const result = await db.delete(guilds).where(eq(guilds.id, id));
    return true;
  }

  async countGuildsByTeam(teamId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(guilds).where(eq(guilds.teamId, teamId));
    return Number(result[0]?.count || 0);
  }

  // Players
  async getAllPlayers(): Promise<Player[]> {
    return db.select().from(players);
  }

  async getPlayer(id: string): Promise<Player | undefined> {
    const [player] = await db.select().from(players).where(eq(players.id, id));
    return player;
  }

  async getPlayerByUuid(uuid: string): Promise<Player | undefined> {
    const [player] = await db.select().from(players).where(eq(players.uuid, uuid));
    return player;
  }

  async getPlayersByGuild(guildId: string): Promise<Player[]> {
    return db.select().from(players).where(eq(players.guildId, guildId));
  }

  async createPlayer(player: InsertPlayer): Promise<Player> {
    const [created] = await db.insert(players).values(player).returning();
    return created;
  }

  async updatePlayer(id: string, data: Partial<InsertPlayer>): Promise<Player | undefined> {
    const [updated] = await db.update(players).set(data).where(eq(players.id, id)).returning();
    return updated;
  }

  async deletePlayer(id: string): Promise<boolean> {
    await db.delete(players).where(eq(players.id, id));
    return true;
  }

  async getOnlinePlayers(): Promise<Player[]> {
    return db.select().from(players).where(eq(players.online, true));
  }

  async getTopPlayersByKills(limit: number): Promise<Player[]> {
    return db.select().from(players).orderBy(desc(players.kills)).limit(limit);
  }

  async getTopPlayersByKD(limit: number): Promise<Player[]> {
    return db.select().from(players).orderBy(
      desc(sql`CASE WHEN ${players.deaths} = 0 THEN ${players.kills} ELSE ${players.kills}::float / ${players.deaths} END`)
    ).limit(limit);
  }

  async getTopPlayersByMining(limit: number): Promise<Player[]> {
    return db.select().from(players).orderBy(desc(players.miningBlocks)).limit(limit);
  }

  async getTopPlayersByPoints(limit: number): Promise<Player[]> {
    return db.select().from(players).orderBy(desc(players.points)).limit(limit);
  }

  // Objectives
  async getAllObjectives(): Promise<Objective[]> {
    return db.select().from(objectives);
  }

  async getObjective(id: string): Promise<Objective | undefined> {
    const [objective] = await db.select().from(objectives).where(eq(objectives.id, id));
    return objective;
  }

  async getActiveObjectives(): Promise<Objective[]> {
    return db.select().from(objectives).where(eq(objectives.active, true));
  }

  async getCompletedObjectives(): Promise<Objective[]> {
    return db.select().from(objectives).where(eq(objectives.active, false)).orderBy(desc(objectives.completedAt));
  }

  async createObjective(objective: InsertObjective): Promise<Objective> {
    const [created] = await db.insert(objectives).values(objective).returning();
    return created;
  }

  async updateObjective(id: string, data: Partial<InsertObjective>): Promise<Objective | undefined> {
    const [updated] = await db.update(objectives).set(data).where(eq(objectives.id, id)).returning();
    return updated;
  }

  async deleteObjective(id: string): Promise<boolean> {
    await db.delete(objectives).where(eq(objectives.id, id));
    return true;
  }

  // Transactions
  async getAllTransactions(): Promise<Transaction[]> {
    return db.select().from(transactions).orderBy(desc(transactions.createdAt));
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [created] = await db.insert(transactions).values(transaction).returning();
    return created;
  }

  // Revenues
  async getAllRevenues(): Promise<Revenue[]> {
    return db.select().from(revenues).orderBy(desc(revenues.date));
  }

  async createRevenue(revenue: InsertRevenue): Promise<Revenue> {
    const [created] = await db.insert(revenues).values(revenue).returning();
    return created;
  }

  async deleteRevenue(id: string): Promise<boolean> {
    await db.delete(revenues).where(eq(revenues.id, id));
    return true;
  }

  async getTotalRevenue(): Promise<number> {
    const result = await db.select({ total: sql<number>`COALESCE(SUM(amount), 0)` }).from(revenues);
    return Number(result[0]?.total || 0);
  }

  // Expenses
  async getAllExpenses(): Promise<Expense[]> {
    return db.select().from(expenses).orderBy(desc(expenses.date));
  }

  async createExpense(expense: InsertExpense): Promise<Expense> {
    const [created] = await db.insert(expenses).values(expense).returning();
    return created;
  }

  async deleteExpense(id: string): Promise<boolean> {
    await db.delete(expenses).where(eq(expenses.id, id));
    return true;
  }

  async getTotalExpenses(): Promise<number> {
    const result = await db.select({ total: sql<number>`COALESCE(SUM(amount), 0)` }).from(expenses);
    return Number(result[0]?.total || 0);
  }

  async getRecurringExpenses(): Promise<Expense[]> {
    return db.select().from(expenses).where(eq(expenses.recurring, true));
  }

  // Shop Items
  async getAllShopItems(): Promise<ShopItem[]> {
    return db.select().from(shopItems);
  }

  async createShopItem(item: InsertShopItem): Promise<ShopItem> {
    const [created] = await db.insert(shopItems).values(item).returning();
    return created;
  }

  async updateShopItem(id: string, data: Partial<InsertShopItem>): Promise<ShopItem | undefined> {
    const [updated] = await db.update(shopItems).set(data).where(eq(shopItems.id, id)).returning();
    return updated;
  }

  async deleteShopItem(id: string): Promise<boolean> {
    await db.delete(shopItems).where(eq(shopItems.id, id));
    return true;
  }

  // System Logs
  async getAllLogs(): Promise<SystemLog[]> {
    return db.select().from(systemLogs).orderBy(desc(systemLogs.createdAt));
  }

  async getRecentLogs(limit: number): Promise<SystemLog[]> {
    return db.select().from(systemLogs).orderBy(desc(systemLogs.createdAt)).limit(limit);
  }

  async createLog(log: InsertSystemLog): Promise<SystemLog> {
    const [created] = await db.insert(systemLogs).values(log).returning();
    return created;
  }

  // Server Settings
  async getAllSettings(): Promise<ServerSetting[]> {
    return db.select().from(serverSettings);
  }

  async getSetting(category: string, key: string): Promise<ServerSetting | undefined> {
    const [setting] = await db.select().from(serverSettings)
      .where(and(eq(serverSettings.category, category), eq(serverSettings.key, key)));
    return setting;
  }

  async getSettingsByCategory(category: string): Promise<ServerSetting[]> {
    return db.select().from(serverSettings).where(eq(serverSettings.category, category));
  }

  async upsertSetting(setting: InsertServerSetting): Promise<ServerSetting> {
    const existing = await this.getSetting(setting.category, setting.key);
    if (existing) {
      const [updated] = await db.update(serverSettings)
        .set({ value: setting.value, updatedAt: new Date() })
        .where(eq(serverSettings.id, existing.id))
        .returning();
      return updated;
    }
    const [created] = await db.insert(serverSettings).values(setting).returning();
    return created;
  }

  // VIP Pricing
  async getAllVipPricing(): Promise<VipPricing[]> {
    return db.select().from(vipPricing);
  }

  async upsertVipPricing(pricing: InsertVipPricing): Promise<VipPricing> {
    const [existing] = await db.select().from(vipPricing).where(eq(vipPricing.tier, pricing.tier));
    if (existing) {
      const [updated] = await db.update(vipPricing)
        .set({ price: pricing.price, durationDays: pricing.durationDays, updatedAt: new Date() })
        .where(eq(vipPricing.id, existing.id))
        .returning();
      return updated;
    }
    const [created] = await db.insert(vipPricing).values(pricing).returning();
    return created;
  }

  // VIP Benefits
  async getAllVipBenefits(): Promise<VipBenefit[]> {
    return db.select().from(vipBenefits);
  }

  async getVipBenefitsByTier(tier: string): Promise<VipBenefit[]> {
    return db.select().from(vipBenefits).where(eq(vipBenefits.tier, tier));
  }

  async createVipBenefit(benefit: InsertVipBenefit): Promise<VipBenefit> {
    const [created] = await db.insert(vipBenefits).values(benefit).returning();
    return created;
  }

  async updateVipBenefit(id: string, data: Partial<InsertVipBenefit>): Promise<VipBenefit | undefined> {
    const [updated] = await db.update(vipBenefits).set(data).where(eq(vipBenefits.id, id)).returning();
    return updated;
  }

  async deleteVipBenefit(id: string): Promise<boolean> {
    await db.delete(vipBenefits).where(eq(vipBenefits.id, id));
    return true;
  }

  // VIP Players
  async getVipPlayers(): Promise<Player[]> {
    return db.select().from(players).where(sql`${players.vipTier} IS NOT NULL`);
  }

  async countVipPlayersByTier(tier: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` })
      .from(players)
      .where(eq(players.vipTier, tier));
    return result[0]?.count || 0;
  }
}

export const storage = new DatabaseStorage();
