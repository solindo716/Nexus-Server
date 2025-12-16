package com.nexus.plugin.events;

import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.utils.MessageUtils;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.entity.player.Player;
import net.minecraftforge.event.entity.living.LivingDeathEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

public class CombatEvents {
    private final NexusPlugin plugin;
    
    public CombatEvents(NexusPlugin plugin) {
        this.plugin = plugin;
    }
    
    @SubscribeEvent
    public void onPlayerKill(LivingDeathEvent event) {
        if (!(event.getEntity() instanceof ServerPlayer victim)) return;
        
        if (event.getSource().getEntity() instanceof ServerPlayer killer) {
            UUID killerUuid = killer.getUUID();
            UUID victimUuid = victim.getUUID();
            
            if (plugin.getTeamSystem().areEnemies(killerUuid, victimUuid)) {
                processEnemyKill(killer, victim);
            } else if (plugin.getTeamSystem().areAllies(killerUuid, victimUuid)) {
                processFriendlyFire(killer, victim);
            } else {
                processNeutralKill(killer, victim);
            }
        } else {
            processPlayerDeath(victim);
        }
    }
    
    private void processEnemyKill(ServerPlayer killer, ServerPlayer victim) {
        UUID killerUuid = killer.getUUID();
        UUID victimUuid = victim.getUUID();
        
        incrementKills(killerUuid);
        incrementDeaths(victimUuid);
        
        int xpReward = 50;
        double xpMultiplier = plugin.getVipSystem().getXpMultiplier(killerUuid);
        int finalXp = (int) (xpReward * xpMultiplier);
        
        addXp(killerUuid, finalXp);
        
        double coinReward = 10;
        double coinBonus = plugin.getVipSystem().getRewardBonus(killerUuid);
        double finalCoins = coinReward * (1 + coinBonus);
        
        plugin.getEconomySystem().addCoins(killerUuid, finalCoins);
        
        MessageUtils.sendSuccess(killer, "Voce eliminou " + victim.getName().getString() + "! +" + finalXp + " XP, +" + String.format("%.1f", finalCoins) + " coins");
        
        int teamPoints = 5;
        String teamId = plugin.getTeamSystem().getPlayerTeamId(killerUuid);
        if (teamId != null) {
            plugin.getTeamSystem().addTeamPoints(teamId, teamPoints);
        }
        
        plugin.getApiClient().post("/logs", Map.of(
            "type", "player_kill",
            "message", killer.getName().getString() + " eliminou " + victim.getName().getString(),
            "severity", "info"
        ), Void.class);
    }
    
    private void processFriendlyFire(ServerPlayer killer, ServerPlayer victim) {
        incrementDeaths(victim.getUUID());
        
        MessageUtils.sendWarning(killer, "Voce eliminou um aliado! Isso nao conta para seu ranking.");
        MessageUtils.sendError(victim, "Voce foi eliminado por um aliado.");
    }
    
    private void processNeutralKill(ServerPlayer killer, ServerPlayer victim) {
        incrementKills(killer.getUUID());
        incrementDeaths(victim.getUUID());
        
        int xpReward = 25;
        double xpMultiplier = plugin.getVipSystem().getXpMultiplier(killer.getUUID());
        int finalXp = (int) (xpReward * xpMultiplier);
        
        addXp(killer.getUUID(), finalXp);
        
        MessageUtils.sendSuccess(killer, "Voce eliminou " + victim.getName().getString() + "! +" + finalXp + " XP");
    }
    
    private void processPlayerDeath(ServerPlayer victim) {
        incrementDeaths(victim.getUUID());
        MessageUtils.sendError(victim, "Voce morreu!");
    }
    
    private void incrementKills(UUID playerUuid) {
        Map<String, Object> update = new HashMap<>();
        update.put("incrementKills", 1);
        plugin.getApiClient().patch("/players/uuid/" + playerUuid.toString() + "/stats", update, Void.class);
    }
    
    private void incrementDeaths(UUID playerUuid) {
        Map<String, Object> update = new HashMap<>();
        update.put("incrementDeaths", 1);
        plugin.getApiClient().patch("/players/uuid/" + playerUuid.toString() + "/stats", update, Void.class);
    }
    
    private void addXp(UUID playerUuid, int xp) {
        Map<String, Object> update = new HashMap<>();
        update.put("addXp", xp);
        plugin.getApiClient().patch("/players/uuid/" + playerUuid.toString() + "/stats", update, Void.class);
    }
}
