package com.nexus.plugin.systems;

import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.api.ApiClient;
import com.nexus.plugin.api.models.GuildData;
import com.nexus.plugin.utils.MessageUtils;
import net.minecraft.core.BlockPos;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.boss.enderdragon.EndCrystal;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.phys.Vec3;
import net.minecraftforge.event.entity.player.PlayerInteractEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;

public class NexusSystem {
    private final ApiClient apiClient;
    private final GuildSystem guildSystem;
    private final Map<String, Vec3> nexusLocations = new ConcurrentHashMap<>();
    private final Map<String, Integer> nexusEntityIds = new ConcurrentHashMap<>();
    private final Map<String, Long> placementDeadlines = new ConcurrentHashMap<>();
    private final Map<UUID, String> pendingPlacements = new ConcurrentHashMap<>();
    private final ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor();
    
    private static final String NEXUS_ITEM_TAG = "NexusCrystal";
    private static final int PLACEMENT_TIME_MINUTES = 30;
    
    public NexusSystem(ApiClient apiClient, GuildSystem guildSystem) {
        this.apiClient = apiClient;
        this.guildSystem = guildSystem;
        startPlacementChecker();
    }
    
    public void giveNexusItem(ServerPlayer player, String guildId) {
        ItemStack nexusItem = new ItemStack(Items.END_CRYSTAL, 1);
        nexusItem.setHoverName(Component.literal("Nexus Crystal"));
        
        CompoundTag tag = nexusItem.getOrCreateTag();
        tag.putBoolean(NEXUS_ITEM_TAG, true);
        tag.putString("GuildId", guildId);
        
        List<Component> lore = new ArrayList<>();
        lore.add(Component.literal("Clique com o botao direito para posicionar"));
        lore.add(Component.literal("o Nexus da sua guilda."));
        lore.add(Component.literal(""));
        lore.add(Component.literal("ATENCAO: Voce tem 30 minutos!"));
        
        player.getInventory().add(nexusItem);
        player.inventoryMenu.broadcastChanges();
        
        pendingPlacements.put(player.getUUID(), guildId);
    }
    
    public boolean isNexusItem(ItemStack item) {
        if (item.isEmpty() || !item.is(Items.END_CRYSTAL)) return false;
        CompoundTag tag = item.getTag();
        return tag != null && tag.getBoolean(NEXUS_ITEM_TAG);
    }
    
    public void startPlacementTimer(String guildId, UUID leaderUuid) {
        long deadline = System.currentTimeMillis() + (PLACEMENT_TIME_MINUTES * 60 * 1000);
        placementDeadlines.put(guildId, deadline);
        pendingPlacements.put(leaderUuid, guildId);
    }
    
    private void startPlacementChecker() {
        scheduler.scheduleAtFixedRate(() -> {
            long now = System.currentTimeMillis();
            
            Iterator<Map.Entry<String, Long>> iterator = placementDeadlines.entrySet().iterator();
            while (iterator.hasNext()) {
                Map.Entry<String, Long> entry = iterator.next();
                String guildId = entry.getKey();
                long deadline = entry.getValue();
                
                GuildData guild = guildSystem.getGuild(guildId);
                if (guild == null || guild.isNexusPlaced()) {
                    iterator.remove();
                    continue;
                }
                
                long remaining = deadline - now;
                long minutesRemaining = remaining / (60 * 1000);
                
                if (remaining <= 0) {
                    guildSystem.disbandGuild(guildId);
                    iterator.remove();
                    
                    for (Map.Entry<UUID, String> pending : pendingPlacements.entrySet()) {
                        if (pending.getValue().equals(guildId)) {
                            ServerPlayer leader = NexusPlugin.getInstance().getServer()
                                .getPlayerList().getPlayer(pending.getKey());
                            if (leader != null) {
                                MessageUtils.sendError(leader, "Tempo esgotado! A guilda foi DESFEITA por nao posicionar o Nexus.");
                            }
                            pendingPlacements.remove(pending.getKey());
                            break;
                        }
                    }
                } else if (minutesRemaining == 15 || minutesRemaining == 10 || minutesRemaining == 5 || minutesRemaining == 1) {
                    for (Map.Entry<UUID, String> pending : pendingPlacements.entrySet()) {
                        if (pending.getValue().equals(guildId)) {
                            ServerPlayer leader = NexusPlugin.getInstance().getServer()
                                .getPlayerList().getPlayer(pending.getKey());
                            if (leader != null) {
                                MessageUtils.sendWarning(leader, "AVISO: Restam " + minutesRemaining + " minuto(s) para posicionar o Nexus!");
                            }
                            break;
                        }
                    }
                }
            }
        }, 1, 1, TimeUnit.MINUTES);
    }
    
