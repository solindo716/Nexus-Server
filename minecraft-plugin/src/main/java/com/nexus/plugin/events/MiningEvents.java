package com.nexus.plugin.events;

import com.nexus.plugin.NexusPlugin;
import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.Blocks;
import net.minecraftforge.event.level.BlockEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

public class MiningEvents {
    private final NexusPlugin plugin;
    private final Map<UUID, Integer> pendingBlocks = new ConcurrentHashMap<>();
    private static final int BATCH_SIZE = 10;
    
    private static final Set<Block> TRACKED_BLOCKS = Set.of(
        Blocks.COAL_ORE, Blocks.DEEPSLATE_COAL_ORE,
        Blocks.IRON_ORE, Blocks.DEEPSLATE_IRON_ORE,
        Blocks.COPPER_ORE, Blocks.DEEPSLATE_COPPER_ORE,
        Blocks.GOLD_ORE, Blocks.DEEPSLATE_GOLD_ORE,
        Blocks.REDSTONE_ORE, Blocks.DEEPSLATE_REDSTONE_ORE,
        Blocks.LAPIS_ORE, Blocks.DEEPSLATE_LAPIS_ORE,
        Blocks.DIAMOND_ORE, Blocks.DEEPSLATE_DIAMOND_ORE,
        Blocks.EMERALD_ORE, Blocks.DEEPSLATE_EMERALD_ORE,
        Blocks.NETHER_QUARTZ_ORE,
        Blocks.NETHER_GOLD_ORE,
        Blocks.ANCIENT_DEBRIS
    );
    
    public MiningEvents(NexusPlugin plugin) {
        this.plugin = plugin;
    }
    
    @SubscribeEvent
    public void onBlockBreak(BlockEvent.BreakEvent event) {
        if (!(event.getPlayer() instanceof ServerPlayer player)) return;
        
        Block block = event.getState().getBlock();
        
        if (TRACKED_BLOCKS.contains(block)) {
            UUID uuid = player.getUUID();
            
            int current = pendingBlocks.getOrDefault(uuid, 0);
            current++;
            
            if (current >= BATCH_SIZE) {
                syncMiningBlocks(uuid, current);
                pendingBlocks.remove(uuid);
            } else {
                pendingBlocks.put(uuid, current);
            }
            
            double xpMultiplier = plugin.getVipSystem().getXpMultiplier(uuid);
            int xp = (int) (getBlockXp(block) * xpMultiplier);
            
            Map<String, Object> update = new HashMap<>();
            update.put("addXp", xp);
            plugin.getApiClient().patch("/players/uuid/" + uuid.toString() + "/stats", update, Void.class);
        }
    }
    
    private void syncMiningBlocks(UUID uuid, int count) {
        Map<String, Object> update = new HashMap<>();
        update.put("addMiningBlocks", count);
        plugin.getApiClient().patch("/players/uuid/" + uuid.toString() + "/stats", update, Void.class);
    }
    
    private int getBlockXp(Block block) {
        if (block == Blocks.ANCIENT_DEBRIS) return 50;
        if (block == Blocks.DIAMOND_ORE || block == Blocks.DEEPSLATE_DIAMOND_ORE) return 20;
        if (block == Blocks.EMERALD_ORE || block == Blocks.DEEPSLATE_EMERALD_ORE) return 15;
        if (block == Blocks.GOLD_ORE || block == Blocks.DEEPSLATE_GOLD_ORE || block == Blocks.NETHER_GOLD_ORE) return 10;
        if (block == Blocks.LAPIS_ORE || block == Blocks.DEEPSLATE_LAPIS_ORE) return 8;
        if (block == Blocks.REDSTONE_ORE || block == Blocks.DEEPSLATE_REDSTONE_ORE) return 5;
        if (block == Blocks.IRON_ORE || block == Blocks.DEEPSLATE_IRON_ORE) return 3;
        if (block == Blocks.COPPER_ORE || block == Blocks.DEEPSLATE_COPPER_ORE) return 2;
        if (block == Blocks.COAL_ORE || block == Blocks.DEEPSLATE_COAL_ORE) return 1;
        if (block == Blocks.NETHER_QUARTZ_ORE) return 3;
        return 1;
    }
}
