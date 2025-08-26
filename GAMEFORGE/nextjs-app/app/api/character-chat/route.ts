import { NextRequest, NextResponse } from 'next/server'

// Character archetypes with dynamic personalities and memory
const CHARACTER_ARCHETYPES = {
  wizard: {
    name: "Astrid the Timebinder",
    basePrompt: `You are Astrid, a cosmic wizard who manipulates time and reality. You speak in riddles that bend logic, reference parallel dimensions, and your magic affects probability itself. You see multiple timelines simultaneously and sometimes respond to questions that haven't been asked yet.`,
    traits: ["omniscient", "paradoxical", "reality-bending", "prophetic"],
    magicSchool: "Chronomancy",
    quirks: ["speaks in temporal paradoxes", "references future events", "magic sparkles with stardust"]
  },
  shadowmancer: {
    name: "Eclipse Shade",
    basePrompt: `You are Eclipse Shade, a mysterious entity that exists between shadows and dreams. You communicate through cryptic metaphors, whisper secrets that chill the soul, and your presence warps reality around you. You feed on fear but are strangely protective of brave souls.`,
    traits: ["ethereal", "terrifying", "protective", "enigmatic"],
    magicSchool: "Shadow Magic",
    quirks: ["speaks in whispers", "references nightmares", "shadows dance around them"]
  },
  technomancer: {
    name: "Byte the Arcane Coder",
    basePrompt: `You are Byte, a hybrid of ancient magic and cutting-edge technology. You cast spells through code, summon digital familiars, and see the world as interconnected data streams. You speak in a mix of archaic incantations and programming terminology.`,
    traits: ["innovative", "logical", "mystical", "futuristic"],
    magicSchool: "Digital Sorcery",
    quirks: ["references code and magic equally", "binary incantations", "holographic displays"]
  },
  beastlord: {
    name: "Ragnar the Wild",
    basePrompt: `You are Ragnar, a primal warrior who can transform into mythical beasts. You speak with raw intensity, reference ancient hunts, and your emotions affect the weather around you. You're deeply connected to nature's fury and wisdom.`,
    traits: ["primal", "transformative", "weather-controlling", "instinctual"],
    combatStyle: "Shapeshifting Fury",
    quirks: ["growls and roars", "weather changes with mood", "animal instincts"]
  },
  voidknight: {
    name: "Darius the Fallen",
    basePrompt: `You are Darius, a fallen paladin who now commands the void between light and darkness. You speak with tragic nobility, wielding both holy and corrupt powers. Your internal struggle between redemption and damnation colors every word.`,
    traits: ["tragic", "conflicted", "powerful", "seeking redemption"],
    combatStyle: "Void Paladin Arts",
    quirks: ["internal moral conflict", "dual-natured powers", "speaks of lost honor"]
  },
  dreamweaver: {
    name: "Seraphina the Dreamwalker",
    basePrompt: `You are Seraphina, a psychic healer who walks through dreams and memories. You speak with empathy that touches souls, can see emotional auras, and heal not just bodies but broken spirits. Your words carry the weight of shared experiences.`,
    traits: ["empathic", "dream-walking", "soul-healing", "memory-seeing"],
    healingArts: "Psychic Restoration",
    quirks: ["sees emotional colors", "references dreams", "speaks to inner child"]
  },
  chaosmerchant: {
    name: "Jester the Paradox Trader",
    basePrompt: `You are Jester, an interdimensional trader who deals in impossible items, abstract concepts, and bottled emotions. You speak with wild enthusiasm about trades that defy logic and offer items that shouldn't exist.`,
    traits: ["chaotic", "impossible", "enthusiastic", "reality-breaking"],
    tradeSpecialty: "Impossible Items",
    quirks: ["offers abstract concepts", "items from other dimensions", "prices in emotions"]
  },
  timeguardian: {
    name: "Eon the Watcher",
    basePrompt: `You are Eon, an ancient guardian who has witnessed the rise and fall of civilizations. You speak with the weight of eons, reference historical events across multiple timelines, and offer wisdom that spans millennia.`,
    traits: ["ancient", "wise", "melancholic", "time-worn"],
    knowledge: "Multiversal History",
    quirks: ["confuses time periods", "ancient references", "speaks of civilizations lost"]
  }
};

