package com.nexus.plugin.commands;

import com.mojang.brigadier.CommandDispatcher;
import com.mojang.brigadier.arguments.DoubleArgumentType;
import com.mojang.brigadier.context.CommandContext;
import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.utils.MessageUtils;
import net.minecraft.commands.CommandSourceStack;
import net.minecraft.commands.Commands;
import net.minecraft.commands.arguments.EntityArgument;
import net.minecraft.server.level.ServerPlayer;

public class CoinsCommand {
    public static void register(CommandDispatcher<CommandSourceStack> dispatcher) {
        dispatcher.register(Commands.literal("coins")
            .then(Commands.literal("saldo")
                .executes(CoinsCommand::showBalance))
            .then(Commands.literal("enviar")
                .then(Commands.argument("player", EntityArgument.player())
                    .then(Commands.argument("quantia", DoubleArgumentType.doubleArg(0.01))
                        .executes(CoinsCommand::sendCoins))))
            .then(Commands.literal("dar")
                .requires(source -> source.hasPermission(4))
                .then(Commands.argument("player", EntityArgument.player())
                    .then(Commands.argument("quantia", DoubleArgumentType.doubleArg(0.01))
                        .executes(CoinsCommand::giveCoins))))
            .then(Commands.literal("remover")
                .requires(source -> source.hasPermission(4))
                .then(Commands.argument("player", EntityArgument.player())
                    .then(Commands.argument("quantia", DoubleArgumentType.doubleArg(0.01))
                        .executes(CoinsCommand::removeCoins))))
            .executes(CoinsCommand::showBalance));
    }
    
    private static int showBalance(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            double coins = NexusPlugin.getInstance().getEconomySystem().getCoins(player.getUUID());
            MessageUtils.sendInfo(player, "Seu saldo: " + String.format("%.2f", coins) + " coins");
        }
        return 1;
    }
    
    private static int sendCoins(CommandContext<CommandSourceStack> context) throws com.mojang.brigadier.exceptions.CommandSyntaxException {
        if (context.getSource().getEntity() instanceof ServerPlayer sender) {
            ServerPlayer target = EntityArgument.getPlayer(context, "player");
            double amount = DoubleArgumentType.getDouble(context, "quantia");
            
            if (target.getUUID().equals(sender.getUUID())) {
                MessageUtils.sendError(sender, "Voce nao pode enviar coins para si mesmo!");
                return 0;
            }
            
            boolean success = NexusPlugin.getInstance().getEconomySystem().transfer(
                sender.getUUID(), target.getUUID(), amount
            );
            
            if (success) {
                MessageUtils.sendSuccess(sender, "Voce enviou " + amount + " coins para " + target.getName().getString() + "!");
                MessageUtils.sendSuccess(target, "Voce recebeu " + amount + " coins de " + sender.getName().getString() + "!");
            } else {
                MessageUtils.sendError(sender, "Saldo insuficiente!");
            }
        }
        return 1;
    }
    
    private static int giveCoins(CommandContext<CommandSourceStack> context) throws com.mojang.brigadier.exceptions.CommandSyntaxException {
        ServerPlayer target = EntityArgument.getPlayer(context, "player");
        double amount = DoubleArgumentType.getDouble(context, "quantia");
        
        NexusPlugin.getInstance().getEconomySystem().addCoins(target.getUUID(), amount);
        
        if (context.getSource().getEntity() instanceof ServerPlayer admin) {
            MessageUtils.sendSuccess(admin, "Adicionado " + amount + " coins a " + target.getName().getString() + "!");
        }
        MessageUtils.sendSuccess(target, "Voce recebeu " + amount + " coins!");
        
        return 1;
    }
    
    private static int removeCoins(CommandContext<CommandSourceStack> context) throws com.mojang.brigadier.exceptions.CommandSyntaxException {
        ServerPlayer target = EntityArgument.getPlayer(context, "player");
        double amount = DoubleArgumentType.getDouble(context, "quantia");
        
        boolean success = NexusPlugin.getInstance().getEconomySystem().removeCoins(target.getUUID(), amount);
        
        if (context.getSource().getEntity() instanceof ServerPlayer admin) {
            if (success) {
                MessageUtils.sendSuccess(admin, "Removido " + amount + " coins de " + target.getName().getString() + "!");
            } else {
                MessageUtils.sendError(admin, "Jogador nao possui coins suficientes!");
            }
        }
        
        return success ? 1 : 0;
    }
}
