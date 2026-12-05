import { ElementType, LanguageCode, RarityTier } from './gameTypes';

const PT_BR_DICT: Record<string, string> = {
  // Dock & Navigation
  'POKÉMON': 'POKÉMON',
  'MOCHILA': 'MOCHILA',
  'CORREO': 'CORREO',
  'TIENDA': 'TIENDA',
  'CAZAR': 'CAÇAR',
  'CIUDAD': 'CIDADE',
  'COMPETIR': 'COMPETIR',
  'DIARIO': 'DIÁRIO',
  'PASE': 'PASSE',
  'Ficha': 'Ficha',
  'Equipo': 'Equipe',
  'Curar': 'Curar',
  'Ir Villa': 'Ir Vila',
  'Clanes': 'Clãs',
  'Gremio': 'Guilda',
  'Ranking': 'Ranking',
  'Liga': 'Liga',
  'Arena': 'Arena',
  'Opciones': 'Opções',
  'Vestidor': 'Vestiário',
  'Atuendos': 'Trajes',
  'Auras': 'Auras',
  'Entrenador': 'Treinador',
  'Bestiario': 'Bestiário',
  'Helper': 'Helper',
  'Cerrar': 'Fechar',

  // Top HUD & Minimap
  'MI EQUIPO': 'MINHA EQUIPE',
  'MAPA / RADAR': 'MAPA / RADAR',
  'ESTACIÓN': 'ESTAÇÃO',
  'CLIMA': 'CLIMA',
  'Ciudad Segura': 'Cidade Segura',
  'Volver a Villa': 'Voltar à Vila',
  'Ir al Centro': 'Ir ao Centro',

  // Weather & Seasons
  'Primavera': 'Primavera',
  'Verano': 'Verão',
  'Otoño': 'Outono',
  'Invierno': 'Inverno',
  'Soleado': 'Ensolarado',
  'Lluvia': 'Chuva',
  'Tormenta': 'Tempestade',
  'Nevando': 'Nevando',
  'Viento': 'Ventania',
  'Despejado': 'Céu Limpo',

  // Settings Modal
  'Opciones del Juego': 'Opções do Jogo',
  'Idioma / Language': 'Idioma / Language',
  'Español': 'Espanhol',
  'Português (BR)': 'Português (BR)',
  'Audio y Sonido': 'Áudio e Som',
  'Volumen Música': 'Volume da Música',
  'Volumen Efectos': 'Volume dos Efeitos',
  'Silenciar todo': 'Silenciar tudo',
  'Cuenta y Progreso': 'Conta e Progresso',
  'Guardar Progreso': 'Salvar Progresso',
  'Cambiar Cuenta': 'Trocar Conta',

  // Shop Modal
  'Tienda Oficial de Villa Brisa': 'Loja Oficial da Vila Brisa',
  'Solo puedes comprar en el Centro / Villa Brisa': 'Compras bloqueadas durante a Caça',
  'Mientras estás en zona de hunt o farmeo no puedes realizar compras. Regresa a Villa Brisa para adquirir objetos.':
    'Enquanto estiver em zona de caça ou farm, não é possível comprar. Volte para Vila Brisa para adquirir itens.',
  'Volver a Villa Brisa': 'Voltar para Vila Brisa',
  'Comprar': 'Comprar',
  'Tu Oro': 'Seu Ouro',
  'Tus Gemas': 'Suas Gemas',

  // Mail Modal
  'CORREO DEL ENTRENADOR': 'CORREIO DO TREINADOR',
  'Todos': 'Todos',
  'No leídos': 'Não lidos',
  'Leídos': 'Lidos',
  'Reclamar Recompensa': 'Resgatar Recompensa',
  'Reclamado': 'Resgatado',
  'Sin mensajes en este filtro.': 'Nenhuma mensagem neste filtro.',
  'Recompensas': 'Recompensas',
  'Marcar leído': 'Marcar como lido',

  // Helper Modal
  'Helper Automático': 'Helper Automático',
  'Auto-Hunt (Caza Autónoma)': 'Auto-Caça (Caça Autônoma)',
  'Auto-Poción (Umbral de Vida)': 'Auto-Poção (Limite de Vida)',
  'Auto-Captura Normal': 'Auto-Captura Normal',
  'Auto-Captura Solo Variante Shiny': 'Auto-Captura Apenas Variante Shiny',
  'Auto-Antídoto / Antiquemar': 'Auto-Antídoto / Anti-Queimadura',
  'Auto-Revivir': 'Auto-Reviver',

  // Calendar & Pass
  'Recompensa Diaria disponible': 'Recompensa Diária disponível',
  'Calendario Diario (24h)': 'Calendário Diário (24h)',
  'Reclamar Hoy': 'Resgatar Hoje',
  'Próximo reclamo en': 'Próximo resgate em',
  'Pase de Batalla': 'Passe de Batalha',

  // Clan & Guild
  'Descripción del Clan': 'Descrição do Clã',
  'Líder': 'Líder',
  'Sublíder': 'Sublíder',
  'Fecha de Creación': 'Data de Criação',
  'Ingreso al Clan': 'Entrada no Clã',
  'Beneficios de Nivel de Clan (Nv. 1–5)': 'Bônus de Nível do Clã (Nv. 1–5)',
  'Nivel 5 requiere 30/30 miembros': 'Nível 5 requer 30/30 membros',

  // Legendary Zones
  'ZONA LEGENDARIA': 'ZONA LENDÁRIA',
  'Respawn en': 'Respawn em',
  'Disponible ahora': 'Disponível agora',
  'Requiere Nv. 120 + Llave Maestra': 'Requer Nv. 120 + Chave Mestra',

  // Market & Arena
  'Tienda Oficial': 'Loja Oficial',
  'Market': 'Mercado',
  'Market de Jugadores': 'Mercado de Jogadores',
  'Explorar': 'Explorar',
  'Vender': 'Vender',
  'Mis Ventas': 'Minhas Vendas',
  'Publicar en Market': 'Publicar no Mercado',
  'Oro': 'Ouro',
  'Gemas Rosadas': 'Gemas Rosas',
  'Automático': 'Automático',
  'Manual': 'Manual',
  'Liga Pokémon': 'Liga Pokémon',
  'Arena PvP': 'Arena PvP',
  'Ranking Global': 'Ranking Global',
  'VIP': 'VIP',
  'Pase de Temporada': 'Passe de Temporada',
  'TIENDA VIP': 'LOJA VIP',
  'Tienda VIP': 'Loja VIP',
  'Equipamiento Pokémon': 'Equipamento Pokémon',
  'Potenciadores VIP': 'Potenciadores VIP',
  'Venta Rápida': 'Venda Rápida',
  'Subasta': 'Leilão',
  'Pujar': 'Dar Lance',
  'Ver Pujas': 'Ver Lances',
  'Aceptar Puja': 'Aceitar Lance',
  'Reclutar Entrenador': 'Recrutar Treinador',
  'Enviar Invitación': 'Enviar Convite',
};

