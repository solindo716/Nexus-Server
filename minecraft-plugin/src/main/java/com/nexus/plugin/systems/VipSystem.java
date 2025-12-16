package com.nexus.plugin.systems;

import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.api.ApiClient;
import com.nexus.plugin.api.models.PlayerData;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

public class VipSystem {
    private final ApiClient apiClient;
    private final Map<UUID, String> playerVipTiers = new ConcurrentHashMap<>();
    private final Map<UUID, Date> playerVipExpiry = new ConcurrentHashMap<>();
    
    public VipSystem(ApiClient apiClient) {
        this.apiClient = apiClient;
    }
    
    public void loadPlayerVip(UUID playerUuid) {
        apiClient.get("/players/uuid/" + playerUuid.toString(), PlayerData.class)
            .thenAccept(player -> {
                if (player != null && player.hasVip()) {
                    playerVipTiers.put(playerUuid, player.getVipTier());
                    playerVipExpiry.put(playerUuid, player.getVipExpiresAt());
                } else {
                    playerVipTiers.remove(playerUuid);
                    playerVipExpiry.remove(playerUuid);
                }
            });
    }
    
    public String getPlayerVipTier(UUID playerUuid) {
        return playerVipTiers.get(playerUuid);
    }
    
    public boolean hasVip(UUID playerUuid) {
        String tier = playerVipTiers.get(playerUuid);
        if (tier == null) return false;
        
        Date expiry = playerVipExpiry.get(playerUuid);
        if (expiry == null) return false;
        
        return expiry.after(new Date());
    }
    
    public boolean hasVipTier(UUID playerUuid, String tier) {
        String playerTier = playerVipTiers.get(playerUuid);
        if (playerTier == null) return false;
        return playerTier.equalsIgnoreCase(tier) || isHigherTier(playerTier, tier);
    }
    
    private boolean isHigherTier(String playerTier, String requiredTier) {
        int playerLevel = getTierLevel(playerTier);
        int requiredLevel = getTierLevel(requiredTier);
        return playerLevel >= requiredLevel;
    }
    
    private int getTierLevel(String tier) {
        return switch (tier.toLowerCase()) {
            case "guerreiro" -> 1;
            case "lorde" -> 2;
            case "mago" -> 3;
            default -> 0;
        };
    }
    
    public void setVip(UUID playerUuid, String tier, int durationDays) {
        Map<String, Object> body = new HashMap<>();
        body.put("tier", tier);
        body.put("durationDays", durationDays);
        
        apiClient.post("/players/uuid/" + playerUuid.toString() + "/vip", body, PlayerData.class)
            .thenAccept(player -> {
                if (player != null) {
                    playerVipTiers.put(playerUuid, tier);
                    playerVipExpiry.put(playerUuid, player.getVipExpiresAt());
                    NexusPlugin.LOGGER.info("VIP {} definido para jogador {}", tier, playerUuid);
                }
            });
    }
    
    public void removeVip(UUID playerUuid) {
        apiClient.delete("/players/uuid/" + playerUuid.toString() + "/vip")
            .thenAccept(success -> {
                if (success) {
                    playerVipTiers.remove(playerUuid);
                    playerVipExpiry.remove(playerUuid);
                    NexusPlugin.LOGGER.info("VIP removido do jogador {}", playerUuid);
                }
            });
    }
    
    public double getXpMultiplier(UUID playerUuid) {
        String tier = getPlayerVipTier(playerUuid);
        return NexusPlugin.getInstance().getConfig().getXpMultiplier(tier);
    }
    
    public double getRewardBonus(UUID playerUuid) {
        String tier = getPlayerVipTier(playerUuid);
        return NexusPlugin.getInstance().getConfig().getRewardBonus(tier);
    }
    
    public int getShopSlots(UUID playerUuid) {
        String tier = getPlayerVipTier(playerUuid);
        return NexusPlugin.getInstance().getConfig().getShopSlots(tier);
    }
    
    public void unloadPlayer(UUID playerUuid) {
        playerVipTiers.remove(playerUuid);
        playerVipExpiry.remove(playerUuid);
    }
}
