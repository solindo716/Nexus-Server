package com.nexus.plugin.systems;

import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.api.ApiClient;
import com.nexus.plugin.api.models.TeamData;
import net.minecraft.server.level.ServerPlayer;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

public class TeamSystem {
    private final ApiClient apiClient;
    private final Map<String, TeamData> teams = new ConcurrentHashMap<>();
    private final Map<UUID, String> playerTeams = new ConcurrentHashMap<>();
    private final Set<UUID> playersWhoChoseTeam = ConcurrentHashMap.newKeySet();
    
    public TeamSystem(ApiClient apiClient) {
        this.apiClient = apiClient;
    }
    
    public void initialize() {
        refreshTeams();
    }
    
    public void refreshTeams() {
        apiClient.getList("/teams", TeamData.class).thenAccept(teamList -> {
            teams.clear();
            for (TeamData team : teamList) {
                teams.put(team.getId(), team);
            }
            NexusPlugin.LOGGER.info("Times carregados: Solar e Lunar");
        });
    }
    
    public TeamData getTeam(String teamId) {
        return teams.get(teamId);
    }
    
    public TeamData getTeamByName(String name) {
        return teams.values().stream()
            .filter(t -> t.getName().equalsIgnoreCase(name))
            .findFirst()
            .orElse(null);
    }
    
    public String getTeamName(String teamId) {
        TeamData team = teams.get(teamId);
        return team != null ? team.getName() : "Desconhecido";
    }
    
    public TeamData getSolarTeam() {
        return getTeamByName("Solar");
    }
    
    public TeamData getLunarTeam() {
        return getTeamByName("Lunar");
    }
    
    public String getPlayerTeamId(UUID playerUuid) {
        return playerTeams.get(playerUuid);
    }
    
    public TeamData getPlayerTeam(UUID playerUuid) {
        String teamId = playerTeams.get(playerUuid);
        return teamId != null ? teams.get(teamId) : null;
    }
    
    public void setPlayerTeam(UUID playerUuid, String teamId) {
        if (teamId != null) {
            playerTeams.put(playerUuid, teamId);
            
            Map<String, Object> update = new HashMap<>();
            update.put("teamId", teamId);
            apiClient.patch("/players/uuid/" + playerUuid.toString(), update, Void.class);
        } else {
            playerTeams.remove(playerUuid);
        }
    }
    
    public boolean hasPlayerChosenTeam(UUID playerUuid) {
        return playersWhoChoseTeam.contains(playerUuid);
    }
    
    public void markTeamChosen(UUID playerUuid) {
        playersWhoChoseTeam.add(playerUuid);
    }
    
    public void clearTeamChoice(UUID playerUuid) {
        playersWhoChoseTeam.remove(playerUuid);
    }
    
    public void addTeamPoints(String teamId, int points) {
        TeamData team = teams.get(teamId);
        if (team != null) {
            Map<String, Object> update = new HashMap<>();
            update.put("points", team.getPoints() + points);
            apiClient.patch("/teams/" + teamId, update, TeamData.class)
                .thenAccept(updated -> {
                    if (updated != null) {
                        teams.put(teamId, updated);
                    }
                });
        }
    }
    
    public boolean areEnemies(UUID player1, UUID player2) {
        String team1 = getPlayerTeamId(player1);
        String team2 = getPlayerTeamId(player2);
        if (team1 == null || team2 == null) return false;
        return !team1.equals(team2);
    }
    
    public boolean areAllies(UUID player1, UUID player2) {
        String team1 = getPlayerTeamId(player1);
        String team2 = getPlayerTeamId(player2);
        if (team1 == null || team2 == null) return false;
        return team1.equals(team2);
    }
    
    public Collection<TeamData> getAllTeams() {
        return teams.values();
    }
}
