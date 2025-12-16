package com.nexus.plugin.config;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.nexus.plugin.NexusPlugin;

import java.io.*;
import java.nio.file.*;

public class NexusConfig {
    private static final Gson GSON = new GsonBuilder().setPrettyPrinting().create();
    private static final Path CONFIG_PATH = Paths.get("config", "nexus-plugin.json");
    
    private String apiUrl = "http://localhost:5000/api";
    private int syncInterval = 30;
    private int nexusMaxLevel = 5;
    private int maxGuildsPerTeam = 6;
    private double vipGuerreiroXpMultiplier = 1.2;
    private double vipLordeXpMultiplier = 1.5;
    private double vipMagoXpMultiplier = 1.8;
    private double vipGuerreiroRewardBonus = 0.20;
    private double vipLordeRewardBonus = 0.30;
    private double vipMagoRewardBonus = 0.80;
    private int vipGuerreiroShopSlots = 3;
    private int vipLordeShopSlots = 5;
    private int vipMagoShopSlots = 7;
    private double vipLordeNexusBonus = 50.0;
    private double vipMagoNexusBonus = 100.0;
    
    public void load() {
        try {
            if (Files.exists(CONFIG_PATH)) {
                String json = Files.readString(CONFIG_PATH);
                NexusConfig loaded = GSON.fromJson(json, NexusConfig.class);
                copyFrom(loaded);
                NexusPlugin.LOGGER.info("Configuracao carregada de " + CONFIG_PATH);
            } else {
                save();
                NexusPlugin.LOGGER.info("Configuracao padrao criada em " + CONFIG_PATH);
            }
        } catch (IOException e) {
            NexusPlugin.LOGGER.error("Erro ao carregar configuracao", e);
        }
    }
    
    public void save() {
        try {
            Files.createDirectories(CONFIG_PATH.getParent());
            Files.writeString(CONFIG_PATH, GSON.toJson(this));
        } catch (IOException e) {
            NexusPlugin.LOGGER.error("Erro ao salvar configuracao", e);
        }
    }
    
    private void copyFrom(NexusConfig other) {
        this.apiUrl = other.apiUrl;
        this.syncInterval = other.syncInterval;
        this.nexusMaxLevel = other.nexusMaxLevel;
        this.maxGuildsPerTeam = other.maxGuildsPerTeam;
        this.vipGuerreiroXpMultiplier = other.vipGuerreiroXpMultiplier;
        this.vipLordeXpMultiplier = other.vipLordeXpMultiplier;
        this.vipMagoXpMultiplier = other.vipMagoXpMultiplier;
        this.vipGuerreiroRewardBonus = other.vipGuerreiroRewardBonus;
        this.vipLordeRewardBonus = other.vipLordeRewardBonus;
        this.vipMagoRewardBonus = other.vipMagoRewardBonus;
        this.vipGuerreiroShopSlots = other.vipGuerreiroShopSlots;
        this.vipLordeShopSlots = other.vipLordeShopSlots;
        this.vipMagoShopSlots = other.vipMagoShopSlots;
        this.vipLordeNexusBonus = other.vipLordeNexusBonus;
        this.vipMagoNexusBonus = other.vipMagoNexusBonus;
    }
    
    public String getApiUrl() { return apiUrl; }
    public int getSyncInterval() { return syncInterval; }
    public int getNexusMaxLevel() { return nexusMaxLevel; }
    public int getMaxGuildsPerTeam() { return maxGuildsPerTeam; }
    
    public double getXpMultiplier(String vipTier) {
        if (vipTier == null) return 1.0;
        return switch (vipTier.toLowerCase()) {
            case "guerreiro" -> vipGuerreiroXpMultiplier;
            case "lorde" -> vipLordeXpMultiplier;
            case "mago" -> vipMagoXpMultiplier;
            default -> 1.0;
        };
    }
    
    public double getRewardBonus(String vipTier) {
        if (vipTier == null) return 0.0;
        return switch (vipTier.toLowerCase()) {
            case "guerreiro" -> vipGuerreiroRewardBonus;
            case "lorde" -> vipLordeRewardBonus;
            case "mago" -> vipMagoRewardBonus;
            default -> 0.0;
        };
    }
    
    public int getShopSlots(String vipTier) {
        if (vipTier == null) return 1;
        return switch (vipTier.toLowerCase()) {
            case "guerreiro" -> vipGuerreiroShopSlots;
            case "lorde" -> vipLordeShopSlots;
            case "mago" -> vipMagoShopSlots;
            default -> 1;
        };
    }
    
    public double getNexusBonus(String vipTier) {
        if (vipTier == null) return 0.0;
        return switch (vipTier.toLowerCase()) {
            case "lorde" -> vipLordeNexusBonus;
            case "mago" -> vipMagoNexusBonus;
            default -> 0.0;
        };
    }
}
