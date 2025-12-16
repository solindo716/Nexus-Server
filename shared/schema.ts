import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Times (Solar e Lunar - fixos)
export const teams = pgTable("teams", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  points: integer("points").notNull().default(0),
  buffActive: boolean("buff_active").notNull().default(false),
  buffExpiresAt: timestamp("buff_expires_at"),
  createdAt: timestamp("created_at").notNull().defaultNow()
});

export const insertTeamSchema = createInsertSchema(teams).omit({ id: true, createdAt: true });
export type InsertTeam = z.infer<typeof insertTeamSchema>;
export type Team = typeof teams.$inferSelect;

// Guildas
export const guilds = pgTable("guilds", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  tag: text("tag").notNull().default(""),
  teamId: varchar("team_id").notNull().references(() => teams.id),
  leaderId: text("leader_id"),
  level: integer("level").notNull().default(1),
  nexusHealth: integer("nexus_health").notNull().default(100),
  maxNexusHealth: integer("max_nexus_health").notNull().default(100),
  nexusActive: boolean("nexus_active").notNull().default(true),
  nexusPlaced: boolean("nexus_placed").notNull().default(false),
  nexusX: integer("nexus_x"),
  nexusY: integer("nexus_y"),
  nexusZ: integer("nexus_z"),
  nexusDimension: text("nexus_dimension"),
  coins: integer("coins").notNull().default(0),
  shieldActive: boolean("shield_active").notNull().default(false),
  shieldExpiresAt: timestamp("shield_expires_at"),
  debt: integer("debt").notNull().default(0),
  members: integer("members").notNull().default(1),
  createdAt: timestamp("created_at").notNull().defaultNow()
});

export const insertGuildSchema = createInsertSchema(guilds).omit({ id: true, createdAt: true });
export type InsertGuild = z.infer<typeof insertGuildSchema>;
export type Guild = typeof guilds.$inferSelect;

// Jogadores
export const players = pgTable("players", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  uuid: text("uuid").notNull().unique(),
  name: text("name").notNull(),
  level: integer("level").notNull().default(1),
  xp: integer("xp").notNull().default(0),
  kills: integer("kills").notNull().default(0),
  deaths: integer("deaths").notNull().default(0),
  points: integer("points").notNull().default(0),
  miningBlocks: integer("mining_blocks").notNull().default(0),
  coins: integer("coins").notNull().default(0),
  teamId: varchar("team_id").references(() => teams.id),
  guildId: varchar("guild_id").references(() => guilds.id),
  vipTier: text("vip_tier"),
  vipExpiresAt: timestamp("vip_expires_at"),
  online: boolean("online").notNull().default(false),
  lastSeen: timestamp("last_seen"),
  createdAt: timestamp("created_at").notNull().defaultNow()
});

export const insertPlayerSchema = createInsertSchema(players).omit({ id: true, createdAt: true });
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type Player = typeof players.$inferSelect;

// Objetivos (Bosses do Cataclysm)
export const objectives = pgTable("objectives", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mobName: text("mob_name").notNull(),
  rarity: text("rarity").notNull(),
  points: integer("points").notNull(),
  locationX: integer("location_x").notNull(),
  locationY: integer("location_y").notNull(),
  locationZ: integer("location_z").notNull(),
  dimension: text("dimension").notNull().default("overworld"),
  healthPercent: integer("health_percent").notNull().default(100),
  active: boolean("active").notNull().default(true),
  spawnedAt: timestamp("spawned_at").notNull().defaultNow(),
  despawnAt: timestamp("despawn_at"),
  completedByGuildId: varchar("completed_by_guild_id").references(() => guilds.id),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow()
});

export const insertObjectiveSchema = createInsertSchema(objectives).omit({ id: true, createdAt: true });
export type InsertObjective = z.infer<typeof insertObjectiveSchema>;
export type Objective = typeof objectives.$inferSelect;

// Transações de economia in-game
export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(),
  amount: integer("amount").notNull(),
  fromEntityType: text("from_entity_type"),
  fromEntityId: varchar("from_entity_id"),
  toEntityType: text("to_entity_type"),
  toEntityId: varchar("to_entity_id"),
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow()
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({ id: true, createdAt: true });
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactions.$inferSelect;

// Receitas (dinheiro real)
export const revenues = pgTable("revenues", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(),
  description: text("description").notNull(),
  amount: real("amount").notNull(),
  playerId: varchar("player_id").references(() => players.id),
  date: timestamp("date").notNull().defaultNow()
});

export const insertRevenueSchema = createInsertSchema(revenues).omit({ id: true });
export type InsertRevenue = z.infer<typeof insertRevenueSchema>;
export type Revenue = typeof revenues.$inferSelect;

// Despesas (dinheiro real)
export const expenses = pgTable("expenses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(),
  description: text("description").notNull(),
  amount: real("amount").notNull(),
  recurring: boolean("recurring").notNull().default(false),
  date: timestamp("date").notNull().defaultNow()
});

export const insertExpenseSchema = createInsertSchema(expenses).omit({ id: true });
export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type Expense = typeof expenses.$inferSelect;

// Itens à venda
export const shopItems = pgTable("shop_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  price: real("price").notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow()
});

export const insertShopItemSchema = createInsertSchema(shopItems).omit({ id: true, createdAt: true });
export type InsertShopItem = z.infer<typeof insertShopItemSchema>;
export type ShopItem = typeof shopItems.$inferSelect;

// Logs do sistema
export const systemLogs = pgTable("system_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(),
  message: text("message").notNull(),
  involvedPlayers: text("involved_players").array(),
  outcome: text("outcome"),
  createdAt: timestamp("created_at").notNull().defaultNow()
});

export const insertSystemLogSchema = createInsertSchema(systemLogs).omit({ id: true, createdAt: true });
export type InsertSystemLog = z.infer<typeof insertSystemLogSchema>;
export type SystemLog = typeof systemLogs.$inferSelect;

// Configurações do servidor
export const serverSettings = pgTable("server_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: text("category").notNull(),
  key: text("key").notNull(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

export const insertServerSettingSchema = createInsertSchema(serverSettings).omit({ id: true, updatedAt: true });
export type InsertServerSetting = z.infer<typeof insertServerSettingSchema>;
export type ServerSetting = typeof serverSettings.$inferSelect;

// Preços VIP
export const vipPricing = pgTable("vip_pricing", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tier: text("tier").notNull().unique(),
  price: real("price").notNull(),
  durationDays: integer("duration_days").notNull().default(30),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

export const insertVipPricingSchema = createInsertSchema(vipPricing).omit({ id: true, updatedAt: true });
export type InsertVipPricing = z.infer<typeof insertVipPricingSchema>;
export type VipPricing = typeof vipPricing.$inferSelect;

// Beneficios VIP
export const vipBenefits = pgTable("vip_benefits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tier: text("tier").notNull(),
  benefit: text("benefit").notNull(),
  description: text("description"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow()
});

export const insertVipBenefitSchema = createInsertSchema(vipBenefits).omit({ id: true, createdAt: true });
export type InsertVipBenefit = z.infer<typeof insertVipBenefitSchema>;
export type VipBenefit = typeof vipBenefits.$inferSelect;

// Users for admin authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull()
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