const ELEMENT_PT_BR: Record<ElementType, string> = {
  PLANTA: 'PLANTA',
  FUEGO: 'FOGO',
  AGUA: 'ÁGUA',
  ELÉCTRICO: 'ELÉTRICO',
  VOLADOR: 'VOADOR',
  BICHO: 'INSETO',
  VENENO: 'VENENO',
  TIERRA: 'TERRA',
  ROCA: 'PEDRA',
  PSÍQUICO: 'PSÍQUICO',
  HIELO: 'GELO',
  DRAGÓN: 'DRAGÃO',
  FANTASMA: 'FANTASMA',
  SINIESTRO: 'SOMBRIO',
  ACERO: 'AÇO',
  LUCHA: 'LUTADOR',
  HADA: 'FADA',
  NORMAL: 'NORMAL',
};

const RARITY_PT_BR: Record<RarityTier, string> = {
  NORMAL: 'Normal',
  RARO: 'Raro',
  ÉPICO: 'Épico',
  LEGENDARIO: 'Lendário',
  SHINY: 'Shiny',
};

export function tr(lang: LanguageCode, esText: string, ptText?: string): string {
  if (lang === 'es') return esText;
  if (ptText) return ptText;
  return PT_BR_DICT[esText] ?? esText;
}

export function localizeElement(lang: LanguageCode, el: ElementType): string {
  return lang === 'pt-BR' ? ELEMENT_PT_BR[el] ?? el : el;
}

export function localizeRarity(lang: LanguageCode, r: RarityTier): string {
  return lang === 'pt-BR' ? RARITY_PT_BR[r] ?? r : r;
}

export function formatDurationCompact(ms: number): string {
  const safe = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
