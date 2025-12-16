package com.nexus.plugin.systems;

import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.api.ApiClient;
import com.nexus.plugin.api.models.GuildData;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

public class GuildSystem {
    private final ApiClient apiClient;
    private final Map<String, GuildData> guilds = new ConcurrentHashMap<>();
    private final Map<UUID, String> playerGuilds = new ConcurrentHashMap<>();
    
    private static final int MAX_GUILDS_PER_TEAM = 6;
    
    public GuildSystem(ApiClient apiClient) {
        this.apiClient = apiClient;
    }
    
    public void refreshGuilds() {
        apiClient.getList("/guilds", GuildData.class).thenAccept(guildList -> {
            guilds.clear();
            for (GuildData guild : guildList) {
                guilds.put(guild.getId(), guild);
            }
            NexusPlugin.LOGGER.info("Guildas carregadas: " + guilds.size());
        });
    }
    
    public GuildData getGuild(String guildId) {
        return guilds.get(guildId);
    }
    
    public GuildData getGuildByName(String name) {
        return guilds.values().stream()
            .filter(g -> g.getName().equalsIgnoreCase(name))
            .findFirst()
            .orElse(null);
    }
    
    public GuildData getGuildByTag(String tag) {
        return guilds.values().stream()
            .filter(g -> g.getTag().equalsIgnoreCase(tag))
            .findFirst()
            .orElse(null);
    }
    
    public String getPlayerGuildId(UUID playerUuid) {
        return playerGuilds.get(playerUuid);
    }
    
    public GuildData getPlayerGuild(UUID playerUuid) {
        String guildId = playerGuilds.get(playerUuid);
        return guildId != null ? guilds.get(guildId) : null;
    }
    
    public void setPlayerGuild(UUID playerUuid, String guildId) {
        if (guildId != null) {
            playerGuilds.put(playerUuid, guildId);
        } else {
            playerGuilds.remove(playerUuid);
        }
    }
    
    public List<GuildData> getGuildsForTeam(String teamId) {
        return guilds.values().stream()
            .filter(g -> teamId.equals(g.getTeamId()))
            .toList();
    }
    
    public boolean canCreateGuildForTeam(String teamId) {
        long count = guilds.values().stream()
            .filter(g -> teamId.equals(g.getTeamId()))
            .count();
        return count < MAX_GUILDS_PER_TEAM;
    }
    
    public void createGuild(String name, String tag, String teamId, UUID leaderUuid) {
        if (!canCreateGuildForTeam(teamId)) {
            NexusPlugin.LOGGER.warn("Time {} ja tem o maximo de guildas", teamId);
            return;
        }
        
        Map<String, Object> guildData = new HashMap<>();
        guildData.put("name", name);
        guildData.put("tag", tag);
        guildData.put("teamId", teamId);
        guildData.put("nexusLevel", 1);
        guildData.put("nexusHealth", 100);
        guildData.put("nexusActive", true);
        guildData.put("members", 1);
        
        apiClient.post("/guilds", guildData, GuildData.class).thenAccept(guild -> {
            if (guild != null) {
                guilds.put(guild.getId(), guild);
                playerGuilds.put(leaderUuid, guild.getId());
                NexusPlugin.LOGGER.info("Guilda criada: {} [{}]", name, tag);
            }
        });
    }
    
    public void updateGuild(String guildId, Map<String, Object> updates) {
        apiClient.patch("/guilds/" + guildId, updates, GuildData.class).thenAccept(updated -> {
            if (updated != null) {
                guilds.put(guildId, updated);
            }
        });
    }
    
    public void upgradeNexus(String guildId) {
        GuildData guild = guilds.get(guildId);
        if (guild == null) return;
        
        int currentLevel = guild.getNexusLevel();
        if (currentLevel >= 5) {
            NexusPlugin.LOGGER.info("Nexus ja esta no nivel maximo");
            return;
        }
        
        int newLevel = currentLevel + 1;
        int newMaxHealth = switch (newLevel) {
            case 2 -> 200;
            case 3 -> 350;
            case 4 -> 500;
            case 5 -> 750;
            default -> 100;
        };
        
        Map<String, Object> updates = new HashMap<>();
        updates.put("nexusLevel", newLevel);
        updates.put("nexusHealth", newMaxHealth);
        
        updateGuild(guildId, updates);
    }
    
    public Collection<GuildData> getAllGuilds() {
        return guilds.values();
    }
}
