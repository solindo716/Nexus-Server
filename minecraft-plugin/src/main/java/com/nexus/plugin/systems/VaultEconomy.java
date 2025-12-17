package com.nexus.plugin.systems;

import com.nexus.plugin.NexusPlugin;
import net.milkbowl.vault.economy.Economy;
import org.bukkit.Bukkit;
import org.bukkit.OfflinePlayer;
import org.bukkit.plugin.RegisteredServiceProvider;

import java.util.UUID;

public class VaultEconomy {
    private final NexusPlugin plugin;
    private Economy economy = null;
    private boolean enabled = false;
    
    public VaultEconomy(NexusPlugin plugin) {
        this.plugin = plugin;
    }
    
    public boolean setup() {
        if (Bukkit.getPluginManager().getPlugin("Vault") == null) {
            plugin.getLogger().warn("Vault not found. Economy integration disabled.");
            return false;
        }
        
        RegisteredServiceProvider<Economy> rsp = Bukkit.getServicesManager().getRegistration(Economy.class);
        if (rsp == null) {
            plugin.getLogger().warn("No economy provider found. Make sure EssentialsX is installed.");
            return false;
        }
        
        economy = rsp.getProvider();
        enabled = economy != null;
        
        if (enabled) {
            plugin.getLogger().info("Vault economy integration enabled! Using: " + economy.getName());
        }
        
        return enabled;
    }
    
    public boolean isEnabled() {
        return enabled && economy != null;
    }
    
    public double getBalance(UUID playerUuid) {
        if (!isEnabled()) return 0;
        OfflinePlayer player = Bukkit.getOfflinePlayer(playerUuid);
        return economy.getBalance(player);
    }
    
    public boolean hasBalance(UUID playerUuid, double amount) {
        if (!isEnabled()) return false;
        OfflinePlayer player = Bukkit.getOfflinePlayer(playerUuid);
        return economy.has(player, amount);
    }
    
    public boolean withdraw(UUID playerUuid, double amount) {
        if (!isEnabled()) return false;
        OfflinePlayer player = Bukkit.getOfflinePlayer(playerUuid);
        return economy.withdrawPlayer(player, amount).transactionSuccess();
    }
    
    public boolean deposit(UUID playerUuid, double amount) {
        if (!isEnabled()) return false;
        OfflinePlayer player = Bukkit.getOfflinePlayer(playerUuid);
        return economy.depositPlayer(player, amount).transactionSuccess();
    }
    
    public String formatCurrency(double amount) {
        if (!isEnabled()) return String.format("%.0f coins", amount);
        return economy.format(amount);
    }
    
    public String getCurrencyName() {
        if (!isEnabled()) return "coins";
        return economy.currencyNamePlural();
    }
}
