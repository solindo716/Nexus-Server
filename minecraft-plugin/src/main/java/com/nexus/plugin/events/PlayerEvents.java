package com.nexus.plugin.events;

import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.api.models.PlayerData;
import com.nexus.plugin.utils.MessageUtils;
import net.minecraft.server.level.ServerPlayer;
import net.minecraftforge.event.entity.player.PlayerEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

public class PlayerEvents {
    private final NexusPlugin plugin;
    
    public PlayerEvents(NexusPlugin plugin) {
        this.plugin = plugin;
    }
    
    @SubscribeEvent
    public void onPlayerJoin(PlayerEvent.PlayerLoggedInEvent event) {
        if (event.getEntity() instanceof ServerPlayer player) {
            UUID uuid = player.getUUID();
            String name = player.getName().getString();
            
            plugin.getApiClient().get("/players/uuid/" + uuid.toString(), PlayerData.class)
                .thenAccept(existingPlayer -> {
                    if (existingPlayer != null) {
                        updatePlayerOnline(uuid, true);
                        loadPlayerData(uuid, existingPlayer);
                    } else {
                        createNewPlayer(uuid, name);
                    }
                });
            
            MessageUtils.sendInfo(player, "Bem-vindo ao Servidor Nexus!");
            MessageUtils.send(player, "Use /nexus para ver os comandos disponiveis.");
            
            String vipTier = plugin.getVipSystem().getPlayerVipTier(uuid);
            if (vipTier != null) {
                MessageUtils.sendSuccess(player, "Seu VIP " + vipTier + " esta ativo!");
            }
        }
    }
    
    @SubscribeEvent
    public void onPlayerLeave(PlayerEvent.PlayerLoggedOutEvent event) {
        if (event.getEntity() instanceof ServerPlayer player) {
            UUID uuid = player.getUUID();
            
            updatePlayerOnline(uuid, false);
            
            plugin.getVipSystem().unloadPlayer(uuid);
            plugin.getEconomySystem().unloadPlayer(uuid);
        }
    }
    
    private void loadPlayerData(UUID uuid, PlayerData playerData) {
        if (playerData.getGuildId() != null) {
            plugin.getGuildSystem().setPlayerGuild(uuid, playerData.getGuildId());
            
            var guild = plugin.getGuildSystem().getGuild(playerData.getGuildId());
            if (guild != null) {
                plugin.getTeamSystem().setPlayerTeam(uuid, guild.getTeamId());
            }
        }
        
        plugin.getVipSystem().loadPlayerVip(uuid);
        plugin.getEconomySystem().loadPlayerCoins(uuid);
    }
    
    private void createNewPlayer(UUID uuid, String name) {
        Map<String, Object> newPlayer = new HashMap<>();
        newPlayer.put("uuid", uuid.toString());
        newPlayer.put("name", name);
        newPlayer.put("points", 0);
        newPlayer.put("level", 1);
        newPlayer.put("xp", 0);
        newPlayer.put("kills", 0);
        newPlayer.put("deaths", 0);
        newPlayer.put("miningBlocks", 0);
        newPlayer.put("coins", 0);
        newPlayer.put("online", true);
        
        plugin.getApiClient().post("/players", newPlayer, PlayerData.class)
            .thenAccept(created -> {
                if (created != null) {
                    NexusPlugin.LOGGER.info("Novo jogador registrado: {}", name);
                }
            });
    }
    
    private void updatePlayerOnline(UUID uuid, boolean online) {
        Map<String, Object> update = new HashMap<>();
        update.put("online", online);
        if (!online) {
            update.put("lastSeen", java.time.Instant.now().toString());
        }
        
        plugin.getApiClient().patch("/players/uuid/" + uuid.toString(), update, PlayerData.class);
    }
}
