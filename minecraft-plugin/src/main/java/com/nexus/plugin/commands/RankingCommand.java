package com.nexus.plugin.commands;

import com.mojang.brigadier.CommandDispatcher;
import com.mojang.brigadier.context.CommandContext;
import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.utils.MessageUtils;
import net.minecraft.commands.CommandSourceStack;
import net.minecraft.commands.Commands;
import net.minecraft.server.level.ServerPlayer;

public class RankingCommand {
    public static void register(CommandDispatcher<CommandSourceStack> dispatcher) {
        dispatcher.register(Commands.literal("ranking")
            .then(Commands.literal("kills")
                .executes(ctx -> showRanking(ctx, "kills")))
            .then(Commands.literal("kd")
                .executes(ctx -> showRanking(ctx, "kd")))
            .then(Commands.literal("mineracao")
                .executes(ctx -> showRanking(ctx, "mining")))
            .then(Commands.literal("pontos")
                .executes(ctx -> showRanking(ctx, "points")))
            .then(Commands.literal("meu")
                .executes(RankingCommand::showMyRanking))
            .executes(RankingCommand::showHelp));
    }
    
    private static int showHelp(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            MessageUtils.sendInfo(player, "=== Rankings Nexus ===");
            MessageUtils.send(player, "/ranking kills - Top eliminacoes");
            MessageUtils.send(player, "/ranking kd - Melhor K/D ratio");
            MessageUtils.send(player, "/ranking mineracao - Top mineracao");
            MessageUtils.send(player, "/ranking pontos - Top pontos individuais");
            MessageUtils.send(player, "/ranking meu - Sua posicao em cada ranking");
        }
        return 1;
    }
    
    private static int showRanking(CommandContext<CommandSourceStack> context, String type) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            String title = switch (type) {
                case "kills" -> "Top Kills";
                case "kd" -> "Melhor K/D";
                case "mining" -> "Top Mineracao";
                case "points" -> "Top Pontos";
                default -> "Ranking";
            };
            
            MessageUtils.sendInfo(player, "=== " + title + " ===");
            
            var future = switch (type) {
                case "kills" -> NexusPlugin.getInstance().getRankingSystem().getTopKills(10);
                case "kd" -> NexusPlugin.getInstance().getRankingSystem().getTopKD(10);
                case "mining" -> NexusPlugin.getInstance().getRankingSystem().getTopMining(10);
                case "points" -> NexusPlugin.getInstance().getRankingSystem().getTopPoints(10);
                default -> null;
            };
            
            if (future != null) {
                future.thenAccept(players -> {
                    for (int i = 0; i < players.size(); i++) {
                        var p = players.get(i);
                        String value = switch (type) {
                            case "kills" -> p.getKills() + " kills";
                            case "kd" -> String.format("%.2f K/D", p.getKdRatio());
                            case "mining" -> p.getMiningBlocks() + " blocos";
                            case "points" -> p.getPoints() + " pts";
                            default -> "";
                        };
                        MessageUtils.send(player, (i + 1) + ". " + p.getName() + " - " + value);
                    }
                    if (players.isEmpty()) {
                        MessageUtils.send(player, "Nenhum jogador encontrado.");
                    }
                });
            }
        }
        return 1;
    }
    
    private static int showMyRanking(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            MessageUtils.sendInfo(player, "=== Suas Posicoes ===");
            
            NexusPlugin.getInstance().getRankingSystem().getPlayerRanking(player.getUUID())
                .thenAccept(position -> {
                    MessageUtils.send(player, "Top Kills: #" + position.kills);
                    MessageUtils.send(player, "Melhor K/D: #" + position.kd);
                    MessageUtils.send(player, "Top Mineracao: #" + position.mining);
                    MessageUtils.send(player, "Top Pontos: #" + position.points);
                });
        }
        return 1;
    }
}