    @SubscribeEvent
    public void onPlayerRightClick(PlayerInteractEvent.RightClickBlock event) {
        if (!(event.getEntity() instanceof ServerPlayer player)) return;
        
        ItemStack item = player.getItemInHand(InteractionHand.MAIN_HAND);
        if (!isNexusItem(item)) return;
        
        event.setCanceled(true);
        
        CompoundTag tag = item.getTag();
        String guildId = tag != null ? tag.getString("GuildId") : "";
        
        if (guildId.isEmpty()) {
            MessageUtils.sendError(player, "Item invalido!");
            return;
        }
        
        GuildData guild = guildSystem.getGuild(guildId);
        if (guild == null) {
            MessageUtils.sendError(player, "Guilda nao encontrada!");
            return;
        }
        
        if (!guildSystem.isGuildLeader(player.getUUID(), guildId)) {
            MessageUtils.sendError(player, "Apenas o lider pode posicionar o Nexus!");
            return;
        }
        
        if (guild.isNexusPlaced()) {
            MessageUtils.sendError(player, "O Nexus ja foi posicionado!");
            return;
        }
        
        BlockPos clickPos = event.getPos();
        BlockPos spawnPos = clickPos.above();
        
        if (event.getLevel() instanceof ServerLevel serverLevel) {
            spawnNexus(serverLevel, spawnPos, guildId, guild);
            
            item.shrink(1);
            player.inventoryMenu.broadcastChanges();
            
            placementDeadlines.remove(guildId);
            pendingPlacements.remove(player.getUUID());
            
            guildSystem.setNexusPlaced(guildId, true, spawnPos.getX(), spawnPos.getY(), spawnPos.getZ(), 
                serverLevel.dimension().location().toString());
            
            MessageUtils.sendSuccess(player, "Nexus posicionado com sucesso!");
            MessageUtils.send(player, "Posicao: X:" + spawnPos.getX() + " Y:" + spawnPos.getY() + " Z:" + spawnPos.getZ());
            MessageUtils.sendWarning(player, "Proteja seu Nexus! Se ele for destruido, a guilda sera eliminada!");
            MessageUtils.send(player, "Jogadores agora podem entrar na sua guilda!");
        }
    }
    
    private void spawnNexus(ServerLevel level, BlockPos pos, String guildId, GuildData guild) {
        EndCrystal crystal = new EndCrystal(level, pos.getX() + 0.5, pos.getY(), pos.getZ() + 0.5);
        
        crystal.setShowBottom(true);
        crystal.setInvulnerable(false);
        
        CompoundTag data = crystal.getPersistentData();
        data.putString("NexusGuildId", guildId);
        data.putInt("NexusHealth", guild.getNexusHealth());
        data.putInt("NexusMaxHealth", guild.getMaxNexusHealth());
        data.putInt("NexusLevel", guild.getNexusLevel());
        
        level.addFreshEntity(crystal);
        
        nexusLocations.put(guildId, new Vec3(pos.getX() + 0.5, pos.getY(), pos.getZ() + 0.5));
        nexusEntityIds.put(guildId, crystal.getId());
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
        
        guildSystem.broadcastToGuild(guildId, 
            "ALERTA! O Nexus foi atacado! Vida: " + Math.max(0, newHealth) + "/" + guild.getMaxNexusHealth());
        
        MessageUtils.sendSuccess(attacker, "Nexus danificado! Vida restante: " + Math.max(0, newHealth));
    }
    
    private void onNexusDestroyed(GuildData guild, ServerPlayer destroyer) {
        NexusPlugin.LOGGER.info("Nexus da guilda {} foi destruido por {}", 
            guild.getName(), destroyer.getName().getString());
        
        Integer entityId = nexusEntityIds.remove(guild.getId());
        if (entityId != null) {
            NexusPlugin.getInstance().getServer().getAllLevels().forEach(level -> {
                Entity entity = level.getEntity(entityId);
                if (entity instanceof EndCrystal crystal) {
                    crystal.discard();
                }
            });
        }
        
        nexusLocations.remove(guild.getId());
        
        UUID destroyerUuid = destroyer.getUUID();
        String destroyerTeamId = NexusPlugin.getInstance().getTeamSystem().getPlayerTeamId(destroyerUuid);
        
        if (destroyerTeamId != null) {
            int points = calculateNexusPoints(guild.getNexusLevel());
            NexusPlugin.getInstance().getTeamSystem().addTeamPoints(destroyerTeamId, points);
            
            String vipTier = NexusPlugin.getInstance().getVipSystem().getPlayerVipTier(destroyerUuid);
            double bonus = NexusPlugin.getInstance().getConfig().getNexusBonus(vipTier);
            
            if (bonus > 0) {
                MessageUtils.sendSuccess(destroyer, "Bonus VIP: +" + bonus + " pontos pela destruicao do Nexus!");
            }
        }
        
        apiClient.post("/logs", Map.of(
            "type", "nexus_destroyed",
            "message", "Nexus da guilda " + guild.getName() + " foi destruido por " + destroyer.getName().getString(),
            "outcome", "destroyed"
        ), Void.class);
        
        guildSystem.broadcastToGuild(guild.getId(), 
            "O NEXUS FOI DESTRUIDO! A guilda foi eliminada da guerra!");
        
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
    
    public void shutdown() {
        scheduler.shutdown();
    }
}
