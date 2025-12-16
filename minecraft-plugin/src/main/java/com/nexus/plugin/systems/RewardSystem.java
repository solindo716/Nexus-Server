package com.nexus.plugin.systems;

import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.api.ApiClient;
import com.nexus.plugin.utils.MessageUtils;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

public class RewardSystem {
    private final ApiClient apiClient;
    private final VipSystem vipSystem;
    private final Map<UUID, Long> lastDailyReward = new ConcurrentHashMap<>();
    private final Map<UUID, Long> lastWeeklyReward = new ConcurrentHashMap<>();
    
    private static final long DAY_MILLIS = 24 * 60 * 60 * 1000;
    private static final long WEEK_MILLIS = 7 * DAY_MILLIS;
    
    private static final double BASE_DAILY_COINS = 100;
    
    public RewardSystem(ApiClient apiClient, VipSystem vipSystem) {
        this.apiClient = apiClient;
        this.vipSystem = vipSystem;
    }
    
    public boolean canClaimDaily(UUID playerUuid) {
        Long lastClaim = lastDailyReward.get(playerUuid);
        if (lastClaim == null) return true;
        return System.currentTimeMillis() - lastClaim >= DAY_MILLIS;
    }
    
    public boolean canClaimWeekly(UUID playerUuid) {
        Long lastClaim = lastWeeklyReward.get(playerUuid);
        if (lastClaim == null) return true;
        return System.currentTimeMillis() - lastClaim >= WEEK_MILLIS;
    }
    
    public void claimDailyReward(ServerPlayer player) {
        UUID playerUuid = player.getUUID();
        
        if (!canClaimDaily(playerUuid)) {
            long remaining = DAY_MILLIS - (System.currentTimeMillis() - lastDailyReward.get(playerUuid));
            long hours = remaining / (60 * 60 * 1000);
            long minutes = (remaining % (60 * 60 * 1000)) / (60 * 1000);
            MessageUtils.sendError(player, "Voce ja resgatou sua recompensa diaria! Aguarde " + hours + "h " + minutes + "m");
            return;
        }
        
        double bonus = vipSystem.getRewardBonus(playerUuid);
        double coins = BASE_DAILY_COINS * (1 + bonus);
        
        NexusPlugin.getInstance().getEconomySystem().addCoins(playerUuid, coins);
        lastDailyReward.put(playerUuid, System.currentTimeMillis());
        
        String vipTier = vipSystem.getPlayerVipTier(playerUuid);
        if (vipTier != null) {
            MessageUtils.sendSuccess(player, "Recompensa diaria resgatada! +" + coins + " coins (bonus VIP " + vipTier + ": +" + (int)(bonus * 100) + "%)");
        } else {
            MessageUtils.sendSuccess(player, "Recompensa diaria resgatada! +" + coins + " coins");
        }
        
        apiClient.post("/logs", Map.of(
            "type", "reward_claimed",
            "message", player.getName().getString() + " resgatou recompensa diaria: " + coins + " coins",
            "severity", "info"
        ), Void.class);
    }
    
    public void claimWeeklyReward(ServerPlayer player) {
        UUID playerUuid = player.getUUID();
        
        String vipTier = vipSystem.getPlayerVipTier(playerUuid);
        if (vipTier == null) {
            MessageUtils.sendError(player, "Recompensa semanal disponivel apenas para VIPs!");
            return;
        }
        
        if (!canClaimWeekly(playerUuid)) {
            long remaining = WEEK_MILLIS - (System.currentTimeMillis() - lastWeeklyReward.get(playerUuid));
            long days = remaining / DAY_MILLIS;
            long hours = (remaining % DAY_MILLIS) / (60 * 60 * 1000);
            MessageUtils.sendError(player, "Voce ja resgatou sua recompensa semanal! Aguarde " + days + "d " + hours + "h");
            return;
        }
        
        int rareItems = switch (vipTier.toLowerCase()) {
            case "guerreiro" -> 1;
            case "lorde" -> 2;
            case "mago" -> 3;
            default -> 0;
        };
        
        giveRareItems(player, rareItems);
        lastWeeklyReward.put(playerUuid, System.currentTimeMillis());
        
        MessageUtils.sendSuccess(player, "Recompensa semanal VIP " + vipTier + " resgatada! " + rareItems + " item(ns) raro(s)!");
        
        apiClient.post("/logs", Map.of(
            "type", "reward_claimed",
            "message", player.getName().getString() + " resgatou recompensa semanal VIP: " + rareItems + " itens raros",
            "severity", "info"
        ), Void.class);
    }
    
    private void giveRareItems(ServerPlayer player, int count) {
        List<ItemStack> rareItems = List.of(
            new ItemStack(Items.DIAMOND, 5),
            new ItemStack(Items.EMERALD, 10),
            new ItemStack(Items.GOLDEN_APPLE, 3),
            new ItemStack(Items.ENCHANTED_GOLDEN_APPLE, 1),
            new ItemStack(Items.NETHERITE_INGOT, 1),
            new ItemStack(Items.ENDER_PEARL, 8)
        );
        
        Random random = new Random();
        for (int i = 0; i < count; i++) {
            ItemStack item = rareItems.get(random.nextInt(rareItems.size())).copy();
            player.getInventory().add(item);
        }
    }
    
    public long getRemainingDailyTime(UUID playerUuid) {
        Long lastClaim = lastDailyReward.get(playerUuid);
        if (lastClaim == null) return 0;
        long remaining = DAY_MILLIS - (System.currentTimeMillis() - lastClaim);
        return Math.max(0, remaining);
    }
    
    public long getRemainingWeeklyTime(UUID playerUuid) {
        Long lastClaim = lastWeeklyReward.get(playerUuid);
        if (lastClaim == null) return 0;
        long remaining = WEEK_MILLIS - (System.currentTimeMillis() - lastClaim);
        return Math.max(0, remaining);
    }
}
