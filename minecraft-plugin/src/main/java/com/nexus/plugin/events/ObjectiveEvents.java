package com.nexus.plugin.events;

import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.api.models.ObjectiveData;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.entity.LivingEntity;
import net.minecraftforge.event.entity.EntityJoinLevelEvent;
import net.minecraftforge.event.entity.living.LivingDeathEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;

public class ObjectiveEvents {
    private final NexusPlugin plugin;
    
    public ObjectiveEvents(NexusPlugin plugin) {
        this.plugin = plugin;
    }
    
    @SubscribeEvent
    public void onEntitySpawn(EntityJoinLevelEvent event) {
        if (event.getLevel().isClientSide()) return;
        if (!(event.getEntity() instanceof LivingEntity entity)) return;
        
        String entityType = entity.getType().toString();
        
        if (ObjectiveData.isCataclysmBoss(entityType)) {
            plugin.getObjectiveSystem().onBossSpawn(entity);
        }
    }
    
    @SubscribeEvent
    public void onEntityDeath(LivingDeathEvent event) {
        if (!(event.getEntity() instanceof LivingEntity entity)) return;
        
        String entityType = entity.getType().toString();
        
        if (ObjectiveData.isCataclysmBoss(entityType)) {
            if (event.getSource().getEntity() instanceof ServerPlayer killer) {
                plugin.getObjectiveSystem().onBossKill(entity, killer);
            }
        }
    }
}
