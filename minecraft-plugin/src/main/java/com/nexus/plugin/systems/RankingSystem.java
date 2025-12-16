package com.nexus.plugin.systems;

import com.nexus.plugin.api.ApiClient;
import com.nexus.plugin.api.models.PlayerData;

import java.util.*;
import java.util.concurrent.CompletableFuture;

public class RankingSystem {
    private final ApiClient apiClient;
    
    public RankingSystem(ApiClient apiClient) {
        this.apiClient = apiClient;
    }
    
    public CompletableFuture<List<PlayerData>> getTopKills(int limit) {
        return apiClient.getList("/players/rankings/kills?limit=" + limit, PlayerData.class);
    }
    
    public CompletableFuture<List<PlayerData>> getTopKD(int limit) {
        return apiClient.getList("/players/rankings/kd?limit=" + limit, PlayerData.class);
    }
    
    public CompletableFuture<List<PlayerData>> getTopMining(int limit) {
        return apiClient.getList("/players/rankings/mining?limit=" + limit, PlayerData.class);
    }
    
    public CompletableFuture<List<PlayerData>> getTopPoints(int limit) {
        return apiClient.getList("/players/rankings/points?limit=" + limit, PlayerData.class);
    }
    
    public CompletableFuture<RankingPosition> getPlayerRanking(UUID playerUuid) {
        return apiClient.getList("/players", PlayerData.class).thenApply(players -> {
            String uuid = playerUuid.toString();
            
            List<PlayerData> byKills = new ArrayList<>(players);
            byKills.sort((a, b) -> Integer.compare(b.getKills(), a.getKills()));
            
            List<PlayerData> byKD = new ArrayList<>(players);
            byKD.sort((a, b) -> Double.compare(b.getKdRatio(), a.getKdRatio()));
            
            List<PlayerData> byMining = new ArrayList<>(players);
            byMining.sort((a, b) -> Integer.compare(b.getMiningBlocks(), a.getMiningBlocks()));
            
            List<PlayerData> byPoints = new ArrayList<>(players);
            byPoints.sort((a, b) -> Integer.compare(b.getPoints(), a.getPoints()));
            
            int killsRank = findRank(byKills, uuid);
            int kdRank = findRank(byKD, uuid);
            int miningRank = findRank(byMining, uuid);
            int pointsRank = findRank(byPoints, uuid);
            
            return new RankingPosition(killsRank, kdRank, miningRank, pointsRank);
        });
    }
    
    private int findRank(List<PlayerData> sortedList, String uuid) {
        for (int i = 0; i < sortedList.size(); i++) {
            if (uuid.equals(sortedList.get(i).getUuid())) {
                return i + 1;
            }
        }
        return -1;
    }
    
    public static class RankingPosition {
        public final int kills;
        public final int kd;
        public final int mining;
        public final int points;
        
        public RankingPosition(int kills, int kd, int mining, int points) {
            this.kills = kills;
            this.kd = kd;
            this.mining = mining;
            this.points = points;
        }
    }
}
