package com.nexus.plugin.api.models;

public class TeamData {
    private String id;
    private String name;
    private int points;
    private boolean buffActive;
    
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public int getPoints() { return points; }
    public void setPoints(int points) { this.points = points; }
    
    public boolean isBuffActive() { return buffActive; }
    public void setBuffActive(boolean buffActive) { this.buffActive = buffActive; }
    
    public boolean isSolar() { return "Solar".equalsIgnoreCase(name); }
    public boolean isLunar() { return "Lunar".equalsIgnoreCase(name); }
}