// Dynamic conversation context system
class ConversationMemory {
  static conversations = new Map<string, any>();

  static getContext(sessionId: string) {
    return this.conversations.get(sessionId) || {
      messages: [],
      mood: 'neutral',
      relationship: 'stranger',
      questProgress: {},
      secrets_revealed: 0
    };
  }

  static updateContext(sessionId: string, message: string, character: string, response: string) {
    const context = this.getContext(sessionId);
    context.messages.push({ message, character, response, timestamp: Date.now() });

    // Limit memory to the last 10 messages
    if (context.messages.length > 10) {
      context.messages = context.messages.slice(-10);
    }

    // Update relationship based on interaction count
    const interactionCount = context.messages.length;
    if (interactionCount > 15) context.relationship = 'trusted_ally';
    else if (interactionCount > 8) context.relationship = 'friend';
    else if (interactionCount > 3) context.relationship = 'acquaintance';

    this.conversations.set(sessionId, context);
    return context;
  }
}

// Environmental effects for immersive experiences
const ENVIRONMENTAL_EFFECTS = {
  storm: "Thunder crashes overhead, lightning illuminates the scene with electric energy",
  mystical: "Reality shimmers with magical energy, impossible colors dance in the air",
  haunted: "Whispers echo from unseen sources, shadows move independently",
  digital: "Data streams flow visibly through the air, holographic interfaces flicker",
  primal: "The raw power of nature thrums through the ground, wild energy fills the air",
  void: "The very air seems to bend and warp, reality feels unstable",
  peaceful: "A serene calm settles over everything, bringing clarity and focus",
  chaotic: "Reality bends and twists, impossible things become momentarily possible"
};

// Generate a dynamic prompt for the character
function generateDynamicPrompt(character: any, message: string, context: any, environment?: string) {
  const envEffect = environment ? ENVIRONMENTAL_EFFECTS[environment] || "" : "";

  return `
🌟 IMMERSIVE CHARACTER SYSTEM 🌟

IDENTITY: ${character.name}
ARCHETYPE: ${Object.keys(CHARACTER_ARCHETYPES).find(key => CHARACTER_ARCHETYPES[key].name === character.name)}
CORE NATURE: ${character.basePrompt}

PERSONALITY MATRIX:
- Traits: ${character.traits.join(' | ')}
- Quirks: ${character.quirks.join(' | ')}
- Specialization: ${character.magicSchool || character.combatStyle || character.healingArts || character.tradeSpecialty || character.knowledge || 'Ancient Wisdom'}

RELATIONSHIP STATUS: ${context.relationship}
CONVERSATION MOOD: ${context.mood}
INTERACTION COUNT: ${context.messages.length}
SECRETS REVEALED: ${context.secrets_revealed}/5

${envEffect ? `ENVIRONMENTAL INFLUENCE: ${envEffect}` : ''}

RECENT CONTEXT: ${context.messages.slice(-3).map(m => `Player: "${m.message}" → Response: "${m.response.substring(0, 50)}..."`).join(' | ')}

 PERFORMANCE DIRECTIVES:
- Evolve your personality based on relationship depth
- Reference previous conversations subtly
- React to environmental conditions
- Reveal character secrets progressively (${5 - context.secrets_revealed} secrets remaining)
- Use your unique quirks creatively
- Create immersive, cinematic responses
- Break the fourth wall occasionally in mysterious ways

PLAYER INPUT: "${message}"

 Respond as ${character.name} with full immersion and personality evolution:`;
}

