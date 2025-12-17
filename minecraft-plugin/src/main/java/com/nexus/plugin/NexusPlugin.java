package com.nexus.plugin;

import com.nexus.plugin.api.ApiClient;
import com.nexus.plugin.commands.*;
import com.nexus.plugin.config.NexusConfig;
import com.nexus.plugin.events.*;
import com.nexus.plugin.systems.*;
import net.minecraft.server.MinecraftServer;
import net.minecraftforge.common.MinecraftForge;
import net.minecraftforge.event.RegisterCommandsEvent;
import net.minecraftforge.event.server.ServerStartingEvent;
import net.minecraftforge.event.server.ServerStoppingEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;
import net.minecraftforge.fml.common.Mod;
import net.minecraftforge.fml.event.lifecycle.FMLCommonSetupEvent;
import net.minecraftforge.fml.javafmlmod.FMLJavaModLoadingContext;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

@Mod("nexusplugin")
public class NexusPlugin {
    public static final String MOD_ID = "nexusplugin";
    public static final Logger LOGGER = LogManager.getLogger();
    
    private static NexusPlugin instance;
    private MinecraftServer server;
    
    private NexusConfig config;
    private ApiClient apiClient;
    private ConfigSystem configSystem;
    private VaultEconomy vaultEconomy;
    private TeamSystem teamSystem;
    private GuildSystem guildSystem;
    private NexusSystem nexusSystem;
    private VipSystem vipSystem;
    private ObjectiveSystem objectiveSystem;
    private RankingSystem rankingSystem;
    private RewardSystem rewardSystem;
    
    public NexusPlugin() {
        instance = this;
        
        FMLJavaModLoadingContext.get().getModEventBus().addListener(this::setup);
        MinecraftForge.EVENT_BUS.register(this);
    }
    
    private void setup(final FMLCommonSetupEvent event) {
        LOGGER.info("Nexus Plugin - Inicializando...");
        
        config = new NexusConfig();
        config.load();
        
        apiClient = new ApiClient(config.getApiUrl());
        
        configSystem = new ConfigSystem(this);
        vaultEconomy = new VaultEconomy(this);
        
        teamSystem = new TeamSystem(apiClient);
        guildSystem = new GuildSystem(apiClient);
        nexusSystem = new NexusSystem(apiClient, guildSystem);
        vipSystem = new VipSystem(apiClient);
        objectiveSystem = new ObjectiveSystem(apiClient);
        rankingSystem = new RankingSystem(apiClient);
        rewardSystem = new RewardSystem(apiClient, vipSystem);
    }
    
    @SubscribeEvent
    public void onServerStarting(ServerStartingEvent event) {
        LOGGER.info("Nexus Plugin - Servidor iniciando...");
        
        server = event.getServer();
        
        MinecraftForge.EVENT_BUS.register(new PlayerEvents(this));
        MinecraftForge.EVENT_BUS.register(new CombatEvents(this));
        MinecraftForge.EVENT_BUS.register(new MiningEvents(this));
        MinecraftForge.EVENT_BUS.register(new NexusEvents(this));
        MinecraftForge.EVENT_BUS.register(new ObjectiveEvents(this));
        MinecraftForge.EVENT_BUS.register(nexusSystem);
        
        teamSystem.initialize();
        guildSystem.refreshGuilds();
        objectiveSystem.startBossTracker();
        
        configSystem.startSyncScheduler();
        vaultEconomy.setup();
        
        LOGGER.info("Nexus Plugin - Inicializado com sucesso!");
    }
    
    @SubscribeEvent
    public void onServerStopping(ServerStoppingEvent event) {
        LOGGER.info("Nexus Plugin - Servidor parando...");
        objectiveSystem.stopBossTracker();
        nexusSystem.shutdown();
        configSystem.shutdown();
    }
    
    @SubscribeEvent
    public void onRegisterCommands(RegisterCommandsEvent event) {
        NexusCommand.register(event.getDispatcher());
        TeamCommand.register(event.getDispatcher());
        GuildCommand.register(event.getDispatcher());
        VipCommand.register(event.getDispatcher());
        RankingCommand.register(event.getDispatcher());
        RewardCommand.register(event.getDispatcher());
    }
    
    public static NexusPlugin getInstance() {
        return instance;
    }
    
    public MinecraftServer getServer() { return server; }
    public NexusConfig getConfig() { return config; }
    public ApiClient getApiClient() { return apiClient; }
    public TeamSystem getTeamSystem() { return teamSystem; }
    public GuildSystem getGuildSystem() { return guildSystem; }
    public NexusSystem getNexusSystem() { return nexusSystem; }
    public VipSystem getVipSystem() { return vipSystem; }
    public ObjectiveSystem getObjectiveSystem() { return objectiveSystem; }
    public RankingSystem getRankingSystem() { return rankingSystem; }
    public RewardSystem getRewardSystem() { return rewardSystem; }
    public ConfigSystem getConfigSystem() { return configSystem; }
    public VaultEconomy getVaultEconomy() { return vaultEconomy; }
    public Logger getLogger() { return LOGGER; }
}
