package com.nexus.plugin.events;

import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.api.models.GuildData;
import com.nexus.plugin.utils.MessageUtils;
import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.Blocks;
import net.minecraftforge.event.entity.player.PlayerInteractEvent;
import net.minecraftforge.event.level.BlockEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;

import java.util.UUID;

public class NexusEvents {
    private final NexusPlugin plugin;
    
    private static final Block NEXUS_BLOCK = Blocks.BEACON;
    
    public NexusEvents(NexusPlugin plugin) {
        this.plugin = plugin;
    }
    
    @SubscribeEvent
    public void onBlockBreak(BlockEvent.BreakEvent event) {
        if (!(event.getPlayer() instanceof ServerPlayer player)) return;
        
        Block block = event.getState().getBlock();
        BlockPos pos = event.getPos();
        
        if (block == NEXUS_BLOCK) {
            GuildData targetGuild = findGuildByNexusLocation(pos);
            
            if (targetGuild == null) {
                return;
            }
            
            UUID attackerUuid = player.getUUID();
            GuildData attackerGuild = plugin.getGuildSystem().getPlayerGuild(attackerUuid);
            
            if (attackerGuild != null && attackerGuild.getId().equals(targetGuild.getId())) {
                event.setCanceled(true);
                MessageUtils.sendError(player, "Voce nao pode destruir o Nexus da sua propria guilda!");
                return;
            }
            
            String attackerTeamId = plugin.getTeamSystem().getPlayerTeamId(attackerUuid);
            if (attackerTeamId != null && attackerTeamId.equals(targetGuild.getTeamId())) {
                event.setCanceled(true);
                MessageUtils.sendError(player, "Voce nao pode destruir o Nexus de uma guilda aliada!");
                return;
            }
            
            if (targetGuild.isShieldActive()) {
                event.setCanceled(true);
                MessageUtils.sendError(player, "Este Nexus esta protegido por um escudo!");
                return;
            }
            
            event.setCanceled(true);
            
            int damage = 10;
            plugin.getNexusSystem().damageNexus(targetGuild.getId(), damage, player);
        }
    }
    
    @SubscribeEvent
    public void onPlayerInteractBlock(PlayerInteractEvent.RightClickBlock event) {
        if (!(event.getEntity() instanceof ServerPlayer player)) return;
        
        Block block = event.getLevel().getBlockState(event.getPos()).getBlock();
        
        if (block == NEXUS_BLOCK) {
            GuildData playerGuild = plugin.getGuildSystem().getPlayerGuild(player.getUUID());
            
            if (playerGuild == null) {
                MessageUtils.sendInfo(player, "Este e um Nexus de guilda.");
                return;
            }
            
            GuildData targetGuild = findGuildByNexusLocation(event.getPos());
            
            if (targetGuild != null && targetGuild.getId().equals(playerGuild.getId())) {
                showNexusInfo(player, playerGuild);
            } else if (targetGuild != null) {
                MessageUtils.sendInfo(player, "Nexus da guilda " + targetGuild.getName());
                MessageUtils.send(player, "Nivel: " + targetGuild.getNexusLevel());
                MessageUtils.send(player, "Status: " + (targetGuild.isNexusActive() ? "Ativo" : "Destruido"));
            }
        }
    }
    
    private void showNexusInfo(ServerPlayer player, GuildData guild) {
        MessageUtils.sendInfo(player, "=== Seu Nexus ===");
        MessageUtils.send(player, "Nivel: " + guild.getNexusLevel() + "/5");
        MessageUtils.send(player, "Vida: " + guild.getNexusHealth() + "/" + guild.getMaxNexusHealth());
        MessageUtils.send(player, "Escudo: " + (guild.isShieldActive() ? "ATIVO" : "Inativo"));
    }
    
    private GuildData findGuildByNexusLocation(BlockPos pos) {
        for (GuildData guild : plugin.getGuildSystem().getAllGuilds()) {
            var nexusPos = plugin.getNexusSystem().getNexusLocation(guild.getId());
            if (nexusPos != null) {
                if ((int) nexusPos.x == pos.getX() && 
                    (int) nexusPos.y == pos.getY() && 
                    (int) nexusPos.z == pos.getZ()) {
                    return guild;
                }
            }
        }
        return null;
    }
}
