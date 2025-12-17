import fetch from 'node-fetch';

const API_BASE = 'http://localhost:5000/api';

// Configurações do Nexus conforme especificado
const nexusConfig = {
  "1": {
    "health": 2500,
    "upgradeCost": 0,
    "effects": "Nenhum efeito",
    "damageReduction": 0
  },
  "2": {
    "health": 4000,
    "upgradeCost": 500000,
    "effects": "Resistência a explosões",
    "damageReduction": 0
  },
  "3": {
    "health": 6000,
    "upgradeCost": 1500000,
    "effects": "Aviso global de ataque",
    "damageReduction": 0
  },
  "4": {
    "health": 9000,
    "upgradeCost": 4000000,
    "effects": "–10% dano recebido",
    "damageReduction": 10
  },
  "5": {
    "health": 13000,
    "upgradeCost": 10000000,
    "effects": "–20% dano recebido",
    "damageReduction": 20
  }
};

// Configurações do Escudo conforme especificado
const shieldConfig = {
  "1": {
    "cost": 1200000,
    "area": "25x25x25",
    "duration": 24,
    "size": 25
  },
  "2": {
    "cost": 3000000,
    "area": "50x50x50", 
    "duration": 48,
    "size": 50
  },
  "3": {
    "cost": 8000000,
    "area": "120x120x120",
    "duration": 72,
    "size": 120
  }
};

async function updateConfigs() {
  try {
    // Atualizar configurações do Nexus
    const nexusResponse = await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category: 'nexus',
        key: 'levels',
        value: nexusConfig
      })
    });

    if (nexusResponse.ok) {
      console.log('✅ Configurações do Nexus atualizadas com sucesso');
    } else {
      console.log('❌ Erro ao atualizar Nexus:', await nexusResponse.text());
    }

    // Atualizar configurações do Escudo
    const shieldResponse = await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category: 'shield',
        key: 'levels',
        value: shieldConfig
      })
    });

    if (shieldResponse.ok) {
      console.log('✅ Configurações do Escudo atualizadas com sucesso');
    } else {
      console.log('❌ Erro ao atualizar Escudo:', await shieldResponse.text());
    }

  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

updateConfigs();