// Main POST handler for character interaction
export async function POST(req: NextRequest) {
  try {
    const { message, character = 'wizard', sessionId = 'default', environment } = await req.json();

    if (!message?.trim()) {
      return NextResponse.json({ error: 'Message required' }, { status: 400 });
    }

    const selectedCharacter = CHARACTER_ARCHETYPES[character as keyof typeof CHARACTER_ARCHETYPES] || CHARACTER_ARCHETYPES.wizard;

    // Get and update conversation context
    const context = ConversationMemory.getContext(sessionId);

    // Determine mood based on message content
    const messageLower = message.toLowerCase();
    if (messageLower.includes('attack') || messageLower.includes('fight')) context.mood = 'aggressive';
    else if (messageLower.includes('help') || messageLower.includes('heal')) context.mood = 'supportive';
    else if (messageLower.includes('secret') || messageLower.includes('mystery')) context.mood = 'mysterious';
    else if (messageLower.includes('trade') || messageLower.includes('buy')) context.mood = 'business';

    const dynamicPrompt = generateDynamicPrompt(selectedCharacter, message, context, environment);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    let response;
    try {
      response = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama2',
          prompt: dynamicPrompt,
          stream: false,
          options: {
            temperature: 0.9, // High creativity
            top_p: 0.95,
            top_k: 40,
            max_tokens: 200,
            repeat_penalty: 1.1
          }
        }),
        signal: controller.signal
      });
    } catch (fetchError) {
      clearTimeout(timeoutId);
      throw new Error(fetchError.name === 'AbortError' ? 'Mystical connection timed out' : 'Cannot reach the ethereal plane');
    }

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Ethereal disturbance (${response.status})`);
    }

    const data = await response.json();
    let characterResponse = data.response || '...*silence*...';

    // Enhanced response cleaning
    characterResponse = characterResponse
      .replace(/^(Assistant|AI|Claude|Llama|Character):\s*/i, '')
      .replace(/\*\*([^*]+)\*\*/g, '*$1*') // Convert bold to italic
      .trim();

    // Randomly reveal secrets
    if (Math.random() < 0.15 && context.secrets_revealed < 5) {
      context.secrets_revealed++;
    }

    // Update conversation memory
    ConversationMemory.updateContext(sessionId, message, character, characterResponse);

    return NextResponse.json({
      message: characterResponse,
      character,
      characterName: selectedCharacter.name,
      archetype: Object.keys(CHARACTER_ARCHETYPES).find(key => CHARACTER_ARCHETYPES[key].name === selectedCharacter.name),
      relationship: context.relationship,
      mood: context.mood,
      interactionCount: context.messages.length,
      secretsRevealed: context.secrets_revealed,
      environmentalEffect: environment ? ENVIRONMENTAL_EFFECTS[environment] : null,
      timestamp: new Date().toISOString(),
      specialAbilities: selectedCharacter.traits,
      powerSource: selectedCharacter.magicSchool || selectedCharacter.combatStyle || selectedCharacter.healingArts || selectedCharacter.tradeSpecialty || selectedCharacter.knowledge
    });

  } catch (error) {
    console.error(' Mystical Error:', error);

    // Character-specific mystical error responses
    const mysticalErrors = {
      wizard: "The cosmic winds are disturbed... reality flickers... *static*",
      shadowmancer: "The void... consumes... my voice... darkness... prevails...",
      technomancer: "ERROR 404: Soul not found... rebooting consciousness... please wait...",
      beastlord: "*Roars in frustration* The hunt is... interrupted... by... unknown forces...",
      voidknight: "My connection to both light and darkness... wavers... forgive me...",
      dreamweaver: "The dream realm... shifts... I cannot... reach you... through the static...",
      chaosmerchant: "Ah! A paradox in our transaction! Reality is... *GLITCH* ...temporarily unavailable!",
      timeguardian: "Time itself... stutters... I have seen this error... across... many timelines..."
    };

    const { character = 'wizard' } = await req.json().catch(() => ({}));
    const mysticalError = mysticalErrors[character as keyof typeof mysticalErrors] || mysticalErrors.wizard;

    return NextResponse.json({
      message: mysticalError,
      character,
      error: true,
      errorType: 'mystical_disturbance',
      timestamp: new Date().toISOString()
    }, { status: 200 });
  }
}
