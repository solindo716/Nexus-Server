package com.nexus.plugin.api.models;

public class GuildData {
    private String id;
    private String name;
    private String tag;
    private String teamId;
    private String leaderId;
    private int nexusLevel;
    private int nexusHealth;
    private boolean nexusActive;
    private boolean nexusPlaced;
    private int nexusX;
    private int nexusY;
    private int nexusZ;
    private String nexusDimension;
    private boolean shieldActive;
    private String shieldExpiresAt;
    private int shieldLevel;
    private int members;
    private double debt;
    
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public String getTag() { return tag; }
    public void setTag(String tag) { this.tag = tag; }
    
    public String getTeamId() { return teamId; }
    public void setTeamId(String teamId) { this.teamId = teamId; }
    
    public String getLeaderId() { return leaderId; }
    public void setLeaderId(String leaderId) { this.leaderId = leaderId; }
    
    public int getNexusLevel() { return nexusLevel; }
    public void setNexusLevel(int nexusLevel) { this.nexusLevel = nexusLevel; }
    
    public int getNexusHealth() { return nexusHealth; }
    public void setNexusHealth(int nexusHealth) { this.nexusHealth = nexusHealth; }
    
    public boolean isNexusActive() { return nexusActive; }
    public void setNexusActive(boolean nexusActive) { this.nexusActive = nexusActive; }
    
    public boolean isNexusPlaced() { return nexusPlaced; }
    public void setNexusPlaced(boolean nexusPlaced) { this.nexusPlaced = nexusPlaced; }
    
    public int getNexusX() { return nexusX; }
    public void setNexusX(int nexusX) { this.nexusX = nexusX; }
    
    public int getNexusY() { return nexusY; }
    public void setNexusY(int nexusY) { this.nexusY = nexusY; }
    
    public int getNexusZ() { return nexusZ; }
    public void setNexusZ(int nexusZ) { this.nexusZ = nexusZ; }
    
    public String getNexusDimension() { return nexusDimension; }
    public void setNexusDimension(String nexusDimension) { this.nexusDimension = nexusDimension; }
    
    public boolean isShieldActive() { return shieldActive; }
    public void setShieldActive(boolean shieldActive) { this.shieldActive = shieldActive; }
    
    public String getShieldExpiresAt() { return shieldExpiresAt; }
    public void setShieldExpiresAt(String shieldExpiresAt) { this.shieldExpiresAt = shieldExpiresAt; }
    
    public int getShieldLevel() { return shieldLevel; }
    public void setShieldLevel(int shieldLevel) { this.shieldLevel = shieldLevel; }
    
    public int getMembers() { return members; }
    public void setMembers(int members) { this.members = members; }
    
    public double getDebt() { return debt; }
    public void setDebt(double debt) { this.debt = debt; }
    
    public int getMaxNexusHealth() {
        return switch (nexusLevel) {
            case 1 -> 100;
            case 2 -> 200;
            case 3 -> 350;
            case 4 -> 500;
            case 5 -> 750;
            default -> 100;
        };
    }
    
    public int getMaxMembers() {
        return switch (nexusLevel) {
            case 1 -> 5;
            case 2 -> 10;
            case 3 -> 15;
            case 4 -> 20;
            case 5 -> 30;
            default -> 5;
        };
    }
}
