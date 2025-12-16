package com.nexus.plugin.systems;

import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.api.ApiClient;
import com.nexus.plugin.api.models.PlayerData;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

public class EconomySystem {
    private final ApiClient apiClient;
    private final Map<UUID, Double> playerCoins = new ConcurrentHashMap<>();
    
    public EconomySystem(ApiClient apiClient) {
        this.apiClient = apiClient;
    }
    
    public void loadPlayerCoins(UUID playerUuid) {
        apiClient.get("/players/uuid/" + playerUuid.toString(), PlayerData.class)
            .thenAccept(player -> {
                if (player != null) {
                    playerCoins.put(playerUuid, player.getCoins());
                }
            });
    }
    
    public double getCoins(UUID playerUuid) {
        return playerCoins.getOrDefault(playerUuid, 0.0);
    }
    
    public void setCoins(UUID playerUuid, double amount) {
        playerCoins.put(playerUuid, amount);
        syncCoinsToApi(playerUuid, amount);
    }
    
    public void addCoins(UUID playerUuid, double amount) {
        double current = getCoins(playerUuid);
        double newAmount = current + amount;
        playerCoins.put(playerUuid, newAmount);
        syncCoinsToApi(playerUuid, newAmount);
    }
    
    public boolean removeCoins(UUID playerUuid, double amount) {
        double current = getCoins(playerUuid);
        if (current < amount) {
            return false;
        }
        double newAmount = current - amount;
        playerCoins.put(playerUuid, newAmount);
        syncCoinsToApi(playerUuid, newAmount);
        return true;
    }
    
    public boolean hasCoins(UUID playerUuid, double amount) {
        return getCoins(playerUuid) >= amount;
    }
    
    public boolean transfer(UUID from, UUID to, double amount) {
        if (!hasCoins(from, amount)) {
            return false;
        }
        removeCoins(from, amount);
        addCoins(to, amount);
        
        apiClient.post("/transactions", Map.of(
            "type", "transfer",
            "fromPlayer", from.toString(),
            "toPlayer", to.toString(),
            "amount", amount,
            "description", "Transferencia entre jogadores"
        ), Void.class);
        
        return true;
    }
    
    private void syncCoinsToApi(UUID playerUuid, double coins) {
        Map<String, Object> update = new HashMap<>();
        update.put("coins", coins);
        
        apiClient.patch("/players/uuid/" + playerUuid.toString(), update, PlayerData.class);
    }
    
    public void unloadPlayer(UUID playerUuid) {
        playerCoins.remove(playerUuid);
    }
    
    public void recordTransaction(String type, String playerId, double amount, String description) {
        Map<String, Object> transaction = new HashMap<>();
        transaction.put("type", type);
        transaction.put("playerId", playerId);
        transaction.put("amount", amount);
        transaction.put("description", description);
        
        apiClient.post("/transactions", transaction, Void.class);
    }
}
