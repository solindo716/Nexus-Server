package com.nexus.plugin.systems;

import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.api.ApiClient;
import com.nexus.plugin.api.models.ObjectiveData;
import com.nexus.plugin.utils.MessageUtils;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.entity.LivingEntity;

import java.util.*;
import java.util.concurrent.*;

public class ObjectiveSystem {
    private final ApiClient apiClient;
    private final Map<String, ObjectiveData> activeObjectives = new ConcurrentHashMap<>();
    private ScheduledExecutorService bossTracker;
    
    private static final Set<String> CATACLYSM_BOSSES = Set.of(
        "cataclysm:ender_guardian",
        "cataclysm:netherite_monstrosity",
        "cataclysm:the_leviathan",
        "cataclysm:the_harbinger",
        "cataclysm:ignis",
        "cataclysm:ancient_remnant",
        "cataclysm:ender_golem",
        "cataclysm:deepling"
    );
    
    public ObjectiveSystem(ApiClient apiClient) {
        this.apiClient = apiClient;
    }
    
    public void startBossTracker() {
        bossTracker = Executors.newSingleThreadScheduledExecutor();
        bossTracker.scheduleAtFixedRate(this::refreshObjectives, 0, 30, TimeUnit.SECONDS);
        NexusPlugin.LOGGER.info("Tracker de objetivos iniciado");
    }
    
    public void stopBossTracker() {
        if (bossTracker != null) {
            bossTracker.shutdown();
            NexusPlugin.LOGGER.info("Tracker de objetivos parado");
        }
    }
    
    private void refreshObjectives() {
        apiClient.getList("/objectives?active=true", ObjectiveData.class).thenAccept(objectives -> {
            activeObjectives.clear();
            for (ObjectiveData obj : objectives) {
                if (obj.isActive()) {
                    activeObjectives.put(obj.getId(), obj);
                }
            }
        });
    }
    
    public boolean isCataclysmBoss(String entityType) {
        return CATACLYSM_BOSSES.stream().anyMatch(entityType::contains);
    }
    
    public void onBossSpawn(LivingEntity entity) {
        String entityType = entity.getType().toString();
        
        if (!isCataclysmBoss(entityType)) return;
        
        String rarity = ObjectiveData.getRarityForBoss(entityType);
        int points = ObjectiveData.getPointsByRarity(rarity);
        
        String bossName = formatBossName(entityType);
        
        Map<String, Object> objective = new HashMap<>();
        objective.put("name", bossName);
        objective.put("type", "boss");
        objective.put("rarity", rarity);
        objective.put("points", points);
        objective.put("active", true);
        objective.put("spawnedAt", new Date().toInstant().toString());
        
        Calendar despawn = Calendar.getInstance();
        despawn.add(Calendar.MINUTE, 30);
        objective.put("despawnAt", despawn.getTime().toInstant().toString());
        
        apiClient.post("/objectives", objective, ObjectiveData.class).thenAccept(created -> {
            if (created != null) {
                activeObjectives.put(created.getId(), created);
                MessageUtils.broadcastToServer("OBJETIVO: " + bossName + " (" + rarity + ") apareceu!");
                NexusPlugin.LOGGER.info("Boss {} registrado como objetivo", bossName);
            }
        });
    }
    
    public void onBossKill(LivingEntity entity, ServerPlayer killer) {
        String entityType = entity.getType().toString();
        
        if (!isCataclysmBoss(entityType)) return;
        
        String bossName = formatBossName(entityType);
        
        ObjectiveData objective = findActiveObjectiveByName(bossName);
        if (objective == null) {
            NexusPlugin.LOGGER.warn("Objetivo nao encontrado para boss: {}", bossName);
            return;
        }
        
        UUID killerUuid = killer.getUUID();
        String teamId = NexusPlugin.getInstance().getTeamSystem().getPlayerTeamId(killerUuid);
        
        if (teamId != null) {
            int points = objective.getPoints();
            NexusPlugin.getInstance().getTeamSystem().addTeamPoints(teamId, points);
            
            double vipBonus = NexusPlugin.getInstance().getVipSystem().getRewardBonus(killerUuid);
            double coinReward = points * (1 + vipBonus);
            NexusPlugin.getInstance().getEconomySystem().addCoins(killerUuid, coinReward);
            
            MessageUtils.sendSuccess(killer, "Voce derrotou " + bossName + "! +" + points + " pontos para seu time!");
            MessageUtils.sendSuccess(killer, "Recompensa: " + coinReward + " coins");
        }
        
        Map<String, Object> update = new HashMap<>();
        update.put("active", false);
        update.put("completedBy", killer.getName().getString());
        update.put("completedAt", new Date().toInstant().toString());
        
        apiClient.patch("/objectives/" + objective.getId(), update, ObjectiveData.class)
            .thenAccept(updated -> {
                activeObjectives.remove(objective.getId());
                MessageUtils.broadcastToServer("OBJETIVO COMPLETO: " + killer.getName().getString() + " derrotou " + bossName + "!");
            });
    }
    
    private ObjectiveData findActiveObjectiveByName(String name) {
        return activeObjectives.values().stream()
            .filter(o -> o.getName().equalsIgnoreCase(name) && o.isActive())
            .findFirst()
            .orElse(null);
    }
    
    private String formatBossName(String entityType) {
        String name = entityType.replace("cataclysm:", "");
        name = name.replace("_", " ");
        String[] words = name.split(" ");
        StringBuilder result = new StringBuilder();
        for (String word : words) {
            if (!word.isEmpty()) {
                result.append(Character.toUpperCase(word.charAt(0)))
                      .append(word.substring(1))
                      .append(" ");
            }
        }
        return result.toString().trim();
    }
    
    public Collection<ObjectiveData> getActiveObjectives() {
        return activeObjectives.values();
    }
}
