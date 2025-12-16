package com.nexus.plugin.api.models;

public class ObjectiveData {
    private String id;
    private String name;
    private String type;
    private String rarity;
    private int points;
    private boolean active;
    private String spawnedAt;
    private String despawnAt;
    private String completedBy;
    private String completedAt;
    
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    
    public String getRarity() { return rarity; }
    public void setRarity(String rarity) { this.rarity = rarity; }
    
    public int getPoints() { return points; }
    public void setPoints(int points) { this.points = points; }
    
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    
    public String getSpawnedAt() { return spawnedAt; }
    public void setSpawnedAt(String spawnedAt) { this.spawnedAt = spawnedAt; }
    
    public String getDespawnAt() { return despawnAt; }
    public void setDespawnAt(String despawnAt) { this.despawnAt = despawnAt; }
    
    public String getCompletedBy() { return completedBy; }
    public void setCompletedBy(String completedBy) { this.completedBy = completedBy; }
    
    public String getCompletedAt() { return completedAt; }
    public void setCompletedAt(String completedAt) { this.completedAt = completedAt; }
    
    public static int getPointsByRarity(String rarity) {
        return switch (rarity.toLowerCase()) {
            case "raro" -> 50;
            case "epico" -> 250;
            case "lendario" -> 750;
            default -> 50;
        };
    }
    
    public static boolean isCataclysmBoss(String entityType) {
        return entityType.contains("ender_guardian") ||
               entityType.contains("netherite_monstrosity") ||
               entityType.contains("the_leviathan") ||
               entityType.contains("the_harbinger") ||
               entityType.contains("ignis") ||
               entityType.contains("ancient_remnant") ||
               entityType.contains("ender_golem") ||
               entityType.contains("deepling");
    }
    
    public static String getRarityForBoss(String entityType) {
        if (entityType.contains("the_harbinger") || entityType.contains("the_leviathan")) {
            return "Lendario";
        } else if (entityType.contains("ignis") || entityType.contains("netherite_monstrosity") || 
                   entityType.contains("ancient_remnant")) {
            return "Epico";
        }
        return "Raro";
    }
}
