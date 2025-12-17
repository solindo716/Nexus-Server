import fetch from 'node-fetch';

const API_BASE = 'http://localhost:5000/api';

// Configurações corretas do Nexus conforme especificação
const nexusConfig = {
  category: 'nexus',
  key: 'levels',
  value: {
    1: { health: 2500, upgradeCost: 0, effects: [] },
    2: { health: 4000, upgradeCost: 500000, effects: ['explosion_resistance'] },
    3: { health: 6000, upgradeCost: 1500000, effects: ['global_attack_warning'] },
    4: { health: 9000, upgradeCost: 4000000, effects: ['damage_reduction_10'] },
    5: { health: 13000, upgradeCost: 10000000, effects: ['damage_reduction_20'] }
  }
};

// Configurações corretas do Escudo conforme especificação
const shieldConfig = {
  category: 'shield',
  key: 'levels',
  value: {
    1: { 
      area: { x: 25, y: 25, z: 25 }, 
      duration: 24, // horas
      cost: 1200000 
    },
    2: { 
      area: { x: 50, y: 50, z: 50 }, 
      duration: 48, // horas
      cost: 3000000 
    },
    3: { 
      area: { x: 120, y: 120, z: 120 }, 
      duration: 72, // horas
      cost: 8000000 
    }
  }
};

async function updateConfig(config) {
  try {
    const response = await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(config)
    });

    if (response.ok) {
      console.log(`✅ Configurações de ${config.category} atualizadas com sucesso`);
    } else {
      console.log(`❌ Erro ao atualizar ${config.category}:`, response.status);
    }
  } catch (error) {
    console.error(`❌ Erro na requisição para ${config.category}:`, error.message);
  }
}

// Atualizar configurações
await updateConfig(nexusConfig);
await updateConfig(shieldConfig);
