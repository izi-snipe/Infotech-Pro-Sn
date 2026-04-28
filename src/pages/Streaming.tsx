import React from 'react';
import { motion } from 'motion/react';
import { Play, Tv, Wifi, Calendar } from 'lucide-react';

const MotionDiv = motion.div;

export default function Streaming() {
  return (
    <div className="pt-24 pb-20">
      <div className="container">
        <div className="text-center mb-16 px-4">
          <p className="text-accent font-bold uppercase tracking-widest text-sm mb-4">Divertissement</p>
          <h1 className="text-4xl md:text-6xl font-bold text-navy mb-6">Assistance Streaming & IP</h1>
          <p className="text-lg text-muted max-w-2xl mx-auto leading-relaxed">
            Profitez de vos contenus préférés en haute définition sans coupure. Nous optimisons votre installation pour une expérience fluide.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-32">
          {/* Virtual Player */}
          <MotionDiv
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative group rounded-3xl overflow-hidden shadow-2xl border-4 border-white/80"
          >
            <div className="aspect-video bg-navy flex items-center justify-center">
              <img 
                src="https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=1200&q=80" 
                className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" 
                alt="Streaming content"
              />
              <div className="relative z-10 w-24 h-24 rounded-full bg-accent/80 hover:bg-teal backdrop-blur-md flex items-center justify-center text-white cursor-pointer transition-all hover:scale-110 shadow-xl">
                <Play size={40} className="ml-2" />
              </div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-navy to-transparent">
              <p className="text-white font-bold">Démonstration : Streaming HD optimisé</p>
              <p className="text-white/60 text-xs mt-1">Connexion stable via technologie réseau Infotech Pro Sn.</p>
            </div>
          </MotionDiv>

          {/* Features */}
          <div className="space-y-8">
            <div className="glass-card hover:glass-card-hover">
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent shrink-0">
                  <Wifi size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-navy text-lg mb-2">Optimisation de bande passante</h3>
                  <p className="text-muted leading-relaxed">Paramétrage de vos routeurs pour prioriser les flux vidéo et éviter les latences (Buffering).</p>
                </div>
              </div>
            </div>
            <div className="glass-card hover:glass-card-hover">
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-teal/10 flex items-center justify-center text-teal shrink-0">
                  <Tv size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-navy text-lg mb-2">Installation Multi-plateformes</h3>
                  <p className="text-muted leading-relaxed">Configuration de vos TV connectées, boitiers IPTV et ordinateurs pour un accès centralisé.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Schedule Mockup */}
        <MotionDiv 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card hover:glass-card-hover"
        >
          <div className="flex items-center gap-4 mb-10 border-b border-navy/5 pb-6">
            <Calendar className="text-accent" size={32} />
            <h2 className="text-2xl font-bold text-navy">Prochains Lives & Événements</h2>
          </div>
          <div className="space-y-6">
            {[
              { time: "Aujourd'hui 20h00", title: "Match de Gala - Ligue Locale", type: "Sport Live" },
              { time: "Samedi 18h30", title: "Conférence Tech : L'avenir du Satellite au Sénégal", type: "Webinaire" },
              { time: "Dimanche 21h00", title: "Soirée Cinéma - Nouveau Blockbuster", type: "Streaming Premium" }
            ].map((event, i) => (
              <div key={i} className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 hover:bg-accent/5 rounded-xl transition-colors gap-4">
                <div>
                  <p className="text-accent font-bold text-sm tracking-wide">{event.time}</p>
                  <h4 className="text-navy font-bold text-lg">{event.title}</h4>
                </div>
                <span className="px-4 py-1.5 bg-navy/5 text-navy/70 rounded-full text-xs font-bold uppercase tracking-wider">
                  {event.type}
                </span>
              </div>
            ))}
          </div>
        </MotionDiv>
      </div>
    </div>
  );
}
