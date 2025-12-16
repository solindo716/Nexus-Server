package com.nexus.plugin.commands;

import com.mojang.brigadier.CommandDispatcher;
import com.mojang.brigadier.arguments.StringArgumentType;
import com.mojang.brigadier.context.CommandContext;
import com.nexus.plugin.NexusPlugin;
import com.nexus.plugin.api.models.TeamData;
import com.nexus.plugin.utils.MessageUtils;
import net.minecraft.commands.CommandSourceStack;
import net.minecraft.commands.Commands;
import net.minecraft.server.level.ServerPlayer;

public class TeamCommand {
    public static void register(CommandDispatcher<CommandSourceStack> dispatcher) {
        dispatcher.register(Commands.literal("time")
            .then(Commands.literal("escolher")
                .then(Commands.argument("time", StringArgumentType.word())
                    .executes(TeamCommand::chooseTeam)))
            .then(Commands.literal("info")
                .executes(TeamCommand::showTeamInfo))
            .then(Commands.literal("pontos")
                .executes(TeamCommand::showPoints))
            .executes(TeamCommand::showTeamInfo));
    }
    
    private static int chooseTeam(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            String teamName = StringArgumentType.getString(context, "time");
            
            if (!teamName.equalsIgnoreCase("solar") && !teamName.equalsIgnoreCase("lunar")) {
                MessageUtils.sendError(player, "Time invalido! Use: /time escolher solar ou /time escolher lunar");
                return 0;
            }
            
            if (NexusPlugin.getInstance().getTeamSystem().hasPlayerChosenTeam(player.getUUID())) {
                MessageUtils.sendError(player, "Voce ja escolheu um time! Use /time info para ver.");
                return 0;
            }
            
            var team = NexusPlugin.getInstance().getTeamSystem().getTeamByName(teamName);
            if (team == null) {
                MessageUtils.sendError(player, "Time nao encontrado!");
                return 0;
            }
            
            NexusPlugin.getInstance().getTeamSystem().setPlayerTeam(player.getUUID(), team.getId());
            NexusPlugin.getInstance().getTeamSystem().markTeamChosen(player.getUUID());
            
            if (team.isSolar()) {
                MessageUtils.sendTeamSolar(player, "Voce entrou para o Time Solar!");
            } else {
                MessageUtils.sendTeamLunar(player, "Voce entrou para o Time Lunar!");
            }
            
            MessageUtils.sendSuccess(player, "Agora voce pode se mover livremente!");
            MessageUtils.send(player, "Use /guilda lista para ver as guildas disponiveis do seu time.");
        }
        return 1;
    }
    
    private static int showTeamInfo(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            if (!NexusPlugin.getInstance().getTeamSystem().hasPlayerChosenTeam(player.getUUID())) {
                MessageUtils.sendWarning(player, "Voce ainda nao escolheu um time!");
                MessageUtils.send(player, "Use /time escolher <solar|lunar> para escolher.");
                return 1;
            }
            
            TeamData playerTeam = NexusPlugin.getInstance().getTeamSystem().getPlayerTeam(player.getUUID());
            
            if (playerTeam == null) {
                MessageUtils.sendWarning(player, "Voce nao pertence a nenhum time.");
                MessageUtils.send(player, "Use /time escolher <solar|lunar> para escolher!");
                return 1;
            }
            
            if (playerTeam.isSolar()) {
                MessageUtils.sendTeamSolar(player, "=== Time Solar ===");
            } else {
                MessageUtils.sendTeamLunar(player, "=== Time Lunar ===");
            }
            
            MessageUtils.send(player, "Pontos: " + playerTeam.getPoints());
            MessageUtils.send(player, "Buff ativo: " + (playerTeam.isBuffActive() ? "Sim" : "Nao"));
            
            int guildCount = NexusPlugin.getInstance().getGuildSystem()
                .getGuildsForTeam(playerTeam.getId()).size();
            MessageUtils.send(player, "Guildas: " + guildCount + "/6");
        }
        return 1;
    }
    
    private static int showPoints(CommandContext<CommandSourceStack> context) {
        if (context.getSource().getEntity() instanceof ServerPlayer player) {
            TeamData solar = NexusPlugin.getInstance().getTeamSystem().getSolarTeam();
            TeamData lunar = NexusPlugin.getInstance().getTeamSystem().getLunarTeam();
            
            MessageUtils.sendInfo(player, "=== Pontuacao dos Times ===");
            
            if (solar != null) {
                MessageUtils.sendTeamSolar(player, "Solar: " + solar.getPoints() + " pontos");
            }
            if (lunar != null) {
                MessageUtils.sendTeamLunar(player, "Lunar: " + lunar.getPoints() + " pontos");
            }
            
            if (solar != null && lunar != null) {
                int diff = Math.abs(solar.getPoints() - lunar.getPoints());
                String leader = solar.getPoints() > lunar.getPoints() ? "Solar" : 
                               solar.getPoints() < lunar.getPoints() ? "Lunar" : "Empate";
                if (!leader.equals("Empate")) {
                    MessageUtils.send(player, leader + " lidera por " + diff + " pontos!");
                } else {
                    MessageUtils.send(player, "Os times estao empatados!");
                }
            }
        }
        return 1;
    }
}
