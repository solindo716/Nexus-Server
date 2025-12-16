package com.nexus.plugin.systems;

import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.api.ApiClient;
import com.nexus.plugin.api.models.GuildData;
import com.nexus.plugin.api.models.PlayerData;
import com.nexus.plugin.utils.MessageUtils;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.phys.Vec3;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

public class NexusSystem {
    private final ApiClient apiClient;
    private final GuildSystem guildSystem;
    private final Map<String, Vec3> nexusLocations = new ConcurrentHashMap<>();
    
    public NexusSystem(ApiClient apiClient, GuildSystem guildSystem) {
        this.apiClient = apiClient;
        this.guildSystem = guildSystem;
    }
    
    public void setNexusLocation(String guildId, Vec3 location) {
        nexusLocations.put(guildId, location);
    }
    
    public Vec3 getNexusLocation(String guildId) {
        return nexusLocations.get(guildId);
    }
    
    public void damageNexus(String guildId, int damage, ServerPlayer attacker) {
        GuildData guild = guildSystem.getGuild(guildId);
        if (guild == null) return;
        
        if (!guild.isNexusActive()) {
            MessageUtils.sendError(attacker, "Este Nexus ja foi destruido!");
            return;
        }
        
        if (guild.isShieldActive()) {
            MessageUtils.sendError(attacker, "Este Nexus esta protegido por um escudo!");
            return;
        }
        
        int newHealth = guild.getNexusHealth() - damage;
        
        Map<String, Object> updates = new HashMap<>();
        updates.put("nexusHealth", Math.max(0, newHealth));
        
        if (newHealth <= 0) {
            updates.put("nexusActive", false);
            onNexusDestroyed(guild, attacker);
        }
        
        guildSystem.updateGuild(guildId, updates);
        
        MessageUtils.sendSuccess(attacker, "Nexus danificado! Vida restante: " + Math.max(0, newHealth));
    }
    
    private void onNexusDestroyed(GuildData guild, ServerPlayer destroyer) {
        NexusPlugin.LOGGER.info("Nexus da guilda {} foi destruido por {}", 
            guild.getName(), destroyer.getName().getString());
        
        UUID destroyerUuid = destroyer.getUUID();
        String destroyerTeamId = NexusPlugin.getInstance().getTeamSystem().getPlayerTeamId(destroyerUuid);
        
        if (destroyerTeamId != null) {
            int points = calculateNexusPoints(guild.getNexusLevel());
            NexusPlugin.getInstance().getTeamSystem().addTeamPoints(destroyerTeamId, points);
            
            String vipTier = NexusPlugin.getInstance().getVipSystem().getPlayerVipTier(destroyerUuid);
            double bonus = NexusPlugin.getInstance().getConfig().getNexusBonus(vipTier);
            
            if (bonus > 0) {
                NexusPlugin.getInstance().getEconomySystem().addCoins(destroyerUuid, bonus);
                MessageUtils.sendSuccess(destroyer, "Bonus VIP: +" + bonus + " coins pela destruicao do Nexus!");
            }
        }
        
        apiClient.post("/logs", Map.of(
            "type", "nexus_destroyed",
            "message", "Nexus da guilda " + guild.getName() + " foi destruido por " + destroyer.getName().getString(),
            "severity", "warning"
        ), Void.class);
        
        MessageUtils.broadcastToServer("O Nexus da guilda " + guild.getName() + " foi destruido!");
    }
    
    public void repairNexus(String guildId, int amount) {
        GuildData guild = guildSystem.getGuild(guildId);
        if (guild == null || !guild.isNexusActive()) return;
        
        int maxHealth = guild.getMaxNexusHealth();
        int newHealth = Math.min(maxHealth, guild.getNexusHealth() + amount);
        
        Map<String, Object> updates = new HashMap<>();
        updates.put("nexusHealth", newHealth);
        
        guildSystem.updateGuild(guildId, updates);
    }
    
    public void activateShield(String guildId, int durationMinutes) {
        GuildData guild = guildSystem.getGuild(guildId);
        if (guild == null || !guild.isNexusActive()) return;
        
        Calendar calendar = Calendar.getInstance();
        calendar.add(Calendar.MINUTE, durationMinutes);
        
        Map<String, Object> updates = new HashMap<>();
        updates.put("shieldActive", true);
        updates.put("shieldExpiresAt", calendar.getTime().toInstant().toString());
        
        guildSystem.updateGuild(guildId, updates);
    }
    
    public void deactivateShield(String guildId) {
        Map<String, Object> updates = new HashMap<>();
        updates.put("shieldActive", false);
        updates.put("shieldExpiresAt", null);
        
        guildSystem.updateGuild(guildId, updates);
    }
    
    private int calculateNexusPoints(int nexusLevel) {
        return switch (nexusLevel) {
            case 1 -> 100;
            case 2 -> 200;
            case 3 -> 350;
            case 4 -> 500;
            case 5 -> 750;
            default -> 100;
        };
    }
}
