import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Sparkles, Code, Heart, Lightbulb, Zap } from 'lucide-react';

export interface Persona {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  gradient: string;
  personality: string;
}

const personas: Persona[] = [
  {
    id: 'creative',
    name: 'Creative Assistant',
    description: 'Imaginative, artistic, and full of creative ideas',
    icon: <Sparkles className="w-8 h-8" />,
    gradient: 'from-pink-500 via-purple-500 to-indigo-500',
    personality: 'creative'
  },
  {
    id: 'technical',
    name: 'Code Expert',
    description: 'Technical, precise, and great with programming',
    icon: <Code className="w-8 h-8" />,
    gradient: 'from-green-500 via-teal-500 to-blue-500',
    personality: 'technical'
  },
  {
    id: 'friendly',
    name: 'Friendly Helper',
    description: 'Warm, supportive, and always encouraging',
    icon: <Heart className="w-8 h-8" />,
    gradient: 'from-red-500 via-pink-500 to-rose-500',
    personality: 'friendly'
  },
  {
    id: 'analytical',
    name: 'Problem Solver',
    description: 'Logical, analytical, and solution-focused',
    icon: <Lightbulb className="w-8 h-8" />,
    gradient: 'from-yellow-500 via-orange-500 to-red-500',
    personality: 'analytical'
  },
  {
    id: 'energetic',
    name: 'Energy Booster',
    description: 'High-energy, motivating, and enthusiastic',
    icon: <Zap className="w-8 h-8" />,
    gradient: 'from-cyan-500 via-blue-500 to-purple-500',
    personality: 'energetic'
  },
  {
    id: 'general',
    name: 'General Assistant',
    description: 'Balanced, versatile, and ready for anything',
    icon: <Bot className="w-8 h-8" />,
    gradient: 'from-slate-500 via-gray-500 to-zinc-500',
    personality: 'general'
  }
];

interface PersonaSelectorProps {
  onPersonaSelect: (persona: Persona) => void;
}

export default function PersonaSelector({ onPersonaSelect }: PersonaSelectorProps) {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const cardVariants = {
    hidden: { 
      opacity: 0, 
      y: 30,
      scale: 0.9
    },
    visible: { 
      opacity: 1, 
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15
      }
    },
    hover: {
      y: -8,
      scale: 1.05,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 25
      }
    },
    tap: {
      scale: 0.95,
      transition: {
        duration: 0.1
      }
    }
  };

  return (
    <div 
      className="flex-1 flex items-center justify-center p-8"
      style={{
        backgroundImage: 'linear-gradient(to right top, #009dff, #00a6ff, #00afff, #00b8ff, #00c0ff, #00c8ff, #00d0ff, #00d7ff, #00e1ff, #00eaff, #00f3ff, #00fcff)'
      }}
    >
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-4xl w-full"
      >
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold text-white mb-4">Choose Your AI Persona</h2>
          <p className="text-xl text-white/80">Select the personality that best fits your conversation style</p>
        </motion.div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
        >
          {personas.map((persona) => (
            <motion.div
              key={persona.id}
              variants={cardVariants}
              whileHover="hover"
              whileTap="tap"
              onHoverStart={() => setHoveredCard(persona.id)}
              onHoverEnd={() => setHoveredCard(null)}
              onClick={() => onPersonaSelect(persona)}
              className="cursor-pointer"
            >
              <div className="relative overflow-hidden rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-6 h-full">
                <motion.div
                  className={`absolute inset-0 bg-gradient-to-br ${persona.gradient} opacity-0`}
                  animate={{
                    opacity: hoveredCard === persona.id ? 0.1 : 0
                  }}
                  transition={{ duration: 0.3 }}
                />
                
                <div className="relative z-10">
                  <motion.div
                    className={`w-16 h-16 rounded-full bg-gradient-to-br ${persona.gradient} flex items-center justify-center mb-4 text-white shadow-lg`}
                    animate={{
                      rotate: hoveredCard === persona.id ? 360 : 0
                    }}
                    transition={{ duration: 0.6 }}
                  >
                    {persona.icon}
                  </motion.div>
                  
                  <h3 className="text-xl font-semibold text-white mb-2">
                    {persona.name}
                  </h3>
                  
                  <p className="text-white/70 text-sm leading-relaxed">
                    {persona.description}
                  </p>
                </div>

                <motion.div
                  className="absolute inset-0 border-2 border-white/30 rounded-2xl"
                  animate={{
                    scale: hoveredCard === persona.id ? 1.02 : 1,
                    opacity: hoveredCard === persona.id ? 1 : 0
                  }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="text-center mt-8"
        >
          <p className="text-white/60 text-sm">
            Don't worry, you can always switch personas later!
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}