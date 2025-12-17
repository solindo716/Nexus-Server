package com.nexus.plugin.systems;

import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.api.ApiClient;
import com.nexus.plugin.api.models.GuildData;
import com.nexus.plugin.utils.MessageUtils;
import net.minecraft.server.level.ServerPlayer;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

public class GuildSystem {
    private final ApiClient apiClient;
    private final Map<String, GuildData> guilds = new ConcurrentHashMap<>();
    private final Map<UUID, String> playerGuilds = new ConcurrentHashMap<>();
    private final Map<String, UUID> guildLeaders = new ConcurrentHashMap<>();
    private final Map<String, Set<UUID>> guildMembers = new ConcurrentHashMap<>();
    
    private static final int MAX_GUILDS_PER_TEAM = 6;
    
    public GuildSystem(ApiClient apiClient) {
        this.apiClient = apiClient;
    }
    
    public void refreshGuilds() {
        apiClient.getList("/guilds", GuildData.class).thenAccept(guildList -> {
            guilds.clear();
            for (GuildData guild : guildList) {
                guilds.put(guild.getId(), guild);
                if (guild.getLeaderId() != null) {
                    guildLeaders.put(guild.getId(), UUID.fromString(guild.getLeaderId()));
                }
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
            guildMembers.computeIfAbsent(guildId, k -> ConcurrentHashMap.newKeySet()).add(playerUuid);
        } else {
            String oldGuildId = playerGuilds.remove(playerUuid);
            if (oldGuildId != null) {
                Set<UUID> members = guildMembers.get(oldGuildId);
                if (members != null) members.remove(playerUuid);
            }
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
    
    public GuildData createGuild(String name, String tag, String teamId, UUID leaderUuid) {
        if (!canCreateGuildForTeam(teamId)) {
            NexusPlugin.LOGGER.warn("Time {} ja tem o maximo de guildas", teamId);
            return null;
        }
        
        Map<String, Object> guildData = new HashMap<>();
        guildData.put("name", name);
        guildData.put("tag", tag);
        guildData.put("teamId", teamId);
        guildData.put("leaderId", leaderUuid.toString());
        guildData.put("nexusLevel", 1);
        guildData.put("nexusHealth", 100);
        guildData.put("nexusActive", true);
        guildData.put("nexusPlaced", false);
        guildData.put("members", 1);
        
        try {
            GuildData guild = apiClient.post("/guilds", guildData, GuildData.class).get();
            if (guild != null) {
                guilds.put(guild.getId(), guild);
                playerGuilds.put(leaderUuid, guild.getId());
                guildLeaders.put(guild.getId(), leaderUuid);
                guildMembers.computeIfAbsent(guild.getId(), k -> ConcurrentHashMap.newKeySet()).add(leaderUuid);
                NexusPlugin.LOGGER.info("Guilda criada: {} [{}]", name, tag);
                return guild;
            }
        } catch (Exception e) {
            NexusPlugin.LOGGER.error("Erro ao criar guilda: {}", e.getMessage());
        }
        return null;
    }
    
    public boolean addPlayerToGuild(UUID playerUuid, String guildId) {
        GuildData guild = guilds.get(guildId);
        if (guild == null) return false;
        
        if (guild.getMembers() >= guild.getMaxMembers()) return false;
        
        playerGuilds.put(playerUuid, guildId);
        guildMembers.computeIfAbsent(guildId, k -> ConcurrentHashMap.newKeySet()).add(playerUuid);
        
        Map<String, Object> updates = new HashMap<>();
        updates.put("members", guild.getMembers() + 1);
        updateGuild(guildId, updates);
        
        Map<String, Object> playerUpdate = new HashMap<>();
        playerUpdate.put("guildId", guildId);
        apiClient.patch("/players/uuid/" + playerUuid.toString(), playerUpdate, Void.class);
        
        return true;
    }
    
    public boolean removePlayerFromGuild(UUID playerUuid, String guildId) {
        GuildData guild = guilds.get(guildId);
        if (guild == null) return false;
        
        playerGuilds.remove(playerUuid);
        Set<UUID> members = guildMembers.get(guildId);
        if (members != null) members.remove(playerUuid);
        
        Map<String, Object> updates = new HashMap<>();
        updates.put("members", Math.max(0, guild.getMembers() - 1));
        updateGuild(guildId, updates);
        
        Map<String, Object> playerUpdate = new HashMap<>();
        playerUpdate.put("guildId", null);
        apiClient.patch("/players/uuid/" + playerUuid.toString(), playerUpdate, Void.class);
        
        return true;
    }
    
    public boolean isGuildLeader(UUID playerUuid, String guildId) {
        UUID leaderId = guildLeaders.get(guildId);
        return leaderId != null && leaderId.equals(playerUuid);
    }
    
    public UUID getGuildLeader(String guildId) {
        return guildLeaders.get(guildId);
    }
    
    public void setNexusPlaced(String guildId, boolean placed, int x, int y, int z, String dimension) {
        Map<String, Object> updates = new HashMap<>();
        updates.put("nexusPlaced", placed);
        updates.put("nexusX", x);
        updates.put("nexusY", y);
        updates.put("nexusZ", z);
        updates.put("nexusDimension", dimension);
        updateGuild(guildId, updates);
    }
    
    public void setNexusHealth(String guildId, int health) {
        Map<String, Object> updates = new HashMap<>();
        updates.put("nexusHealth", health);
        updateGuild(guildId, updates);
    }
    
    public void setNexusDestroyed(String guildId) {
        Map<String, Object> updates = new HashMap<>();
        updates.put("nexusActive", false);
        updates.put("nexusHealth", 0);
        updateGuild(guildId, updates);
    }
    
    public boolean activateShield(String guildId, int shieldLevel) {
        GuildData guild = guilds.get(guildId);
        if (guild == null || !guild.isNexusActive()) return false;
        
        var shieldConfig = NexusPlugin.getInstance().getConfigSystem().getShieldConfig(shieldLevel);
        Instant expiresAt = Instant.now().plus(shieldConfig.maxHours, ChronoUnit.HOURS);
        
        Map<String, Object> updates = new HashMap<>();
        updates.put("shieldActive", true);
        updates.put("shieldExpiresAt", expiresAt.toString());
        updates.put("shieldLevel", shieldLevel);
        updateGuild(guildId, updates);
        
        return true;
    }
    
    public boolean deactivateShield(String guildId) {
        Map<String, Object> updates = new HashMap<>();
        updates.put("shieldActive", false);
        updates.put("shieldExpiresAt", null);
        updateGuild(guildId, updates);
        return true;
    }
    
    public String getShieldTimeRemaining(String guildId) {
        GuildData guild = guilds.get(guildId);
        if (guild == null || !guild.isShieldActive() || guild.getShieldExpiresAt() == null) {
            return "Inativo";
        }
        
        try {
            Instant expiresAt = Instant.parse(guild.getShieldExpiresAt());
            Instant now = Instant.now();
            
            if (now.isAfter(expiresAt)) {
                deactivateShield(guildId);
                return "Expirado";
            }
            
            long minutes = ChronoUnit.MINUTES.between(now, expiresAt);
            long hours = minutes / 60;
            minutes = minutes % 60;
            
            if (hours > 0) {
                return hours + "h " + minutes + "min";
            }
            return minutes + " minutos";
        } catch (Exception e) {
            return "Desconhecido";
        }
    }
    
    public void broadcastToGuild(String guildId, String message) {
        Set<UUID> members = guildMembers.get(guildId);
        if (members == null) return;
        
        for (UUID memberUuid : members) {
            ServerPlayer player = NexusPlugin.getInstance().getServer()
                .getPlayerList().getPlayer(memberUuid);
            if (player != null) {
                MessageUtils.sendInfo(player, "[Guilda] " + message);
            }
        }
    }
    
    public void disbandGuild(String guildId) {
        GuildData guild = guilds.get(guildId);
        if (guild == null) return;
        
        Set<UUID> members = guildMembers.get(guildId);
        if (members != null) {
            for (UUID memberUuid : new HashSet<>(members)) {
                playerGuilds.remove(memberUuid);
                
                ServerPlayer player = NexusPlugin.getInstance().getServer()
                    .getPlayerList().getPlayer(memberUuid);
                if (player != null) {
                    MessageUtils.sendError(player, "A guilda " + guild.getName() + " foi desfeita!");
                }
            }
        }
        
        guildMembers.remove(guildId);
        guildLeaders.remove(guildId);
        guilds.remove(guildId);
        
        apiClient.delete("/guilds/" + guildId, Void.class);
        
        NexusPlugin.LOGGER.info("Guilda {} foi desfeita", guild.getName());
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
