package com.nexus.plugin.systems;

import com.nexus.plugin.NexusPlugin;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

public class ConfigSystem {
    private final NexusPlugin plugin;
    private final ScheduledExecutorService scheduler;
    
    private Map<Integer, ShieldConfig> shieldLevels = new HashMap<>();
    private Map<Integer, NexusLevelConfig> nexusLevels = new HashMap<>();
    private Map<String, VipMultiplier> vipMultipliers = new HashMap<>();
    private EconomyRewards economyRewards = new EconomyRewards();
    private int placementTimerMinutes = 30;
    
    public ConfigSystem(NexusPlugin plugin) {
        this.plugin = plugin;
        this.scheduler = Executors.newSingleThreadScheduledExecutor();
        initializeDefaults();
    }
    
    private void initializeDefaults() {
        shieldLevels.put(1, new ShieldConfig(1200000, 24, 25));
        shieldLevels.put(2, new ShieldConfig(3000000, 48, 50));
        shieldLevels.put(3, new ShieldConfig(8000000, 72, 120));
        
        nexusLevels.put(1, new NexusLevelConfig(100, 5, 5000));
        nexusLevels.put(2, new NexusLevelConfig(200, 10, 15000));
        nexusLevels.put(3, new NexusLevelConfig(350, 15, 35000));
        nexusLevels.put(4, new NexusLevelConfig(500, 20, 75000));
        nexusLevels.put(5, new NexusLevelConfig(750, 30, 0));
        
        vipMultipliers.put("Guerreiro", new VipMultiplier(1.2, 1.2, 2));
        vipMultipliers.put("Lorde", new VipMultiplier(1.5, 1.3, 4));
        vipMultipliers.put("Mago", new VipMultiplier(1.8, 1.8, 6));
    }
    
    public void startSyncScheduler() {
        scheduler.scheduleAtFixedRate(this::syncFromApi, 0, 30, TimeUnit.SECONDS);
    }
    
    public void shutdown() {
        scheduler.shutdown();
    }
    
    public void syncFromApi() {
        loadShieldConfig();
        loadNexusConfig();
        loadVipConfig();
        loadEconomyConfig();
    }
    
    private void loadShieldConfig() {
        plugin.getApiClient().getRaw("/config/shield")
            .thenAccept(response -> {
                try {
                    JsonObject json = JsonParser.parseString(response).getAsJsonObject();
                    if (json.has("levels")) {
                        JsonObject levels = json.getAsJsonObject("levels");
                        for (int i = 1; i <= 5; i++) {
                            String key = String.valueOf(i);
                            if (levels.has(key)) {
                                JsonObject level = levels.getAsJsonObject(key);
                                int cost = level.get("cost").getAsInt();
                                int maxHours = level.get("maxHours").getAsInt();
                                int areaSize = getDefaultAreaSize(i);
                                shieldLevels.put(i, new ShieldConfig(cost, maxHours, areaSize));
                            }
                        }
                    }
                } catch (Exception e) {
                    plugin.getLogger().warn("Failed to parse shield config: " + e.getMessage());
                }
            });
    }
    
    private void loadNexusConfig() {
        plugin.getApiClient().getRaw("/config/nexus")
            .thenAccept(response -> {
                try {
                    JsonObject json = JsonParser.parseString(response).getAsJsonObject();
                    if (json.has("levels")) {
                        JsonObject levels = json.getAsJsonObject("levels");
                        for (int i = 1; i <= 5; i++) {
                            String key = String.valueOf(i);
                            if (levels.has(key)) {
                                JsonObject level = levels.getAsJsonObject(key);
                                int health = level.get("health").getAsInt();
                                int maxMembers = level.get("maxMembers").getAsInt();
                                int upgradeCost = level.get("upgradeCost").getAsInt();
                                nexusLevels.put(i, new NexusLevelConfig(health, maxMembers, upgradeCost));
                            }
                        }
                    }
                    if (json.has("placementTimer")) {
                        JsonObject timer = json.getAsJsonObject("placementTimer");
                        placementTimerMinutes = timer.get("minutes").getAsInt();
                    }
                } catch (Exception e) {
                    plugin.getLogger().warn("Failed to parse nexus config: " + e.getMessage());
                }
            });
    }
    
