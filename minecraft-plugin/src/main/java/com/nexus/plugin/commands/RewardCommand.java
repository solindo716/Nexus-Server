package com.nexus.plugin.commands;

import com.mojang.brigadier.CommandDispatcher;
import com.mojang.brigadier.context.CommandContext;
import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.utils.MessageUtils;
import net.minecraft.commands.CommandSourceStack;
import net.minecraft.commands.Commands;
import net.minecraft.server.level.ServerPlayer;

public class RewardCommand {
    public static void register(CommandDispatcher<CommandSourceStack> dispatcher) {
        dispatcher.register(Commands.literal("recompensa")
            .then(Commands.literal("diaria")
                .executes(RewardCommand::claimDaily))
            .then(Commands.literal("semanal")
                .executes(RewardCommand::claimWeekly))
            .then(Commands.literal("status")
                .executes(RewardCommand::showStatus))
            .executes(RewardCommand::showStatus));
    }
    
    private static int showStatus(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            var rewardSystem = NexusPlugin.getInstance().getRewardSystem();
            
            MessageUtils.sendInfo(player, "=== Status de Recompensas ===");
            
            if (rewardSystem.canClaimDaily(player.getUUID())) {
                MessageUtils.sendSuccess(player, "Recompensa diaria: DISPONIVEL");
                MessageUtils.send(player, "Use /recompensa diaria para resgatar!");
            } else {
                long remaining = rewardSystem.getRemainingDailyTime(player.getUUID());
                long hours = remaining / (60 * 60 * 1000);
                long minutes = (remaining % (60 * 60 * 1000)) / (60 * 1000);
                MessageUtils.sendWarning(player, "Recompensa diaria: " + hours + "h " + minutes + "m restantes");
            }
            
            String vipTier = NexusPlugin.getInstance().getVipSystem().getPlayerVipTier(player.getUUID());
            if (vipTier != null) {
                if (rewardSystem.canClaimWeekly(player.getUUID())) {
                    MessageUtils.sendSuccess(player, "Recompensa semanal VIP: DISPONIVEL");
                    MessageUtils.send(player, "Use /recompensa semanal para resgatar!");
                } else {
                    long remaining = rewardSystem.getRemainingWeeklyTime(player.getUUID());
                    long days = remaining / (24 * 60 * 60 * 1000);
                    long hours = (remaining % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000);
                    MessageUtils.sendWarning(player, "Recompensa semanal VIP: " + days + "d " + hours + "h restantes");
                }
            } else {
                MessageUtils.send(player, "Recompensa semanal: Apenas para VIPs");
            }
        }
        return 1;
    }
    
    private static int claimDaily(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            NexusPlugin.getInstance().getRewardSystem().claimDailyReward(player);
        }
        return 1;
    }
    
    private static int claimWeekly(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            NexusPlugin.getInstance().getRewardSystem().claimWeeklyReward(player);
        }
        return 1;
    }
}
