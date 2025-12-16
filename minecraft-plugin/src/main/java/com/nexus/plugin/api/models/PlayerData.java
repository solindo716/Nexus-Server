package com.nexus.plugin.api.models;

import java.util.Date;

public class PlayerData {
    private String id;
    private String uuid;
    private String name;
    private int points;
    private int level;
    private int xp;
    private int kills;
    private int deaths;
    private int miningBlocks;
    private double coins;
    private String teamId;
    private String guildId;
    private String vipTier;
    private Date vipExpiresAt;
    private boolean online;
    private Date lastSeen;
    private Date createdAt;
    
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    
    public String getUuid() { return uuid; }
    public void setUuid(String uuid) { this.uuid = uuid; }
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public int getPoints() { return points; }
    public void setPoints(int points) { this.points = points; }
    
    public int getLevel() { return level; }
    public void setLevel(int level) { this.level = level; }
    
    public int getXp() { return xp; }
    public void setXp(int xp) { this.xp = xp; }
    
    public int getKills() { return kills; }
    public void setKills(int kills) { this.kills = kills; }
    
    public int getDeaths() { return deaths; }
    public void setDeaths(int deaths) { this.deaths = deaths; }
    
    public int getMiningBlocks() { return miningBlocks; }
    public void setMiningBlocks(int miningBlocks) { this.miningBlocks = miningBlocks; }
    
    public double getCoins() { return coins; }
    public void setCoins(double coins) { this.coins = coins; }
    
    public String getTeamId() { return teamId; }
    public void setTeamId(String teamId) { this.teamId = teamId; }
    
    public String getGuildId() { return guildId; }
    public void setGuildId(String guildId) { this.guildId = guildId; }
    
    public String getVipTier() { return vipTier; }
    public void setVipTier(String vipTier) { this.vipTier = vipTier; }
    
    public Date getVipExpiresAt() { return vipExpiresAt; }
    public void setVipExpiresAt(Date vipExpiresAt) { this.vipExpiresAt = vipExpiresAt; }
    
    public boolean isOnline() { return online; }
    public void setOnline(boolean online) { this.online = online; }
    
    public Date getLastSeen() { return lastSeen; }
    public void setLastSeen(Date lastSeen) { this.lastSeen = lastSeen; }
    
    public Date getCreatedAt() { return createdAt; }
    public void setCreatedAt(Date createdAt) { this.createdAt = createdAt; }
    
    public double getKdRatio() {
        if (deaths == 0) return kills;
        return (double) kills / deaths;
    }
    
    public boolean hasVip() {
        if (vipTier == null || vipExpiresAt == null) return false;
        return vipExpiresAt.after(new Date());
    }
}
