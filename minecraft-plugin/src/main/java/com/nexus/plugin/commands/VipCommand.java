package com.nexus.plugin.commands;

import com.mojang.brigadier.CommandDispatcher;
import com.mojang.brigadier.arguments.IntegerArgumentType;
import com.mojang.brigadier.arguments.StringArgumentType;
import com.mojang.brigadier.context.CommandContext;
import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.config.NexusConfig;
import com.nexus.plugin.utils.MessageUtils;
import net.minecraft.commands.CommandSourceStack;
import net.minecraft.commands.Commands;
import net.minecraft.commands.arguments.EntityArgument;
import net.minecraft.server.level.ServerPlayer;

public class VipCommand {
    public static void register(CommandDispatcher<CommandSourceStack> dispatcher) {
        dispatcher.register(Commands.literal("vip")
            .then(Commands.literal("info")
                .executes(VipCommand::showInfo))
            .then(Commands.literal("status")
                .executes(VipCommand::showStatus))
            .then(Commands.literal("set")
                .requires(source -> source.hasPermission(4))
                .then(Commands.argument("player", EntityArgument.player())
                    .then(Commands.argument("tier", StringArgumentType.word())
                        .then(Commands.argument("days", IntegerArgumentType.integer(1, 365))
                            .executes(VipCommand::setVip))
                        .executes(ctx -> setVipDefault(ctx)))))
            .then(Commands.literal("remove")
                .requires(source -> source.hasPermission(4))
                .then(Commands.argument("player", EntityArgument.player())
                    .executes(VipCommand::removeVip)))
            .executes(VipCommand::showInfo));
    }
    
    private static int showInfo(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            NexusConfig config = NexusPlugin.getInstance().getConfig();
            
            MessageUtils.sendInfo(player, "=== Sistema VIP Nexus ===");
            MessageUtils.send(player, "VIP nao e pay-to-win!");
            MessageUtils.send(player, "");
            
            MessageUtils.sendSuccess(player, "VIP Guerreiro:");
            MessageUtils.send(player, "  +2 slots de venda | +20% recompensas");
            MessageUtils.send(player, "  1 item raro semanal | XP 1.2x");
            MessageUtils.send(player, "  Fila prioritaria | Area VIP");
            MessageUtils.send(player, "");
            
            MessageUtils.sendInfo(player, "VIP Lorde:");
            MessageUtils.send(player, "  +4 slots de venda | +30% recompensas");
            MessageUtils.send(player, "  2 itens raros semanais | XP 1.5x");
            MessageUtils.send(player, "  Tag colorida | Bonus ao destruir Nexus");
            MessageUtils.send(player, "");
            
            MessageUtils.sendWarning(player, "VIP Mago:");
            MessageUtils.send(player, "  +6 slots de venda | +80% recompensas");
            MessageUtils.send(player, "  3 itens raros semanais | XP 1.8x");
            MessageUtils.send(player, "  Maior bonus de Nexus | Area VIP especial");
        }
        return 1;
    }
    
    private static int showStatus(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            String tier = NexusPlugin.getInstance().getVipSystem().getPlayerVipTier(player.getUUID());
            
            if (tier == null) {
                MessageUtils.sendWarning(player, "Voce nao possui VIP ativo.");
                MessageUtils.send(player, "Use /vip info para ver os beneficios!");
            } else {
                NexusConfig config = NexusPlugin.getInstance().getConfig();
                
                MessageUtils.sendSuccess(player, "Seu VIP: " + tier);
                MessageUtils.send(player, "Multiplicador XP: " + config.getXpMultiplier(tier) + "x");
                MessageUtils.send(player, "Bonus recompensas: +" + (int)(config.getRewardBonus(tier) * 100) + "%");
                MessageUtils.send(player, "Slots de venda: " + config.getShopSlots(tier));
            }
        }
        return 1;
    }
    
    private static int setVip(CommandContext<CommandSourceStack> context) throws com.mojang.brigadier.exceptions.CommandSyntaxException {
        ServerPlayer target = EntityArgument.getPlayer(context, "player");
        String tier = StringArgumentType.getString(context, "tier");
        int days = IntegerArgumentType.getInteger(context, "days");
        
        if (!isValidTier(tier)) {
            if (context.getSource().getEntity() instanceof ServerPlayer player) {
                MessageUtils.sendError(player, "Tier invalido! Use: guerreiro, lorde ou mago");
            }
            return 0;
        }
        
        NexusPlugin.getInstance().getVipSystem().setVip(target.getUUID(), tier, days);
        
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            MessageUtils.sendSuccess(player, "VIP " + tier + " definido para " + target.getName().getString() + " por " + days + " dias!");
        }
        MessageUtils.sendSuccess(target, "Voce recebeu VIP " + tier + " por " + days + " dias!");
        
        return 1;
    }
    
    private static int setVipDefault(CommandContext<CommandSourceStack> context) throws com.mojang.brigadier.exceptions.CommandSyntaxException {
        ServerPlayer target = EntityArgument.getPlayer(context, "player");
        String tier = StringArgumentType.getString(context, "tier");
        
        if (!isValidTier(tier)) {
            if (context.getSource().getEntity() instanceof ServerPlayer player) {
                MessageUtils.sendError(player, "Tier invalido! Use: guerreiro, lorde ou mago");
            }
            return 0;
        }
        
        NexusPlugin.getInstance().getVipSystem().setVip(target.getUUID(), tier, 30);
        
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            MessageUtils.sendSuccess(player, "VIP " + tier + " definido para " + target.getName().getString() + " por 30 dias!");
        }
        MessageUtils.sendSuccess(target, "Voce recebeu VIP " + tier + " por 30 dias!");
        
        return 1;
    }
    
    private static int removeVip(CommandContext<CommandSourceStack> context) throws com.mojang.brigadier.exceptions.CommandSyntaxException {
        ServerPlayer target = EntityArgument.getPlayer(context, "player");
        
        NexusPlugin.getInstance().getVipSystem().removeVip(target.getUUID());
        
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            MessageUtils.sendSuccess(player, "VIP removido de " + target.getName().getString() + "!");
        }
        MessageUtils.sendWarning(target, "Seu VIP foi removido.");
        
        return 1;
    }
    
    private static boolean isValidTier(String tier) {
        return tier.equalsIgnoreCase("guerreiro") || 
               tier.equalsIgnoreCase("lorde") || 
               tier.equalsIgnoreCase("mago");
    }
}
