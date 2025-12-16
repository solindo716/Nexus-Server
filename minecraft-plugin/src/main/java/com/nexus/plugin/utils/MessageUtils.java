package com.nexus.plugin.utils;

import net.minecraft.network.chat.Component;
import net.minecraft.network.chat.Style;
import net.minecraft.network.chat.TextColor;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.server.MinecraftServer;
import net.minecraftforge.server.ServerLifecycleHooks;

public class MessageUtils {
    private static final String PREFIX = "[Nexus] ";
    
    public static void send(ServerPlayer player, String message) {
        player.sendSystemMessage(Component.literal(PREFIX + message));
    }
    
    public static void sendSuccess(ServerPlayer player, String message) {
        Component component = Component.literal(PREFIX + message)
            .withStyle(Style.EMPTY.withColor(TextColor.fromRgb(0x55FF55)));
        player.sendSystemMessage(component);
    }
    
    public static void sendError(ServerPlayer player, String message) {
        Component component = Component.literal(PREFIX + message)
            .withStyle(Style.EMPTY.withColor(TextColor.fromRgb(0xFF5555)));
        player.sendSystemMessage(component);
    }
    
    public static void sendWarning(ServerPlayer player, String message) {
        Component component = Component.literal(PREFIX + message)
            .withStyle(Style.EMPTY.withColor(TextColor.fromRgb(0xFFAA00)));
        player.sendSystemMessage(component);
    }
    
    public static void sendInfo(ServerPlayer player, String message) {
        Component component = Component.literal(PREFIX + message)
            .withStyle(Style.EMPTY.withColor(TextColor.fromRgb(0x55FFFF)));
        player.sendSystemMessage(component);
    }
    
    public static void sendTeamSolar(ServerPlayer player, String message) {
        Component component = Component.literal("[Solar] " + message)
            .withStyle(Style.EMPTY.withColor(TextColor.fromRgb(0xFFD700)));
        player.sendSystemMessage(component);
    }
    
    public static void sendTeamLunar(ServerPlayer player, String message) {
        Component component = Component.literal("[Lunar] " + message)
            .withStyle(Style.EMPTY.withColor(TextColor.fromRgb(0xC0C0C0)));
        player.sendSystemMessage(component);
    }
    
    public static void broadcastToServer(String message) {
        MinecraftServer server = ServerLifecycleHooks.getCurrentServer();
        if (server != null) {
            Component component = Component.literal(PREFIX + message)
                .withStyle(Style.EMPTY.withColor(TextColor.fromRgb(0xFFAA00)));
            server.getPlayerList().broadcastSystemMessage(component, false);
        }
    }
    
    public static void broadcastToTeam(String teamId, String message) {
        // TODO: Implementar broadcast para time especifico
    }
}