    private void loadVipConfig() {
        plugin.getApiClient().getRaw("/config/vip")
            .thenAccept(response -> {
                try {
                    JsonObject json = JsonParser.parseString(response).getAsJsonObject();
                    if (json.has("multipliers")) {
                        JsonObject multipliers = json.getAsJsonObject("multipliers");
                        for (String tier : new String[]{"Guerreiro", "Lorde", "Mago"}) {
                            if (multipliers.has(tier)) {
                                JsonObject mult = multipliers.getAsJsonObject(tier);
                                double xp = mult.get("xp").getAsDouble();
                                double rewards = mult.get("rewards").getAsDouble();
                                int sellSlots = mult.get("sellSlots").getAsInt();
                                vipMultipliers.put(tier, new VipMultiplier(xp, rewards, sellSlots));
                            }
                        }
                    }
                } catch (Exception e) {
                    plugin.getLogger().warn("Failed to parse vip config: " + e.getMessage());
                }
            });
    }
    
    private void loadEconomyConfig() {
        plugin.getApiClient().getRaw("/config/economy")
            .thenAccept(response -> {
                try {
                    JsonObject json = JsonParser.parseString(response).getAsJsonObject();
                    if (json.has("rewards")) {
                        JsonObject rewards = json.getAsJsonObject("rewards");
                        economyRewards = new EconomyRewards(
                            rewards.get("killReward").getAsInt(),
                            rewards.get("assistReward").getAsInt(),
                            rewards.get("dailyReward").getAsInt(),
                            rewards.get("weeklyVipReward").getAsInt(),
                            rewards.get("miningRewardPerBlock").getAsInt(),
                            rewards.get("objectiveCompletionMultiplier").getAsDouble()
                        );
                    }
                } catch (Exception e) {
                    plugin.getLogger().warn("Failed to parse economy config: " + e.getMessage());
                }
            });
    }
    
    public ShieldConfig getShieldConfig(int level) {
        return shieldLevels.getOrDefault(level, new ShieldConfig(1200000, 24, 25));
    }
    
    public NexusLevelConfig getNexusLevelConfig(int level) {
        return nexusLevels.getOrDefault(level, new NexusLevelConfig(100, 5, 5000));
    }
    
    public VipMultiplier getVipMultiplier(String tier) {
        return vipMultipliers.getOrDefault(tier, new VipMultiplier(1.0, 1.0, 0));
    }
    
    public EconomyRewards getEconomyRewards() {
        return economyRewards;
    }
    
    public int getPlacementTimerMinutes() {
        return placementTimerMinutes;
    }
    
    public static class ShieldConfig {
        public final int cost;
        public final int maxHours;
        public final int areaSize;
        
        public ShieldConfig(int cost, int maxHours, int areaSize) {
            this.cost = cost;
            this.maxHours = maxHours;
            this.areaSize = areaSize;
        }
    }
    
    public static class NexusLevelConfig {
        public final int health;
        public final int maxMembers;
        public final int upgradeCost;
        
        public NexusLevelConfig(int health, int maxMembers, int upgradeCost) {
            this.health = health;
            this.maxMembers = maxMembers;
            this.upgradeCost = upgradeCost;
        }
    }
    
    public static class VipMultiplier {
        public final double xp;
        public final double rewards;
        public final int sellSlots;
        
        public VipMultiplier(double xp, double rewards, int sellSlots) {
            this.xp = xp;
            this.rewards = rewards;
            this.sellSlots = sellSlots;
        }
    }
    
    public static class EconomyRewards {
        public final int killReward;
        public final int assistReward;
        public final int dailyReward;
        public final int weeklyVipReward;
        public final int miningRewardPerBlock;
        public final double objectiveCompletionMultiplier;
        
        public EconomyRewards() {
            this(50, 25, 100, 500, 1, 1.0);
        }
        
        public EconomyRewards(int killReward, int assistReward, int dailyReward, 
                             int weeklyVipReward, int miningRewardPerBlock, 
                             double objectiveCompletionMultiplier) {
            this.killReward = killReward;
            this.assistReward = assistReward;
            this.dailyReward = dailyReward;
            this.weeklyVipReward = weeklyVipReward;
            this.miningRewardPerBlock = miningRewardPerBlock;
            this.objectiveCompletionMultiplier = objectiveCompletionMultiplier;
        }
    }

    private int getDefaultAreaSize(int level) {
        switch (level) {
            case 1: return 25;
            case 2: return 50;
            case 3: return 120;
            default: return 25;
        }
    }
}
