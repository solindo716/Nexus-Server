package com.nexus.plugin.events;

import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.api.models.PlayerData;
import com.nexus.plugin.utils.MessageUtils;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.effect.MobEffectInstance;
import net.minecraft.world.effect.MobEffects;
import net.minecraftforge.event.entity.living.LivingEvent;
import net.minecraftforge.event.entity.player.PlayerEvent;
import net.minecraftforge.event.entity.player.PlayerInteractEvent;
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
            
            if (!plugin.getTeamSystem().hasPlayerChosenTeam(uuid)) {
                freezePlayer(player);
                MessageUtils.sendWarning(player, "ATENCAO: Voce precisa escolher um time!");
                MessageUtils.send(player, "Use /time escolher solar ou /time escolher lunar");
                MessageUtils.sendWarning(player, "Voce NAO pode se mover ate escolher um time!");
            } else {
                MessageUtils.send(player, "Use /nexus para ver os comandos disponiveis.");
                
                String vipTier = plugin.getVipSystem().getPlayerVipTier(uuid);
                if (vipTier != null) {
                    MessageUtils.sendSuccess(player, "Seu VIP " + vipTier + " esta ativo!");
                }
            }
        }
    }
    
    @SubscribeEvent
    public void onPlayerMove(LivingEvent.LivingTickEvent event) {
        if (event.getEntity() instanceof ServerPlayer player) {
            UUID uuid = player.getUUID();
            
            if (!plugin.getTeamSystem().hasPlayerChosenTeam(uuid)) {
                freezePlayer(player);
            }
        }
    }
    
    @SubscribeEvent
    public void onPlayerInteract(PlayerInteractEvent event) {
        if (event.getEntity() instanceof ServerPlayer player) {
            UUID uuid = player.getUUID();
            
            if (!plugin.getTeamSystem().hasPlayerChosenTeam(uuid)) {
                event.setCanceled(true);
            }
        }
    }
    
    private void freezePlayer(ServerPlayer player) {
        player.addEffect(new MobEffectInstance(MobEffects.MOVEMENT_SLOWDOWN, 100, 255, false, false));
        player.addEffect(new MobEffectInstance(MobEffects.JUMP, 100, 128, false, false));
    }
    
    @SubscribeEvent
    public void onPlayerLeave(PlayerEvent.PlayerLoggedOutEvent event) {
        if (event.getEntity() instanceof ServerPlayer player) {
            UUID uuid = player.getUUID();
            
            updatePlayerOnline(uuid, false);
            
            plugin.getVipSystem().unloadPlayer(uuid);
        }
    }
    
    private void loadPlayerData(UUID uuid, PlayerData playerData) {
        if (playerData.getTeamId() != null && !playerData.getTeamId().isEmpty()) {
            plugin.getTeamSystem().setPlayerTeam(uuid, playerData.getTeamId());
            plugin.getTeamSystem().markTeamChosen(uuid);
        }
        
        if (playerData.getGuildId() != null && !playerData.getGuildId().isEmpty()) {
            plugin.getGuildSystem().setPlayerGuild(uuid, playerData.getGuildId());
            
            var guild = plugin.getGuildSystem().getGuild(playerData.getGuildId());
            if (guild != null && playerData.getTeamId() == null) {
                plugin.getTeamSystem().setPlayerTeam(uuid, guild.getTeamId());
                plugin.getTeamSystem().markTeamChosen(uuid);
            }
        }
        
        plugin.getVipSystem().loadPlayerVip(uuid);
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
